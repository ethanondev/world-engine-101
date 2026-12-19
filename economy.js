// One pooled employer per sector. Coins circulate among firms and households.
const sectors=['Food','Manufacturing','Retail','Health','Housing'];
const basePrices=[1.6,1,1,1,1];
const priceIndex=firms=>20*sum(firms,f=>f.price/basePrices[f.id]);
const money=w=>sum(w.people,p=>p.cash)+sum(w.firms,f=>f.cash);
const startingMoney=population*10+sectors.length*8000;
function businesses(){
  return sectors.map((name,id)=>({name,id,cash:8000,stock:id?1000:0,price:basePrices[id],
    wage:1,staff:2000,cuts:0,openings:0,sales:0,cost:0,made:0,capital:0}));
}
function buy(f,budget){
  const amount=Math.min(f.stock,budget/f.price);
  f.stock-=amount;
  const paid=amount*f.price;
  f.cash+=paid;f.sales+=paid;
  return paid;
}
function produce(w,policy,t,risk){
  const firms=w.firms;
  for(const f of firms){
    if(f.id)f.sales=0;
    f.cost=f.made=0;
    f.capital*=.98;
  }
  let trained=0;w.paidWorkers=0;
  for(const p of w.people){
    const f=firms[p.job];
    const theft=draw(w.seed,t,p.id,9)<risk;
    if(theft){w.crime++;w.yearCrime++}
    if(p.hunger>=50)w.shortages++;
    if(skilled(p))trained++;
    if(p.employed){
      // Low reserves cause layoffs. Hiring takes place after all separations.
      if(draw(w.seed,t,p.id,63)<policy.separation/100+f.cuts+.08*Math.max(0,1-f.cash/(1.4*f.staff*f.wage+1))){
        p.employed=false;f.staff--;
      }
    }
    p.pay=0;
    if(p.employed){
      w.paidWorkers++;
      const productivity=(skilled(p)?1+policy.boost/100:1)*(w.level>=4?1.12:1)*(1+f.capital/20000);
      const units=productivity*(p.sick?.45:1)*(p.hunger>75?.55:1)*(theft?.65:1);
      f.made+=units;
      p.pay=f.wage*p.skill*(1+(productivity-1)*policy.pass/100);
      f.cost+=p.pay;
    }
    if(p.practice>0)p.practice--;
  }
  w.joblessMonths+=population-w.paidWorkers;
  for(const f of firms){
    f.payRatio=f.cost?Math.min(1,f.cash/f.cost):1;
    f.cost*=f.payRatio;f.cash-=f.cost;
    w.output+=f.made;
    if(f.id)f.stock+=f.made;
  }
  return trained;
}
function distributeFood(w,t){
  let supply=Math.round(w.firms[0].made*.72*(w.level>=1?1.25:1));
  // Rotate deliveries and fill only vacant cart slots.
  for(let pass=0;pass<12&&supply;pass++){
    let delivered=0;
    for(let i=0;i<districtCount&&supply;i++){
      const sites=w.districts[(t*37+i)%districtCount].sites;
      for(let j=0;j<sites.length&&supply;j++){
        const b=sites[(t*5+j)%sites.length];
        if(b.stock<12){b.stock++;supply--;delivered++}
      }
    }
    if(!delivered)break;
  }
  w.waste+=supply;
}
function settle(w,policy,t){
  const firms=w.firms,homes=firms[4];
  const payroll=sum(firms,f=>f.cost),tax=payroll*policy.tax/100;
  const care=buy(firms[3],tax*policy.care/100);
  const police=buy(firms[2],tax*policy.police/100);
  const research=buy(firms[1],tax*policy.research/100);
  const transfers=tax-care-police-research;
  w.budget={tax,care,police,research,transfers};
  w.taxes+=tax;
  w.services={care:care/firms[3].price/2500,police:police/firms[2].price/2500,research:research/firms[1].price/2500};
  w.yearResearch+=w.services.research;
  w.yearTransfers+=transfers/population*100/priceIndex(firms);
  w.yearPatrol+=w.services.police;
  let dividends=0;
  for(const f of firms){
    if(f.id!==1){
      const investment=buy(firms[1],Math.max(0,f.cash-6500)*policy.invest/100);
      f.cash-=investment;f.capital+=investment/firms[1].price;
      w.investment+=investment;
    }
    const payout=Math.max(0,f.cash-8000)*.2;
    f.cash-=payout;dividends+=payout;
  }
  const rent=policy.housing/100*homes.price;
  let orders=0,rentOrders=0;
  for(const p of w.people){
    p.pay*=firms[p.job].payRatio;
    p.income=p.pay*(1-policy.tax/100)+transfers/population+dividends*(.4/population+(p.owner?.6/500:0));
    p.cash+=p.income;
    p.rent=Math.min(p.cash,rent);rentOrders+=p.rent;
    p.order=Math.min(p.cash-p.rent,Math.max(0,(p.income-rent)*.6+p.cash*.08));
    orders+=p.order;
  }
  // Ration scarce goods proportionally so ID order cannot determine access.
  const rentFilled=buy(homes,rentOrders);
  const housingShare=rentOrders?rentFilled/rentOrders:0;
  const goods=buy(firms[1],orders*.40),retail=buy(firms[2],orders*.35),health=buy(firms[3],orders*.25);
  const fill=orders?(goods+retail+health)/orders:0;
  w.consumption+=firms[0].sales/firms[0].price*basePrices[0]+rentFilled/homes.price+
    goods/firms[1].price+retail/firms[2].price+health/firms[3].price;
  w.rentGap=0;
  const cpi=priceIndex(firms);
  for(const p of w.people){
    if(p.rent+.000001<rent)w.rentGap++;
    p.rent*=housingShare;
    p.cash=Math.max(0,p.cash-p.rent-p.order*fill);
    p.realIncome=.85*p.realIncome+.15*p.income*100/cpi;
    p.band=p.realIncome<.8?0:p.realIncome<1.5?1:2;
  }
  const foodStock=sum(w.districts,d=>sum(d.sites,b=>b.stock));
  const needs=[firms[0].sales/firms[0].price, (orders*.4+research)/firms[1].price,
    (orders*.35+police)/firms[2].price,(orders*.25+care)/firms[3].price,population*policy.housing/100];
  for(const f of firms){
    const target=f.id?1000:12000;
    const stock=f.id?f.stock:foodStock;
    const gap=clamp((target-stock)/target,-1,1);
    const cost=f.id?1:1/(.72*(w.level>=1?1.25:1));
    const demand=needs[f.id]*cost;
    const capacity=f.staff?f.made/f.staff:1;
    const wanted=clamp((demand+200*gap)/Math.max(.5,capacity),500,4000);
    f.cuts=clamp((f.staff-wanted)/Math.max(1,f.staff)*.15,0,.03);
    f.openings=Math.max(0,Math.round(Math.min(wanted-f.staff+12,f.cash/(1.5*f.wage)-f.staff,policy.vacancies)));
    const unitCost=f.wage*cost/Math.max(.5,capacity);
    f.price=clamp(.9*f.price+.1*unitCost*(1.1+.24*gap),basePrices[f.id]*.45,basePrices[f.id]*3);
    f.wage=clamp(f.wage*(1+clamp((f.cash-6000)/600000,-.01,.01))+.04*(1-f.wage),.45,2);
  }
  for(const p of w.people){
    if(p.employed||draw(w.seed,t,p.id,64)>=policy.search/100)continue;
    const f=firms[Math.floor(draw(w.seed,t,p.id,65)*firms.length)];
    if(f.openings){p.job=f.id;p.employed=true;f.staff++;f.openings--}
  }
  w.wage=payroll/Math.max(1,w.paidWorkers);
  w.prices=priceIndex(firms);
  const previous=w.priceHistory.at(-12);
  w.inflation=previous===undefined?null:100*(w.prices/previous-1);
  w.priceHistory.push(w.prices);
  w.jobHistory.push(population-sum(firms,f=>f.staff));
  w.consumptionHistory.push(w.consumption);
}
