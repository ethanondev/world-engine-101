const el=id=>document.getElementById(id);
const put=(id,value)=>{if(el(id).textContent!==String(value))el(id).textContent=value};
const fmt=v=>Math.round(v).toLocaleString('en-US');
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function setDark(dark){
  document.documentElement.classList.toggle('dark',dark);
  el('theme').setAttribute('aria-pressed',dark);
  el('theme').title=dark?'Switch to light mode':'Switch to dark mode';
}
let darkChoice;
try{darkChoice=localStorage.getItem('we101-theme')}catch{}
setDark(darkChoice?darkChoice==='dark':matchMedia('(prefers-color-scheme: dark)').matches);
el('theme').onclick=()=>{
  const dark=!document.documentElement.classList.contains('dark');
  setDark(dark);
  try{localStorage.setItem('we101-theme',dark?'dark':'light')}catch{}
};
let policy={...defaults},pair,policies,arm=0,comparing=false,batch,metric='consumed';
let selected=0,paused=false,speed=1,elapsed=0,last=0,lastDraw=0,mark=null;
const city=()=>pair[arm];
const finished=()=>yearOf(city())===endYear;
const questions={
  adoption:['Does faster AI adoption raise real household purchases?','Compare two annual adoption rates inferred from US surveys.'],
  access:['Does AI access raise total output?','One city has no AI. The other starts with trained users and allows new adopters.'],
  training:['Does instant training reduce time out of work?','We count each month a resident misses payroll. Training delays the work bonus.'],
  innovation:['Does AI bring new tools into use sooner?','Compare the total months each tool is available.']
};
const primary={adoption:'consumed',access:'goods',training:'joblessMonths',innovation:'toolMonths'};
function adoptionRate(p){
  return p.rate+'%';
}
const choose=(sel,items)=>el(sel).replaceChildren(...items.map(([v,label])=>new Option(label,v)));
cart(el('cartIcon').getContext('2d'),9,12);
const defaultTip='Stock at local carts. Select a person or add a cart at a crossing.';
const districtIndex=()=>Math.floor(selected/districtSize);
choose('district',Array.from({length:districtCount},(_,i)=>[i,'District '+(i+1)]));
el('district').onchange=()=>inspect(Number(el('district').value)*districtSize+selected%districtSize);
let tipTimer;
function tip(message){
  clearTimeout(tipTimer);put('tip',message);
  tipTimer=setTimeout(()=>put('tip',defaultTip),2300);
}
function setPause(on){
  paused=on;
  el('pause').querySelector('span').textContent=on?'Resume':'Pause';
  el('playIcon').setAttribute('d',on?'M3 1l12 7-12 7z':'M3 2h4v12H3zm6 0h4v12H9z');
  put('status',finished()?'Finished':on?'Paused':'Running');el('status').classList.toggle('stopped',on);
  el('pause').disabled=finished();
  if(finished())el('pause').querySelector('span').textContent='Done';
}
function rate(rate){
  speed=rate;
  document.querySelectorAll('.speed button').forEach(b=>b.setAttribute('aria-pressed',parseInt(b.textContent,10)===speed));
}
for(const b of document.querySelectorAll('.speed button'))b.onclick=()=>rate(parseInt(b.textContent,10));
el('pause').onclick=()=>setPause(!paused);
document.addEventListener('keydown',e=>{
  if(e.code==='Space'&&e.target===document.body&&!el('settings').open&&!el('simulation').hidden){e.preventDefault();if(!e.repeat)el('pause').click()}
});
function inspect(id){
  selected=id;
  el('district').value=districtIndex();
  if(!el('resident').options.length||Number(el('resident').options[0].value)!==districtIndex()*districtSize)
    choose('resident',city().districts[districtIndex()].people.map(p=>[p.id,p.name]));
  el('resident').value=id;put('tag',city().people[id].name.split(' ')[0]);
  const icon=el('avatar'),c=icon.getContext('2d');
  c.clearRect(0,0,21,21);icon.style.background=costumes[id%5][5];sprite(c,id%5,11,20);
  refresh();
}
el('resident').onchange=()=>inspect(Number(el('resident').value));
canvas.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();inspect((selected+(e.key==='ArrowRight'?1:population-1))%population)}
};
canvas.onclick=e=>{
  const x=e.offsetX*canvas.width/canvas.clientWidth,y=e.offsetY*canvas.height/canvas.clientHeight;
  let closest=14**2,target=null;
  for(const {p,x:px,y:py} of visible){
    const distance=(x-px)**2+(y-py+9)**2;
    if(distance<closest){closest=distance;target=p}
  }
  if(target)return inspect(target.id);

  if(finished())return tip('Replay to add carts.');
  tip(pair.every(w=>addMarket(w.districts[districtIndex()],x,y))?'Cart added to both cities.':'Choose an empty crossing.');
  refresh();
};
// Labels, units and the rule to inspect for each result.
const metrics={
  consumed:['Real purchases','Household purchases since 2026 valued at starting prices, including food and rent.'],
  goods:['Output','All sectors’ production since 2026, in model units. Includes unsold output.'],
  unemployed:['Unemployed','Residents without work after hiring. See the labor market below the charts.',p=>!p.employed],
  joblessMonths:['Jobless months','One resident off payroll for one month counts once. Hiring occurs after payroll.'],
  wage:['Mean pay','Last month’s gross pay per worker on payroll, in coins. Starts at zero before payroll.'],
  prices:['Price index','Average of five sector price ratios, equally weighted. January 2026 = 100.'],
  rentGap:['Short on rent','Residents unable to cover the last rent bill before housing is rationed.'],
  rich:['Top 10% share','Share of household cash held by the 1,000 residents with the most cash.'],
  low:['Lower income','Smoothed monthly income below 0.8 coins at starting prices.',p=>p.band===0],
  taxRevenue:['Wage taxes','Total coins collected from pay since 2026.'],
  investment:['Investment','Coins spent since 2026 on equipment that increases worker output.'],
  users:['AI users','Blue markers show adopters, including those between jobs. One person is 0.01% of the city.',usesAI],
  trained:['Trained','Users who have completed training earn the productivity bonus while employed.',skilled],
  tools:['Tools unlocked','Research unlocks up to four tools.'],
  toolMonths:['Tool months','Each unlocked tool adds one per month in use. Two tools for a year add 24.'],
  food:['Hungry months','Each resident at 50 or more hunger after shopping counts once that month. Markers show current hunger.',p=>p.hunger>=50],
  health:['Sick months','Each resident ill before monthly recovery counts once. Red crosses show current illness.',p=>p.sick],
  safety:['Thefts','Theft events since 2026. Patrols and alerts reduce the risk.'],
  trust:['Public trust','Thefts and heavy policing lower the target. Real transfers raise it.']
};
const value=(key,n)=>key==='rich'?n.toFixed(2)+'%':key==='wage'?n.toFixed(3):['trust','prices'].includes(key)?n.toFixed(2):fmt(n);
for(const [key,[label]] of Object.entries(metrics)){
  const button=document.createElement('button');
  button.id='row-'+key;
  button.innerHTML='<span>'+label+'<small>'+units[key]+'</small></span><b></b><b></b>';
  button.onclick=()=>{metric=key;refresh()};
  el('metrics').append(button);
}
function refresh(){
  const w=city(),p=w.people[selected],y=yearOf(w);
  put('day',y);put('time',months[w.phase]);put('food',sum(w.districts[districtIndex()].sites,b=>b.stock)+' food packs');
  economyView(w);
  put('job',(p.employed?jobs[p.job]:'Looking for work')+' · '+bands[p.band]);
  put('task',p.task);put('health',p.sick?'Ill':p.immune?'Immune':'Well');
  el('health').classList.toggle('sick',p.sick);
  el('hunger').value=p.hunger;put('pct',Math.floor(p.hunger)+'%');
  put('wallet',p.cash.toFixed(2)+' coins · '+p.meals+' food packs eaten');
  put('income',!w.index&&!w.phase?'First payday is at the end of January.':'Last month · pay '+p.pay.toFixed(2)+' coins · rent '+p.rent.toFixed(2)+' coins');
  const status=q=>skilled(q)?'Trained':usesAI(q)?q.practice+' mo left':'Nonuser';
  const label=policies[arm].name;
  put('personal',label+' · '+status(p));
  put('viewTitle',(comparing?'Both cities':'Citywide')+' · '+y);
  put('compareView',comparing?'Selected city':'Compare cities');
  el('compareView').setAttribute('aria-pressed',comparing);
  el('summary').classList.toggle('single',!comparing);
  put('col1',comparing?policies[0].name:label);
  put('col2',policies[1].name);
  const scores=pair.map(results);
  policies.forEach((r,i)=>{
    const id=i?'armB':'armA';
    el(id).setAttribute('aria-pressed',arm===i);
  });
  for(const key in metrics){
    const row=el('row-'+key);
    row.setAttribute('aria-pressed',key===metric);
    const vals=(comparing?scores:[scores[arm]]).map(s=>value(key,s[key]));
    vals.forEach((v,i)=>{if(row.children[i+1].textContent!==v)row.children[i+1].textContent=v});
    row.setAttribute('aria-label',metrics[key][0]+' in '+units[key]+', '+vals.map((v,i)=>(comparing?policies[i].name:label)+' '+v).join(', '));
  }
  const [name,help,test]=metrics[metric];
  el('difference').hidden=!comparing;
  put('difference',comparing?difference(metric,scores[0][metric],scores[1][metric]):'');
  mark=test;
  put('overlay',label+' · '+name+' · '+value(metric,scores[arm][metric])+(metric==='rich'?' of cash':' '+units[metric]));
  const extra=metric==='tools'?' '+(tools.slice(0,w.level).join(', ')||'None yet')+'. '+w.ideas.toFixed(1)+' points'+(thresholds[w.level]?' of '+thresholds[w.level]+' for the next tool.':'.'):'';
  const change=Number(((w.trust-w.previousTrust)*100).toFixed(2));
  const trustNote='Trust is a model score out of 100, updated each January. '+(w.index?'Last change '+(change>0?'+':'')+change.toFixed(2)+' points. ':'')+help;
  const percent=isCount(metric)?(comparing?label+' · ':'')+share(scores[arm][metric]).toFixed(2)+'% of the city. ':'';
  put('key',metric==='trust'?trustNote:percent+help+extra);
  if(batch&&el('spread').open)showRange();
  put('compare',finished()?'Replay '+label:'Run to 2050 →');
  el('step').disabled=finished();
  renderMap(w,selected,mark,elapsed/540);
}
const isCount=key=>['users','trained','low','unemployed','rentGap'].includes(key);
function difference(key,a,b){
  const delta=b-a;
  const title=policies[1].name+' vs. '+policies[0].name+' · ';
  if(key==='trust')return title+(delta>0?'+':'')+delta.toFixed(2)+' trust points';
  const amount=isCount(key)?share(delta):delta;
  const unit=isCount(key)||key==='rich'?(Math.abs(amount)===1?' percentage point':' percentage points'):' '+units[key];
  const round=Number(amount.toFixed(key==='wage'?4:2));
  const relative=a?100*delta/a:0;
  return title+(round>0?'+':'')+(round===0&&amount!==0?'≈0':round.toLocaleString('en-US',{maximumFractionDigits:4}))+unit+(a&&delta?' ('+(relative>0?'+':'')+relative.toPrecision(3)+'% relative)':'');
}
function showRange(){
  const delta=Array.from({length:30},(_,i)=>batch[i*2+1][metric]-batch[i*2][metric]);
  const mean=i=>sum(batch.filter((_,j)=>j%2===i),r=>r[metric])/30;
  const a=mean(0),b=mean(1);
  const format=n=>n.toLocaleString('en-US',{maximumFractionDigits:metric==='wage'?4:2})+(metric==='rich'?'% of cash':' '+units[metric]);
  const unit=metric==='rich'?' percentage points':' '+units[metric];
  put('range',metrics[metric][0]+' · Jan 2050 means · '+policies[0].name+' '+format(a)+' vs. '+policies[1].name+' '+format(b)+'. '+difference(metric,a,b)+'. Paired differences range from '+Number(Math.min(...delta).toFixed(3))+' to '+Number(Math.max(...delta).toFixed(3))+unit+'. Default carts. Variation across seeds only.');
  return {a,b,min:Math.min(...delta),max:Math.max(...delta)};
}
let batchFrame;
el('spread').ontoggle=()=>{
  cancelAnimationFrame(batchFrame);
  if(!el('spread').open)return;
  el('save').disabled=el('meanCard').disabled=!batch;
  if(batch)return showRange();
  const steps=comparisonSteps(policy),rows=[];
  function calculate(){
    if(!el('spread').open)return;
    const until=performance.now()+16;
    do{
      let step;
      try{step=steps.next()}catch(error){put('range','Comparison stopped. '+error.message);return}
      const {value,done}=step;
      if(done){
        batch=rows;showRange();
        el('save').disabled=el('meanCard').disabled=false;
        return;
      }
      if(value)rows.push(value);
    }while(performance.now()<until);
    put('range','Simulating '+(Math.min(30,Math.floor(rows.length/2)+1))+' of 30 pairs… Close to cancel.');
    batchFrame=requestAnimationFrame(calculate);
  }
  calculate();
};
el('save').onclick=()=>{
  const a=document.createElement('a');
  a.download='Project-Level-Up-'+policy.test+'.csv';
  a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(exportCSV(batch));
  a.click();
};
function restart(){
  clearTimeout(tipTimer);put('tip',defaultTip);
  policies=[0,1].map(i=>treatment(policy,i));
  pair=startPair(1,policies);
  policies.forEach((p,i)=>{
    const button=el(i?'armB':'armA');
    const users=fmt(p.initialUsers);
    button.children[0].textContent=p.name;
    button.children[1].textContent=users;
    button.children[2].textContent=adoptionRate(p);
    button.setAttribute('aria-label',p.name+', '+users+' of '+fmt(population)+' residents using AI in 2026, '+adoptionRate(p)+' annual adoption per nonuser');
  });
  cancelAnimationFrame(batchFrame);
  comparing=false;el('spread').open=false;
  for(const b of experiments)b.setAttribute('aria-pressed',b.dataset.test===policy.test);
  const question=policy.test==='adoption'&&policy.b<=policy.a?'How do these rates affect real household purchases?':questions[policy.test][0];
  put('question',question);
  const custom=policy.test==='adoption'&&(policy.a!==defaults.a||policy.b!==defaults.b);
  put('intro',custom?'You set the adoption rates in Factors.':policy.test==='innovation'?
    'AI-assisted research gets up to '+policy.innovation+'% extra research. Standard research gets no bonus.':questions[policy.test][1]);
  elapsed=0;setPause(true);inspect(selected);
}
const experiments=document.querySelectorAll('#experiments button');
for(const button of experiments)button.onclick=()=>{
  if(button.dataset.test===policy.test)return;
  draft.test=policy.test=button.dataset.test;batch=null;arm=0;
  metric=primary[policy.test];
  sync();restart();
};
el('compareView').onclick=()=>{comparing=!comparing;refresh()};
el('armA').onclick=()=>{arm=0;refresh()};
el('armB').onclick=()=>{arm=1;refresh()};
function advance(end){
  pair.forEach((w,i)=>{
    if(end)while(yearOf(w)<endYear)completeYear(w,policies[i],policies[i].rate);
    else for(let month=0;month<12;month++)tick(w,policies[i],policies[i].rate);
  });
  elapsed=540;setPause(true);refresh();
}
el('compare').onclick=()=>{if(finished()){restart();setPause(false)}else advance(true)};
el('step').onclick=()=>advance(false);
el('reset').onclick=()=>{selected=arm=0;metric=primary[policy.test];rate(1);restart()};
const sliders=[
  ['a','Baseline rate',0,50,'Annual adoption chance.',.01],
  ['b','Second rate',0,50,'Default 5.32% follows the 2024–25 US trend.',.01],
  ['training','Time to adapt',0,24,'Months of practice before a new user becomes skilled.'],
  ['boost','Work bonus',0,50,'Extra output after training. The 3% default assumes half the estimated time saved becomes output.'],
  ['innovation','Research boost',0,200,'Extra research if everyone is trained. Half trained gives half the boost.'],
  ['joblessStart','Initial jobless',0,100,'Percent of residents starting without a job. The same people start out of work in both cities.',.01],
  ['separation','Job loss',0,100,'Base monthly chance per worker. Overstaffing and cash shortages can add to it.',.01],
  ['search','Job search',0,100,'Monthly chance to try one random sector. A hire requires an opening.',.1],
  ['vacancies','Hiring cap',0,10000,'Maximum openings per sector per month. Demand and available cash can reduce this.'],
  ['pass','Pay response',0,100,'Share of productivity gains added to pay. A 10% gain at a 40% setting raises pay by 4%.'],
  ['invest','Reinvestment',0,20,'Each month, eligible businesses spend this share of cash above 6,500 coins on equipment.'],
  ['housing','Housing need',5,40,'Each resident requests this share of one unit of housing per month. Rent varies with its price.'],
  ['tax','Wage tax',0,50,'Share of pay collected for services and transfers.'],
  ['care','Health',0,100,'More care speeds recovery and reduces transmission.'],
  ['police','Policing',0,100,'Patrols deter theft. Heavy enforcement can lower trust.'],
  ['research','Research',0,100,'Funding speeds up innovation.']
];
let resume=false;
el('factors').onclick=()=>{
  resume=!paused;setPause(true);
  el('settings').showModal();el('settings').scrollTop=0;
};
el('done').onclick=()=>{
  const invalid=el('settings').querySelector('input:invalid');
  if(invalid){const panel=invalid.closest('details');if(panel)panel.open=true;invalid.reportValidity();return}
  el('settings').close();
};
el('settings').oncancel=()=>{draft={...policy};sync()};
el('settings').onclose=()=>{
  const changed=sliders.some(([k])=>policy[k]!==draft[k]);
  if(changed){
    batch=null;policy={...draft};restart();
  }
  if(resume&&!finished())setPause(false);
};
let draft={...defaults};
function sync(){
  const paired=draft.test==='adoption';
  el('b').parentElement.hidden=!paired;
  el('innovation').parentElement.hidden=draft.test!=='innovation';
  document.querySelector('label[for="a"]').textContent=paired?'Baseline rate':draft.test==='access'?'AI access rate':'Shared rate';
  put('aHelp',paired?'Yearly chance per nonuser. Default 4.17% follows the 2025–26 US trend.':draft.test==='access'?'Only AI access uses this rate. No AI stays at 0%.':'Annual adoption chance per nonuser in both cities.');
  put('trainingHelp',draft.test==='training'?'Months of training in the first city. Instant training always takes zero months.':'Months of practice before a new user becomes skilled.');
  put('innovationHelp',draft.test==='innovation'?'Maximum bonus for AI-assisted research. Standard research gets no bonus.':'Extra research if everyone is trained. Half trained gives half the boost.');
  for(const [key] of sliders){
    el(key).value=draft[key];
    if(el(key+'Out')!==document.activeElement)el(key+'Out').value=draft[key];
    el(key).setAttribute('aria-valuetext',draft[key]+' '+units[key==='a'||key==='b'?'rate':key]);
  }
}
const budgets=['care','police','research'];
sliders.forEach(([key,title,min,max,help,step=1],i)=>{
  const label=document.createElement('div');label.className='slider';
  const suffix=key==='training'?'mo':key==='vacancies'?'jobs':'%';
  const limits=' min="'+min+'" max="'+max+'" step="'+step+'" aria-describedby="'+key+'Help"';
  label.innerHTML='<label id="'+key+'Label" for="'+key+'">'+title+'</label><input id="'+key+'" type="range"'+limits+'><span class="exact"><input type="number" required aria-labelledby="'+key+'Label '+key+'Unit" id="'+key+'Out"'+limits+'><span id="'+key+'Unit">'+suffix+'</span></span><small id="'+key+'Help">'+help+'</small>';
  el(i<5?'assumptions':i<9?'labor':i<12?'business':'taxes').append(label);
  el(key).oninput=el(key+'Out').oninput=e=>{
    if(!e.target.validity.valid)return;
    draft[key]=e.target.valueAsNumber;
    if(budgets.includes(key)){
      const [a,b]=budgets.filter(k=>k!==key);
      const left=100-draft[key],total=draft[a]+draft[b];
      if(total>left){draft[a]=Math.round(draft[a]*left/total);draft[b]=left-draft[a]}
    }
    sync();
  };
});
el('restore').onclick=()=>{draft={...defaults,test:policy.test};sync()};
function animate(now){
  const dt=Math.min(150,now-last);last=now;
  if(!paused&&!document.hidden){
    elapsed+=dt*speed;
    if(elapsed>=540){
      elapsed-=540;
      pair.forEach((w,i)=>tick(w,policies[i],policies[i].rate));
      if(finished()){elapsed=540;setPause(true)}
      refresh();lastDraw=now;
    }else if(now-lastDraw>48){
      renderMap(city(),selected,mark,elapsed/540);lastDraw=now;
    }
  }
  requestAnimationFrame(animate);
}
put('count',fmt(population)+' people per city');
sync();restart();setPause(false);requestAnimationFrame(animate);
