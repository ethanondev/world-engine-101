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
  const people=Array.from({length:100},(_,id)=>{
    const pos=point(seed,0,id);
    if(id%2)pos.x=64+Math.floor(draw(seed,0,id,2)*792);
    else pos.y=206+Math.floor(draw(seed,0,id,2)*440);
    return {id,name:first[id]+' '+family[Math.floor(id/20)],job:(id*7+Math.floor(id/5))%5,
      ...pos,goal:point(seed,1,id),hunger:draw(seed,0,id,4)*60,cash:10,
      sick:false,immune:0,practice:(id*37%100)<15?0:-1,meals:0,band:id%20<12?0:id%20<19?1:2,task:'Exploring',dir:1,steps:0};
  });
  const markets=streets.flatMap((y,j)=>avenues.filter((_,i)=>(i+j)%2===1).map(x=>({x,y,stock:12})));
  return {seed,people,index:0,phase:0,sites:markets,
    nutrition:43,yearCrime:0,trust:.7,ideas:0,level:0,output:0,crime:0,sickSteps:0,shortages:0};
}
function addMarket(w,x,y){
  const a=avenues.find(v=>Math.abs(v-x)<=26),b=streets.find(v=>Math.abs(v-y)<=26);
  if(!a||!b||w.sites.some(s=>s.x===a&&s.y===b))return false;
  w.sites.push({x:a,y:b,stock:12});return true;
}
function outbreak(w){
  const order=[...w.people].sort((a,b)=>draw(w.seed,w.index,a.id,31)-draw(w.seed,w.index,b.id,31));
  order.forEach((p,i)=>{p.sick=i<10;p.immune=0});
}
function move(w,p,t){
  p.hunger=Math.min(100,p.hunger+6);
  let food=null;
  if(p.hunger>=50){
    let best=Infinity;
    for(const b of w.sites){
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
  p.task=food?'Seeking food':p.sick?'Recovering':['Cooking','Crafting','Trading','Caring','Building'][p.job];
  p.prev={x:p.x,y:p.y};p.travel=step;
  if(d){p.x+=dx*step/d;p.y+=dy*step/d;if(dx)p.dir=dx<0?-1:1;p.steps+=step}
  if(food&&distance2(p,food)===0){
    if(p.cash>=1){
      food.stock--;p.cash--;p.hunger=Math.max(0,p.hunger-w.nutrition);p.meals++;p.task='Eating';
    }else p.task='Waiting for pay';
  }
}
// Local contact only. New cases cannot pass illness on until the next step.
function health(w,t,care){
  const medics=w.people.filter(p=>p.job===3&&skilled(p)&&!p.sick).length;
  const recovery=.13+.45*care+.008*medics+(w.level>=2?.07:0);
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
    if(draw(w.seed,t,p.id,7)<recovery){p.sick=false;p.immune=20}
  }
  for(const p of infected)p.sick=true;
}
function tick(w,policy,rate){
  if(yearOf(w)>=2036)return;
  const t=w.index*12+w.phase,tax=policy.tax/100;
  const funded=tax*4;
  const patrol=funded*policy.police/100,research=funded*policy.research/100;
  const relief=(100-policy.care-policy.police-policy.research)/100;
  // Identical exposure in both worlds, with different treatment capacity.
  if(!w.phase&&(w.index===0||w.index===5))outbreak(w);
  for(let i=0;i<100;i++)move(w,w.people[(i+t)%100],t);
  health(w,t,Math.min(1,policy.care/100*funded));
  let goods=0,harvest=0;
  const skill=w.people.filter(skilled).length/100;
  const risk=(.013+.03*(1-w.trust)+.01*skill)*(w.level>=3?.64:1)/(1+8*patrol);
  for(const p of w.people){
    const stolen=draw(w.seed,t,p.id,9)<risk;
    const work=skilled(p)?1+policy.boost/100:p.practice>0?.88:1;
    const output=work*(w.level>=4?1.12:1)*(p.sick?.45:1)*(p.hunger>75?.55:1)*(stolen?.65:1);
    goods+=output;
    if(p.job===0)harvest+=output;
    if(stolen){w.crime++;w.yearCrime++}
    if(p.hunger>=50)w.shortages++;
    if(p.practice>0)p.practice--;
  }
  const weights=[.68,1.3,3.2];
  const mass=sum(w.people,p=>weights[p.band]);
  for(const p of w.people){
    const pay=goods*((1-tax)*weights[p.band]/mass+tax*relief/100);
    p.cash=clamp(p.cash+pay-.47,0,60);
  }
  const supply=Math.round(harvest*.72*(w.level>=1?1.25:1));
  for(let i=0;i<supply;i++){
    const b=w.sites[(t*5+i)%w.sites.length];b.stock=Math.min(12,b.stock+1);
  }
  w.output+=goods;
  if(++w.phase<12)return;
  w.phase=0;w.index++;
  w.trust=clamp(.85*w.trust+.15*(.7+tax*relief-1.8*Math.max(0,patrol-.32)-.004*w.yearCrime),.1,1);
  w.yearCrime=0;
  w.ideas+=(.16+research*4)*(.65+w.trust*.5)*(1+skill*policy.innovation/100);
  while(w.level<tools.length&&w.ideas>=thresholds[w.level])w.level++;
  w.nutrition=43+(w.level>=1?3:0)+.25*w.people.filter(p=>p.job===0&&skilled(p)).length;
  for(const p of w.people){
    const r=draw(w.seed,t,p.id,12);
    if(r<.005+.025*(p.hunger>75)+.012*p.sick+.014*p.band)p.band=Math.max(0,p.band-1);
    else if(r>1-(.003+.025*research+.02*tax*relief+(skilled(p)?.035:0))/(1+2*p.band))p.band=Math.min(2,p.band+1);
  }
  enroll(w,policy,rate);
}
function completeYear(w,policy,rate){
  do{tick(w,policy,rate)}while(w.phase);
}
