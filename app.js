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
let policy={...defaults},pair,policies,arm=0,comparing=false,batch,metric='users';
let selected=0,paused=false,speed=1,elapsed=0,last=0,lastDraw=0,mark=null;
const city=()=>pair[arm];
const finished=()=>yearOf(city())===endYear;
const questions={
  adoption:['How does the pace of AI adoption affect life by 2050?','US baseline follows 2025–26. Faster adoption follows 2024–25.'],
  access:['What changes when people can use AI?','Only the AI access city allows residents to use AI.'],
  training:['What if people adapted to AI instantly?','New users receive the work bonus when they finish training.'],
  innovation:['What if AI speeds up innovation?','Both cities use AI. Only one gets a research bonus.']
};
function adoptionRate(p){
  return p.rate+'%';
}
const choose=(sel,items)=>el(sel).replaceChildren(...items.map(([v,label])=>new Option(label,v)));
cart(el('cartIcon').getContext('2d'),9,12);
const defaultTip='Select a person or add a cart at a crossing.';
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
  selected=id;el('resident').value=id;put('tag',city().people[id].name.split(' ')[0]);
  const icon=el('avatar'),c=icon.getContext('2d');
  c.clearRect(0,0,21,21);icon.style.background=costumes[id%5][5];sprite(c,id%5,11,20);
  refresh();
}
el('resident').onchange=()=>inspect(Number(el('resident').value));
canvas.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();inspect((selected+(e.key==='ArrowRight'?1:99))%100)}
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
  tip(addMarket(pair[0],x,y)&&addMarket(pair[1],x,y)?'Cart added to both cities.':'Choose an empty crossing.');
  refresh();
};
// Labels, units and the rule to inspect for each result.
const metrics={
  users:['AI users','Blue markers show AI users. Each person represents 1% of the city.',usesAI],
  trained:['Adapted','Trained users have finished learning. New users wait for the work bonus until training ends.',skilled],
  tools:['Innovations','Only experiment 04 adds AI research acceleration.'],
  goods:['Goods made','Total output since 2026. AI skills and workshop robots increase output.'],
  food:['Hungry months','One hungry resident for a month counts once. Kitchens improve meals. Markers show hunger now.',p=>p.hunger>=50],
  health:['Sick months','One ill resident for a month counts once. Clinic triage helps recovery. Red crosses show illness now.',p=>p.sick],
  safety:['Thefts','Total thefts. Patrols and alerts reduce risk.'],
  low:['Lower income','Residents in the lowest income group. Hunger and illness can push people down.',p=>p.band===0],
  trust:['Public trust','Trust falls with theft and heavy policing. Public transfers help restore it.']
};
const value=(key,n)=>key==='trust'?n.toFixed(2):fmt(n);
for(const [key,[label]] of Object.entries(metrics)){
  const button=document.createElement('button');
  button.id='row-'+key;
  button.innerHTML='<span>'+label+'</span><b></b><b></b>';
  button.onclick=()=>{metric=key;refresh()};
  el('metrics').append(button);
}
function refresh(){
  const w=city(),p=w.people[selected],y=yearOf(w);
  put('day',y);put('time',months[w.phase]);put('food',sum(w.sites,b=>b.stock)+' meals');
  put('job',jobs[p.job]+' · '+bands[p.band]);
  put('task',p.task);put('health',p.sick?'Ill':p.immune?'Immune':'Well');
  el('health').classList.toggle('sick',p.sick);
  el('hunger').value=p.hunger;put('pct',Math.floor(p.hunger)+'%');
  put('wallet',fmt(p.cash)+' coins · '+p.meals+' meals');
  const status=q=>skilled(q)?'Trained':usesAI(q)?q.practice+' mo left':'No AI';
  const label=policies[arm].name;
  put('personal',label+' · '+status(p));
  put('viewTitle',(comparing?'Both cities':'Outcomes')+' · '+y);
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
    row.setAttribute('aria-label',metrics[key][0]+', '+vals.map((v,i)=>(comparing?policies[i].name:label)+' '+v).join(', '));
  }
  const [name,help,test]=metrics[metric];
  el('difference').hidden=!comparing;
  put('difference',comparing?difference(metric,scores[0][metric],scores[1][metric]):'');
  mark=test;
  put('overlay',label+' · '+name+' · '+value(metric,scores[arm][metric]));
  const extra=metric==='tools'?' '+(tools.slice(0,w.level).join(', ')||'None yet')+'. '+w.ideas.toFixed(1)+' points'+(thresholds[w.level]?' of '+thresholds[w.level]+' for the next tool.':'.'):'';
  const change=(w.trust-w.previousTrust)*100;
  const trustNote='Trust is a model score out of 100, updated each January. '+(w.index?'Last change '+(change>0?'+':'')+change.toFixed(2)+' points. ':'')+help;
  put('key',metric==='trust'?trustNote:help+extra);
  if(el('spread').open)showRange();
  put('compare',finished()?'Replay '+label:'Run to 2050 →');
  el('step').disabled=finished();
  renderMap(w,selected,mark,elapsed/540);
}
function difference(key,a,b){
  const delta=b-a;
  const title=policies[1].name+' vs. '+policies[0].name+' · ';
  if(key==='trust')return title+(delta>0?'+':'')+delta.toFixed(2)+' trust points';
  const unit=['users','trained','low'].includes(key)?(Math.abs(delta)===1?' percentage point':' percentage points'):'';
  return title+(delta>0?'+':'')+Number(delta.toFixed(1))+unit+(a?' ('+(delta>0?'+':'')+(100*delta/a).toFixed(1)+'% relative)':'');
}
function showRange(){
  if(!batch)batch=compareRuns(policy);
  const delta=Array.from({length:30},(_,i)=>batch[i*2+1][metric]-batch[i*2][metric]);
  const mean=i=>sum(batch.filter((_,j)=>j%2===i),r=>r[metric])/30;
  const a=mean(0),b=mean(1);
  put('range',metrics[metric][0]+' in 2050 · '+policies[0].name+' '+a.toFixed(1)+' vs. '+policies[1].name+' '+b.toFixed(1)+'. '+difference(metric,a,b)+'. Paired range '+Number(Math.min(...delta).toFixed(2))+' to '+Number(Math.max(...delta).toFixed(2))+'. Original map, simulated variation.');
  return {a,b,min:Math.min(...delta),max:Math.max(...delta)};
}
el('spread').ontoggle=()=>{if(el('spread').open)showRange()};
el('save').onclick=()=>{
  showRange();
  const a=document.createElement('a');
  a.download='Project-US-World-Engine-'+policy.test+'.csv';
  a.href='data:text/csv;charset=utf-8,'+encodeURIComponent([Object.keys(batch[0]).join(','),...batch.map(r=>Object.values(r).join(','))].join('\n'));
  a.click();
};
function restart(){
  policies=[0,1].map(i=>treatment(policy,i));
  pair=startPair(1,policies);
  policies.forEach((p,i)=>{
    const button=el(i?'armB':'armA');
    const users=p.initialUsers+' / 100';
    button.children[0].textContent=p.name;
    button.children[1].textContent=users;
    button.children[2].textContent=adoptionRate(p);
    button.setAttribute('aria-label',p.name+', '+p.initialUsers+' of 100 AI users in 2026, '+adoptionRate(p)+' annual adoption per nonuser');
  });
  comparing=false;el('spread').open=false;
  for(const b of experiments)b.setAttribute('aria-pressed',b.dataset.test===policy.test);
  put('question',questions[policy.test][0]);
  const custom=policy.test==='adoption'&&(policy.a!==defaults.a||policy.b!==defaults.b);
  put('intro',custom?'You set the adoption rates in Factors.':policy.test==='innovation'?
    'AI-assisted research gets up to '+policy.innovation+'% extra research. Standard research gets no bonus.':questions[policy.test][1]);
  elapsed=0;setPause(true);inspect(selected);
}
const experiments=document.querySelectorAll('#experiments button');
for(const button of experiments)button.onclick=()=>{
  if(button.dataset.test===policy.test)return;
  draft.test=policy.test=button.dataset.test;batch=null;arm=0;
  metric={adoption:'users',training:'trained',innovation:'tools',access:'users'}[policy.test];
  sync();restart();
};
el('compareView').onclick=()=>{comparing=!comparing;refresh()};
el('armA').onclick=()=>{arm=0;refresh()};
el('armB').onclick=()=>{arm=1;refresh()};
function advance(end){
  pair.forEach((w,i)=>{
    do{completeYear(w,policies[i],policies[i].rate)}while(end&&yearOf(w)<endYear);
  });
  elapsed=540;setPause(true);refresh();
}
el('compare').onclick=()=>{if(finished()){restart();setPause(false)}else advance(true)};
el('step').onclick=()=>advance(false);
el('reset').onclick=()=>{selected=arm=0;metric='users';rate(1);restart()};
const sliders=[
  ['a','Baseline rate',0,50,'Annual adoption chance.',.01],
  ['b','Second rate',0,50,'Default 5.32% follows the 2024–25 US trend.',.01],
  ['training','Time to adapt',0,24,'Months of practice before a new user becomes skilled.'],
  ['boost','Work bonus',0,50,'Extra output after training. The 3% default assumes half of estimated time savings become output.'],
  ['innovation','Research boost',0,200,'Extra research if everyone is trained. Half trained gives half the boost.'],
  ['tax','Income tax',0,50,'Share of income collected for services and transfers.'],
  ['care','Health',0,100,'More care speeds recovery and reduces transmission.'],
  ['police','Policing',0,100,'Patrols deter theft. Heavy enforcement can lower trust.'],
  ['research','Research',0,100,'Funding speeds up innovation.']
];
let resume=false;
el('factors').onclick=()=>{
  resume=!paused;setPause(true);
  el('settings').showModal();el('settings').scrollTop=0;
};
el('done').onclick=()=>el('settings').close();
el('settings').onclose=()=>{
  const changed=sliders.some(([k])=>policy[k]!==draft[k]);
  if(changed){
    batch=null;policy={...draft};restart();
  }
  if(resume)setPause(false);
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
    el(key).value=draft[key];put(key+'Out',draft[key]+(key==='training'?' mo':'%'));
  }
}
const budgets=['care','police','research'];
sliders.forEach(([key,title,min,max,help,step=1],i)=>{
  const label=document.createElement('div');label.className='slider';
  label.innerHTML='<label for="'+key+'">'+title+'</label><input id="'+key+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" aria-describedby="'+key+'Help"><output for="'+key+'" id="'+key+'Out"></output><small id="'+key+'Help">'+help+'</small>';
  el(i<5?'assumptions':'taxes').append(label);
  el(key).oninput=()=>{
    draft[key]=+el(key).value;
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
choose('resident',newWorld().people.map(p=>[p.id,p.name]));
sync();restart();setPause(false);requestAnimationFrame(animate);
