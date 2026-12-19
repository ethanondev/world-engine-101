// Each pair tests one change. All coefficients are illustrative.
const defaults={test:'adoption',a:8,b:15,training:12,boost:20,innovation:100,gap:7.7,tax:25,care:30,police:15,research:20};
const tools=['Crop sensors','Clinic triage','Theft alerts','Workshop robots'];
const thresholds=[2.5,5.5,9,13];
const yearOf=w=>2026+w.index;
const connected=(year,gap)=>Math.round(100-24*(1-gap/100)**(year-2026));
const rank=p=>p.id*37%100;
const skilled=p=>p.practice===0;
const usesAI=p=>p.practice>=0;

function enroll(w,policy,rate){
  w.online=connected(yearOf(w),policy.gap);
  for(const p of w.people){
    if(!usesAI(p)&&rank(p)<w.online&&draw(w.seed,w.index,p.id,45)<rate/100)
      p.practice=policy.training;
  }
}
function results(w){
  const count=f=>w.people.filter(f).length;
  return {
    users:count(usesAI),trained:count(skilled),tools:w.level,goods:Math.round(w.output),
    food:w.shortages,health:w.sickSteps,safety:w.crime,low:count(p=>p.band===0),
    trust:Math.round(w.trust*100)
  };
}

// Run one contrast at a time. Other sliders apply to both islands.
function treatment(policy,i){
  const rate=policy.test==='adoption'&&i?policy.b:policy.a;
  if(policy.test==='access'&&!i)return {...policy,rate:0,noAI:true};
  if(policy.test==='training'&&i)return {...policy,rate,training:0};
  if(policy.test==='innovation'&&!i)return {...policy,rate,innovation:0};
  return {...policy,rate};
}
function startPair(seed,policies){
  return policies.map(policy=>{
    const w=newWorld(seed);
    if(policy.noAI)for(const p of w.people)p.practice=-1;
    return w;
  });
}
function compareRuns(policy){
  const policies=[0,1].map(i=>treatment(policy,i));
  const rows=[];
  for(let n=1;n<=30;n++)startPair(n,policies).forEach((w,i)=>{
    const settings=policies[i];
    while(yearOf(w)<2036)completeYear(w,settings,settings.rate);
    rows.push({seed:n,scenario:i?'B':'A',year:2036,test:policy.test,initialUsers:settings.noAI?0:15,
      rate:settings.rate,training:settings.training,boost:settings.boost,innovation:settings.innovation,
      gap:settings.gap,tax:settings.tax,care:settings.care,police:settings.police,research:settings.research,...results(w)});
  });
  return rows;
}
