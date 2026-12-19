// A turn has twelve activity steps. A turn is one calendar year from 1800.
const initialPolicy={tax:25,care:30,police:15,research:20,gap:7.7,aiStart:2030,adoption:8,aiBase:20,benefit:60};
const first=[
  'Alex','Sam','Mia','Jack','Emma','Ben','Ella','Tom','Anna','Daniel',
  'Zoe','Henry','Grace','Liam','Sofia','James','Chloe','Noah','Maya','Luke',
  'Amir','Aisha','Ethan','Sara','David','Lily','Leo','Mina','Adam','Nina',
  'Eric','Julia','Nick','Emily','John','Nora','Ryan','Claire','Jay','Alice',
  'Omar','Amara','Hugo','Eva','Ian','Amy','Diego','Joy','Chris','Kelly',
  'Olivia','Max','Ava','Peter','Ruby','Isaac','Rose','Finn','Ivy','Oliver',
  'Fatima','Ali','Rosa','Luis','Hana','Jose','Lara','Victor','Laura','George',
  'Lucy','Arjun','Maria','Carlos','Jin','Priya','Daniela','Ken','Lin','Ana',
  'Taylor','Jamie','Robin','Reese','Morgan','Casey','Jordan','Drew','Riley','Jesse',
  'Ravi','Naomi','Marcus','Isabel','Oscar','Amina','Mateo','Sasha','Chase','Theo'
];
const family=['Reed','Vale','Chen','Silva','Park'];
const jobs=['Grower','Artisan','Trader','Medic','Builder'];
const bands=['Lower income','Middle income','Upper income'];
const tools=['Storage','Irrigation','Writing','Water mill','Printing','Steam power','Sanitation','Electricity','Vaccines','Computing','Clean grids','Robotics'];
const thresholds=[8,27,46,70,98,131,170,230,280,347,393,445];
const sum=(a,f)=>a.reduce((n,p)=>n+f(p),0);
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const yearOf=w=>years[w.index];
const distance2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
// A random draw depends on the person, date and purpose, never on which arm runs first.
function draw(seed,t,id,channel){
  let n=Math.imul(seed,1597334677)^Math.imul(t+1,3812015801)^Math.imul(id+1,2654435761)^Math.imul(channel+1,2246822519);
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296;
}
function point(seed,t,id){
  const a=draw(seed,t,id,0)*Math.PI*2,r=Math.sqrt(draw(seed,t,id,1));
  return {x:352+218*r*Math.cos(a),y:279+108*r*Math.sin(a)};
}
function newWorld(seed=19){
  const people=Array.from({length:100},(_,id)=>{
    const pos=point(seed,0,id);
    return {id,name:first[id]+' '+family[Math.floor(id/20)],job:(id*7+Math.floor(id/5))%5,
      ...pos,goal:point(seed,1,id),hunger:draw(seed,0,id,4)*60,cash:10,
      sick:false,immune:0,ever:false,meals:0,band:0,task:'Exploring',dir:1,steps:0};
  });
  const bushes=[[183,264],[201,318],[252,215],[302,259],[363,200],[443,221],[509,264],[500,326],[417,352],[291,355],[380,304],[229,286],[474,282],[332,220],[355,372],[545,298]];
  return {seed,people,index:0,phase:0,sites:bushes.map(([x,y])=>({x,y,stock:12})),
    trust:.7,ideas:0,level:0,output:0,crime:0,history:[],sickSteps:0,totalGoods:0,shortages:0};
}
function plant(w,x,y){
  if(((x-352)/218)**2+((y-279)/108)**2>1||w.sites.some(b=>distance2(b,{x,y})<22**2))return false;
  w.sites.push({x,y,stock:12});return true;
}
function outbreak(w){
  const order=[...w.people].sort((a,b)=>draw(w.seed,w.index,a.id,31)-draw(w.seed,w.index,b.id,31));
  order.forEach((p,i)=>{p.sick=p.ever=i<10;p.immune=0});
}
function move(w,p,t){
  p.hunger=Math.min(100,p.hunger+6);
  let food=null;
  if(p.hunger>=50){
    let best=Infinity;
    for(const b of w.sites){
      if(!b.stock)continue;
      const d=distance2(p,b);
      if(d<best){best=d;food=b}
    }
  }
  if(food)p.goal=food;
  else if(p.goal.stock!==undefined||distance2(p,p.goal)<20)p.goal=point(w.seed,t+2,p.id);
  const dx=p.goal.x-p.x,dy=p.goal.y-p.y;
  const d=Math.hypot(dx,dy),step=Math.min(d,p.sick?13:24);
  p.task=food?'Seeking food':p.sick?'Recovering':yearOf(w)<-10000?'Foraging':['Tending crops','Crafting','Trading','Caring','Building'][p.job];
  p.prev={x:p.x,y:p.y};p.travel=step;
  if(d){p.x+=dx*step/d;p.y+=dy*step/d;p.dir=dx<0?-1:1;p.steps+=step}
  if(food&&d-step<12){
    if(p.cash>=1){
      food.stock--;p.cash--;p.hunger=Math.max(0,p.hunger-43);p.meals++;p.task='Eating';
    }else p.task='Waiting for pay';
  }
}
// Local contact only. New cases cannot pass illness on until the next step.
function health(w,t,care){
  const cases=w.people.filter(p=>p.sick);
  w.sickSteps+=cases.length;
  const infected=[];
  for(const p of w.people){
    if(p.immune){p.immune--;continue}
    if(!p.sick){
      let contacts=0;
      for(const q of cases)if(distance2(p,q)<26**2)contacts++;
      const risk=(.18+.10*(p.hunger>=70))*(1-care*.35);
      if(draw(w.seed,t,p.id,6)<1-(1-risk)**contacts)infected.push(p);
    }
  }
  for(const p of cases){
    if(draw(w.seed,t,p.id,7)<.13+.45*care+(w.level>=9?.07:0)){p.sick=false;p.immune=20}
  }
  for(const p of infected)p.sick=p.ever=true;
}
function tick(w,policy){
  if(w.index===years.length-1)return;
  const t=w.index*12+w.phase,yr=yearOf(w),tax=policy.tax/100;
  const funded=tax*4;
  const patrol=funded*policy.police/100,research=funded*policy.research/100;
  const relief=(100-policy.care-policy.police-policy.research)/100;
  if(!w.phase){
    w.output=0;w.crime=0;
    if(yr===-10000)for(const p of w.people)p.band=p.id%20<12?0:p.id%20<19?1:2;
    if([541,1347,1918,2020].includes(yr))outbreak(w);
  }
  // Rotate queue priority, so Alex does not always get first pick.
  for(let i=0;i<100;i++)move(w,w.people[(i+t)%100],t);
  health(w,t,Math.min(1,policy.care/100*funded));
  let goods=0,harvest=0;
  for(const p of w.people){
    const stolen=draw(w.seed,t,p.id,9)<(.013+.03*(1-w.trust))/(1+8*patrol);
    const output=(1+.08*w.level)*(p.sick?.45:1)*(p.hunger>75?.55:1)*(stolen?.65:1);
    goods+=output;
    if(p.job===0)harvest+=output;
    if(stolen)w.crime++;
    if(p.hunger>75)w.shortages++;
  }
  const weights=[.68,1.3,3.2];
  const mass=sum(w.people,p=>weights[p.band]);
  for(const p of w.people){
    const pay=goods*((1-tax)*weights[p.band]/mass+tax*relief/100);
    p.cash=clamp(p.cash+pay-.47,0,60);
  }
  const supply=Math.round(harvest*.82);
  for(let i=0;i<supply;i++){
    const b=w.sites[(t*5+i)%w.sites.length];b.stock=Math.min(12,b.stock+1);
  }
  w.output+=goods;w.totalGoods+=goods;
  if(++w.phase<12)return;
  w.phase=0;w.index++;
  w.trust=clamp(.85*w.trust+.15*(.7+tax*relief-1.8*Math.max(0,patrol-.32)),.1,1);
  const access=yr>2026?connected(yr,policy.gap)-.76:0;
  w.ideas+=(.16+research*4)*(.65+w.trust*.5)*(1+access)*Math.min(1,w.output/1150);
  while(w.level<tools.length&&w.ideas>=thresholds[w.level])w.level++;
  if(yr>=-10000)for(const p of w.people){
    const r=draw(w.seed,t,p.id,12);
    if(r<.005+.025*(p.hunger>75)+.012*p.sick+.014*p.band)p.band=Math.max(0,p.band-1);
    else if(r>1-(.003+.025*research+.02*tax*relief)/(1+2*p.band))p.band=Math.min(2,p.band+1);
  }
  w.history.push({year:yearOf(w),sick:sum(w.people,p=>+p.sick),output:w.output,crime:w.crime});
}
function completeYear(w,p){
  if(w.index===years.length-1)return;
  do{tick(w,p)}while(w.phase);
}
function atYear(y,policy=initialPolicy){
  const w=newWorld();
  const end=years.indexOf(y);
  if(end<0)throw new Error('Date outside calendar');
  while(w.index<end)completeYear(w,policy);
  return w;
}
// Paired counterfactual. The same starting snapshot and random schedule in both arms.
function trial(origin,seed){
  const w=structuredClone(origin);
  w.seed=seed;
  w.sickSteps=0;w.totalGoods=0;w.shortages=0;
  outbreak(w);return w;
}
function results(w){
  return {cases:sum(w.people,p=>+p.ever),sickMonths:w.sickSteps,goods:Math.round(w.totalGoods),hungryMonths:w.shortages};
}
