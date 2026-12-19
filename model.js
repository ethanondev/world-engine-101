// US Real-Time Population Survey, Q3 of each year. See References for scope.
const workUse={2024:28.1940029658,2025:32.0116100815,2026:34.8442056827};
const initialUsers=Math.round(workUse[2026]),endYear=2050;
// Net change among previous nonusers, under the simplifying no-exit assumption.
const impliedRate=(a,b)=>Number((100*(b-a)/(100-a)).toFixed(2));
const defaults={test:'adoption',a:impliedRate(workUse[2025],workUse[2026]),b:impliedRate(workUse[2024],workUse[2025]),
  training:12,boost:3,innovation:90,tax:25,care:30,police:15,research:20};
const tools=['Smart kitchens','Clinic triage','Theft alerts','Workshop robots'];
const thresholds=[2.5,5.5,9,13];
const yearOf=w=>2026+w.index;
const skilled=p=>p.practice===0;
const usesAI=p=>p.practice>=0;

function enroll(w,policy,rate){
  for(const p of w.people){
    if(!usesAI(p)&&draw(w.seed,w.index,p.id,45)<rate/100)
      p.practice=policy.training;
  }
}
function results(w){
  const count=f=>w.people.filter(f).length;
  return {
    users:count(usesAI),trained:count(skilled),tools:w.level,goods:Math.round(w.output),
    food:w.shortages,health:w.sickSteps,safety:w.crime,low:count(p=>p.band===0),
    trust:Number((w.trust*100).toFixed(2))
  };
}

// Run one contrast at a time. Other sliders apply to both cities.
function treatment(policy,i){
  const rate=policy.test==='adoption'&&i?policy.b:policy.a;
  const noAI=policy.test==='access'&&!i;
  const names={
    adoption:[policy.a===defaults.a?'US baseline':'Custom baseline',
      policy.b>policy.a?'Faster adoption':policy.b<policy.a?'Slower adoption':'Matched rate'],
    access:['No AI','AI access'],
    training:[policy.training+'-month training','Instant training'],
    innovation:['Standard research','AI-assisted research']
  };
  return {...policy,name:names[policy.test][i],initialUsers:noAI?0:initialUsers,noAI,rate:noAI?0:rate,
    training:policy.test==='training'&&i?0:policy.training,
    innovation:policy.test==='innovation'&&i?policy.innovation:0};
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
    while(yearOf(w)<endYear)completeYear(w,settings,settings.rate);
    rows.push({seed:n,scenario:i?'B':'A',city:settings.name,year:endYear,test:policy.test,initialUsers:settings.initialUsers,
      rate:settings.rate,training:settings.training,boost:settings.boost,innovation:settings.innovation,
      tax:settings.tax,care:settings.care,police:settings.police,research:settings.research,...results(w)});
  });
  return rows;
}
