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
const family=[
  'Reed','Vale','Chen','Silva','Park','Baker','Gupta','Kim','Brooks','Khan',
  'Hill','James','Nguyen','Garcia','Ruiz','Wang','Ahmed','Lee','Cole','Lopez',
  'Martin','Diaz','Clark','Bell','Lin','Adams','Mirza','Cohen','Singh','Davis',
  'Young','Ortiz','Smith','Harris','King','Patel','Walker','Lewis','Wright','Shah',
  'Hall','Brown','Yang','Green','Scott','Jackson','Mueller','Wong','Perez','Wilson',
  'Cruz','Jones','Ng','Torres','Thomas','Murphy','Foster','Hu','Miller','Santos',
  'Evans','White','Lim','Gomez','Kaur','Gray','Mitchell','Ford','Cooper','Bailey',
  'Perry','Price','Carter','Choi','Ward','Bennett','Rivera','Campos','Bishop','Russell',
  'Castro','Cook','Moore','Ali','Ramirez','Ross','Allen','Kelly','Bose','Flores',
  'Fox','Patton','Chung','Grant','Stone','Robinson','Nair','Chan','Taylor','Johnson'
];
const jobs=['Chef','Artisan','Trader','Medic','Builder'];
const bands=['Lower income','Middle income','Upper income'];
const sum=(a,f)=>a.reduce((n,p)=>n+f(p),0);
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));

const distance2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
// A random draw depends on the person, date and purpose, never on which arm runs first.
function draw(seed,t,id,channel){
  let n=Math.imul(seed,1597334677)^Math.imul(t+1,3812015801)^Math.imul(id+1,2654435761)^Math.imul(channel+1,2246822519);
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296;
}
// Manhattan grid. Destinations and markets sit at intersections.
const avenues=Array.from({length:7},(_,i)=>64+132*i);
const streets=Array.from({length:5},(_,i)=>206+110*i);
function point(seed,t,id){
  return {x:avenues[Math.floor(draw(seed,t,id,0)*7)],y:streets[Math.floor(draw(seed,t,id,1)*5)]};
}
function newWorld(seed=19){
  const people=Array.from({length:population},(_,id)=>{
    const pos=point(seed,0,id);
    if(id%2)pos.x=64+Math.floor(draw(seed,0,id,2)*792);
    else pos.y=206+Math.floor(draw(seed,0,id,2)*440);
    const skill=id%20<12?.74:id%20<19?1.22:2;
    return {id,skill,owner:id%20===19,employed:true,pay:0,realIncome:skill,income:0,rent:0,order:0,name:first[id%first.length]+' '+family[(Math.floor(id/districtSize)+id)%family.length],job:(id*7+Math.floor(id/5))%5,
      ...pos,prev:{...pos},travel:0,goal:point(seed,1,id),hunger:draw(seed,0,id,4)*60,cash:10,
      sick:false,immune:0,practice:(id*4137%population)<initialUsers?0:-1,meals:0,band:id%20<12?0:id%20<19?1:2,task:'Exploring',dir:1,steps:0};
  });
  const markets=streets.flatMap((y,j)=>avenues.filter((_,i)=>(i+j)%2===1).map(x=>({x,y,stock:12})));
  const districts=Array.from({length:districtCount},(_,i)=>({
    people:people.slice(i*districtSize,(i+1)*districtSize),sites:markets.map(b=>({...b}))
  }));
  return {seed,people,districts,index:0,phase:0,
    firms:businesses(),toolMonths:0,joblessMonths:0,consumption:0,taxes:0,investment:0,waste:0,rentGap:0,prices:100,wage:0,inflation:null,
    budget:{tax:0,care:0,police:0,research:0,transfers:0},services:{care:0,police:0,research:0},
    yearResearch:0,yearTransfers:0,yearPatrol:0,priceHistory:[100],jobHistory:[0],consumptionHistory:[0],
    nutrition:43,yearCrime:0,trust:.7,previousTrust:.7,ideas:0,level:0,output:0,crime:0,sickSteps:0,shortages:0};
}
function addMarket(district,x,y){
  const a=avenues.find(v=>Math.abs(v-x)<=26),b=streets.find(v=>Math.abs(v-y)<=26);
  if(!a||!b||district.sites.some(s=>s.x===a&&s.y===b))return false;
  district.sites.push({x:a,y:b,stock:0});return true;
}
function outbreak(w,people){
  const order=[...people].sort((a,b)=>draw(w.seed,w.index,a.id,31)-draw(w.seed,w.index,b.id,31));
  order.forEach((p,i)=>{p.sick=i<10;p.immune=0});
}
function move(w,p,t,sites){
  p.hunger=Math.min(100,p.hunger+6);
  let food=null;
  if(p.hunger>=50){
    let best=Infinity;
    for(const b of sites){
      if(!b.stock)continue;
      const d=Math.abs(p.x-b.x)+Math.abs(p.y-b.y);
      if(d<best){best=d;food=b}
    }
  }
  if(food)p.goal=food;
  else if(p.goal.stock!==undefined||distance2(p,p.goal)===0)p.goal=point(w.seed,t+2,p.id);
  const across=streets.includes(p.y)&&p.goal.x!==p.x&&(!avenues.includes(p.x)||p.goal.y===p.y||p.id%2);
  const dx=across?p.goal.x-p.x:0,dy=across?0:p.goal.y-p.y;
  const d=Math.abs(dx)+Math.abs(dy),step=Math.min(d,p.sick?22:44);
  p.task=food?'Seeking food':p.sick?'Recovering':!p.employed?'Job hunting':['Cooking','Crafting','Trading','Caring','Building'][p.job];
  p.prev.x=p.x;p.prev.y=p.y;p.travel=step;
  if(d){p.x+=dx*step/d;p.y+=dy*step/d;if(dx)p.dir=dx<0?-1:1;p.steps+=step}
  if(food&&distance2(p,food)===0){
    const seller=w.firms[0];
    if(p.cash>=seller.price){
      seller.sales+=seller.price;seller.cash+=seller.price;
      food.stock--;p.cash-=seller.price;p.hunger=Math.max(0,p.hunger-w.nutrition);p.meals++;p.task='Eating';
    }else p.task='Waiting for pay';
  }
}
// Local contact only. New cases cannot pass illness on until the next step.
function health(w,t,care,people){
  const recovery=.13+.45*care+(w.level>=2?.07:0);
  const cases=people.filter(p=>p.sick);
  w.sickSteps+=cases.length;
  for(const p of people){
    if(p.immune){p.immune--;continue}
    if(!p.sick&&cases.length){
      let contacts=0;
      for(const q of cases)if(distance2(p,q)<26**2)contacts++;
      const risk=(.18+.10*(p.hunger>=70))*(1-care*.35);
      if(draw(w.seed,t,p.id,6)<1-(1-risk)**contacts)p.sick=true;
    }
  }
  for(const p of cases){
    if(draw(w.seed,t,p.id,7)<recovery){p.sick=false;p.immune=20}
  }
}
function tick(w,policy,rate){
  if(yearOf(w)>=endYear)return;
  const t=w.index*12+w.phase;
  w.toolMonths+=w.level;
  const patrol=w.services.police;
  w.firms[0].sales=0;
  // Identical exposure in both worlds, with different treatment capacity.
  for(const {people,sites} of w.districts){
    if(!w.phase&&(w.index===0||w.index===5))outbreak(w,people);
    for(let i=0;i<people.length;i++)move(w,people[(i+t)%people.length],t,sites);
    health(w,t,Math.min(1,w.services.care),people);
  }
  const risk=(.013+.03*(1-w.trust))*(w.level>=3?.64:1)/(1+8*patrol);
  const trained=produce(w,policy,t,risk);
  distributeFood(w,t);
  settle(w,policy,t);
  if(++w.phase<12)return;
  w.phase=0;w.index++;
  w.previousTrust=w.trust;
  w.trust=clamp(.85*w.trust+.15*(.7+w.yearTransfers/12-1.8*Math.max(0,w.yearPatrol/12-.32)-.004*share(w.yearCrime)),.1,1);
  w.yearCrime=0;
  w.ideas+=(.16+w.yearResearch/12*4)*(.65+w.trust*.5)*(1+trained/population*policy.innovation/100);
  while(w.level<tools.length&&w.ideas>=thresholds[w.level])w.level++;
  w.nutrition=43+(w.level>=1?3:0);
  w.yearResearch=w.yearTransfers=w.yearPatrol=0;
  enroll(w,policy,rate);
}
function completeYear(w,policy,rate){
  do{tick(w,policy,rate)}while(w.phase);
}
