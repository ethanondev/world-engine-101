// US Real-Time Population Survey, Q3 of each year. See References for scope.
const workUse={2024:28.1940029658,2025:32.0116100815,2026:34.8442056827};
const population=10000,districtSize=100,districtCount=population/districtSize;
const share=n=>100*n/population;
const initialUsers=Math.round(workUse[2026]*population/100),endYear=2050;
// Net change among previous nonusers, under the simplifying no-exit assumption.
const impliedRate=(a,b)=>Number((100*(b-a)/(100-a)).toFixed(2));
const defaults={test:'adoption',a:impliedRate(workUse[2025],workUse[2026]),b:impliedRate(workUse[2024],workUse[2025]),
  joblessStart:0,separation:.6,search:40,vacancies:80,
  training:12,pass:40,invest:4,housing:20,boost:3,innovation:90,tax:25,care:30,police:15,research:20};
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
function savingsShare(w){
  const cash=w.people.map(p=>p.cash).sort((a,b)=>b-a);
  const total=sum(cash,c=>c);
  return total?+(100*sum(cash.slice(0,population/10),c=>c)/total).toFixed(2):0;
}
function results(w){
  const count=f=>w.people.filter(f).length;
  return {
    users:count(usesAI),trained:count(skilled),tools:w.level,goods:Math.round(w.output),
    consumed:Math.round(w.consumption),unemployed:w.jobHistory.at(-1),prices:+w.prices.toFixed(2),
    wage:+w.wage.toFixed(3),rentGap:w.rentGap,taxRevenue:Math.round(w.taxes),investment:Math.round(w.investment),
    rich:savingsShare(w),toolMonths:w.toolMonths,joblessMonths:w.joblessMonths,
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
    const count=Math.round(population*policy.joblessStart/100);
    if(count){
      const order=[...w.people].sort((a,b)=>draw(seed,0,a.id,66)-draw(seed,0,b.id,66));
      for(const p of order.slice(0,count)){p.employed=false;w.firms[p.job].staff--}
      w.jobHistory[0]=count;
    }
    if(policy.noAI)for(const p of w.people)p.practice=-1;
    return w;
  });
}
function* comparisonSteps(policy){
  const policies=[0,1].map(i=>treatment(policy,i));
  for(let n=1;n<=30;n++)for(const [i,w] of startPair(n,policies).entries()){
    const settings=policies[i];
    while(yearOf(w)<endYear){completeYear(w,settings,settings.rate);yield null}
    if(Math.abs(money(w)-startingMoney)>1e-5)throw Error('City accounts do not balance');
    yield {seed:n,population,scenario:i?'B':'A',city:settings.name,year:endYear,test:policy.test,initialUsers:settings.initialUsers,
      rate:settings.rate,pass:settings.pass,invest:settings.invest,housing:settings.housing,training:settings.training,boost:settings.boost,innovation:settings.innovation,
      tax:settings.tax,care:settings.care,police:settings.police,research:settings.research,
      joblessStart:settings.joblessStart,separation:settings.separation,search:settings.search,vacancies:settings.vacancies,...results(w)};
  }
}

const units={
  population:'people',year:'calendar year',initialUsers:'people',rate:'% of nonusers/year',pass:'% of productivity gain',
  invest:'% of eligible cash/month',housing:'% of housing unit/person/month',training:'months',boost:'% extra output',
  innovation:'% maximum research gain',tax:'% of wages',care:'% of taxes',police:'% of taxes',research:'% of taxes',
  joblessStart:'% of residents',separation:'% of workers/month',search:'% of jobless/month',vacancies:'jobs/sector/month',
  users:'people',trained:'people',tools:'tools',goods:'output units',consumed:'2026 coins',unemployed:'people',
  prices:'index points',wage:'coins/worker/month',rentGap:'people',taxRevenue:'coins',investment:'coins',
  rich:'% of cash',toolMonths:'tool-months',joblessMonths:'person-months',food:'person-months',health:'person-months',
  safety:'incidents',low:'people',trust:'points out of 100'
};
function exportCSV(rows){
  const keys=Object.keys(rows[0]);
  const headers=keys.map(k=>units[k]?k+' ['+units[k]+']':k);
  return [headers.join(','),...rows.map(r=>keys.map(k=>r[k]).join(','))].join('\n')+'\n';
}
