const el=id=>document.getElementById(id);
const put=(id,value)=>{if(el(id).textContent!==String(value))el(id).textContent=value};
const fmt=v=>Math.round(v).toLocaleString('en-US');
const date=y=>y<0?fmt(-y)+' BCE':String(y);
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
const baseline=atYear(2026);
let currentRun=null;
let live=structuredClone(baseline),policy={...initialPolicy};
let selected=0,paused=false,speed=1,pair=null,arm=0,elapsed=0,last=0,lastDraw=0,mark=null;
const island=()=>pair?pair[arm]:live;
const finished=()=>yearOf(island())===(pair?2036:currentRun?2026:2100);
const ownPolicy=i=>({...initialPolicy,care:i?50:10});
const choose=(sel,items)=>el(sel).replaceChildren(...items.map(([v,label])=>new Option(label,v)));
choose('resident',live.people.map(p=>[p.id,p.name]));
choose('seed',Array.from({length:30},(_,i)=>[i+1,'#'+(i+1)]));
choose('scenario',presets.map((p,i)=>[i,p.name]).concat([['custom','Custom']]));
el('scenario').value='1';
const lenses={people:'Everyone',ill:'Illness',low:'Lower income',urban:'Urban living',power:'Electricity',poverty:'Extreme poverty',internet:'Internet use',ai:'AI use'};
function setLenses(){
  choose('lens',Object.entries(lenses).filter(([key])=>currentRun?key!=='ai':!['urban','power','poverty'].includes(key)));
}
setLenses();
berry(el('berryIcon').getContext('2d'),9,11);
const defaultTip='Click a person or plant berries on grass.';
let tipTimer;
function tip(message){
  clearTimeout(tipTimer);put('tip',message);
  tipTimer=setTimeout(()=>put('tip',pair?'Select a resident · Paired test locked':defaultTip),2300);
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
  selected=id;el('resident').value=id;put('tag',island().people[id].name.split(' ')[0]);
  const icon=el('avatar'),c=icon.getContext('2d');
  c.clearRect(0,0,21,21);icon.style.background=costumes[id%5][5];sprite(c,id%5,11,20);
  refresh();
}
el('resident').onchange=()=>inspect(Number(el('resident').value));
canvas.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();inspect((selected+(e.key==='ArrowRight'?1:99))%100)}
};
canvas.onclick=e=>{
  const x=e.offsetX*704/canvas.clientWidth,y=e.offsetY*528/canvas.clientHeight;
  let closest=14**2,target=null;
  for(const {p,x:px,y:py} of visible){
    const distance=(x-px)**2+(y-py+9)**2;
    if(distance<closest){closest=distance;target=p}
  }
  if(target)return inspect(target.id);
  if(pair)return tip('Both islands are locked during the experiment.');
  tip(plant(live,x,y)?'Berry bush planted!':'Choose open ground away from other bushes.');
  refresh();
};
function highlight(w,y){
  const lens=el('lens').value;
  let description='Red crosses show who is ill.';
  mark=null;
  if(lens==='ill'||lens==='low'){
    mark=lens==='ill'?p=>p.sick:p=>p.band===0;
    if(y<-10000&&lens==='low')mark=null;
    description=mark?sum(w.people,p=>+mark(p))+' of 100 · '+lenses[lens]+' · Fictional':'Shared pool before farming in this model.';
  }else if(lens!=='people'){
    let data;
    if((y>2026||y===2026&&lens==='ai')&&['internet','ai'].includes(lens)){
      const a=technology(y,policy.gap,policy.aiStart,policy.aiBase,policy.adoption);
      data={percent:100*(lens==='internet'?a[0]+a[1]:a[0]),source:'Scenario'};
    }else if(lens!=='ai')data=historicalShare(lens,y);
    if(data){
      const n=Math.round(data.percent);
      mark=p=>(p.id*37)%100<n;
      description=n+' of 100 · '+data.source+' · '+data.percent.toFixed(1)+'% worldwide'+(lens==='poverty'?' ($1.90, 2011 prices)':'');
    }else description='No estimate for this year.';
  }
  put('key',description);
  put('overlay',pair?'Test '+(arm?'B · 50%':'A · 10%')+' health budget':mark?lenses[lens]+' · '+description.split(' · ')[0]:'');
}
function refresh(){
  const w=island(),y=yearOf(w),p=w.people[selected];
  put('day',date(y));put('time',y<1800?'Era step':months[w.phase]);
  put('food',sum(w.sites,b=>b.stock)+' berries');
  const m=[['Well',w.people.filter(a=>!a.sick).length],['Ill',w.people.filter(a=>a.sick).length],['Hungry',w.people.filter(a=>a.hunger>=50).length],[y<1800?'Goods':'Goods / yr',fmt(w.history.at(-1)?.output||0)]];
  el('metrics').innerHTML=m.map(([label,v])=>'<div>'+label+'<b>'+v+'</b></div>').join('');
  put('job',y<-10000?'Forager · Shared pool':jobs[p.job]+' · '+bands[p.band]);
  put('task',p.task);put('health',p.sick?'Ill':p.immune?'Immune':'Well');
  el('health').classList.toggle('sick',p.sick);
  el('hunger').value=p.hunger;put('pct',Math.floor(p.hunger)+'%');
  put('wallet',fmt(p.cash)+' coins  ·  '+fmt(p.meals)+' meals  ·  #'+(selected+1));
  highlight(w,y);
  if(pair)showTrial();
  else{
    if(currentRun){
      const chapter=chapters.findLast(ch=>ch.year<=y);
      put('historyYear',date(y));
      put('event',chapter.date+' · '+chapter.title);
      put('story',chapter.story);
      el('timebar').value=w.index;el('timebar').setAttribute('aria-valuetext',date(y));
    }
    put('step',finished()?'End':'+'+fmt(periods[w.index])+(periods[w.index]===1?' year':' years'));
    el('step').disabled=finished();
    put('grant',(100-policy.care-policy.police-policy.research)+'% returned equally · '+(w.history.at(-1)?.crime||0)+' thefts last turn · '+Math.round(w.trust*100)+'% trust');
    put('tech','Research · '+(tools[w.level]||'Complete')+(tools[w.level]?' ('+Math.floor(w.ideas)+' / '+thresholds[w.level]+')':''));
    const t=y>2026?y:2036,a=technology(t,policy.gap,policy.aiStart,policy.aiBase,policy.adoption);
    const lo=productivity(t,policy.aiStart,policy.benefit,1),hi=productivity(t,policy.aiStart,policy.benefit,1.2);
    const range=lo.toFixed(1)===hi.toFixed(1)?lo.toFixed(1):lo.toFixed(1)+' to '+hi.toFixed(1);
    put('case',t+' scenario · '+Math.round(a[0]*100)+' AI users per 100. US output per hour in '+Math.min(t,2036)+' (2026 = 100) · '+range+'.');
  }
  renderMap(w,selected,mark,elapsed/540);
}
function showTrial(){
  const w=island();
  const r=pair.map(results);
  put('progress','Paired test · '+months[w.phase]+' '+yearOf(w));
  ['a','b'].forEach((id,i)=>{
    const b=el(id),x=r[i],label=i?'B':'A';
    put('arm'+label,label+' · '+(i?50:10)+'% care');
    el('arm'+label).setAttribute('aria-pressed',arm===i);
    b.setAttribute('aria-pressed',arm===i);
    b.innerHTML='<strong>'+id.toUpperCase()+' · '+(i?50:10)+'% health</strong>'+x.cases+' ever ill · '+fmt(x.sickMonths)+' sick months<br>'+fmt(x.goods)+' goods';
  });
  const diff=r[1].cases-r[0].cases;
  const gap=diff?'B has '+Math.abs(diff)+(diff>0?' more':' fewer')+' cases than A.':'The case counts are equal.';
  put('outcome',(finished()?'Final result':'So far')+' · '+gap+' This is a simulation.');
  put('intro','Run '+el('seed').value+' · '+r[0].cases+' ever ill in A, '+r[1].cases+' in B.');
  put('compare','Return to my island');
  el('finish').disabled=finished();
  el('save').disabled=!finished();
}
function testing(on){
  document.body.classList.toggle('testing',on);
  el('begin').hidden=on;el('trial').hidden=!on;el('switch').hidden=!on;
  if(!on)put('intro',question);
  el('step').hidden=on;el('factors').hidden=on;
  clearTimeout(tipTimer);put('tip',on?'Select a resident · Paired test locked':defaultTip);
}
const question=el('intro').textContent;
let saved;
function startTrial(){
  if(!pair)saved={paused,speed,elapsed,selected,lens:el('lens').value};
  pair=[trial(baseline,+el('seed').value),trial(baseline,+el('seed').value)];
  arm=0;elapsed=0;testing(true);el('lens').value='ill';rate(5);setPause(false);
  inspect(pair[0].people.find(p=>p.sick).id);
}
function leaveTrial(){
  pair=null;testing(false);put('compare','Compare two islands →');
  el('lens').value=saved.lens;elapsed=saved.elapsed;rate(saved.speed);setPause(saved.paused);inspect(saved.selected);
}
el('compare').onclick=()=>pair?leaveTrial():startTrial();
el('again').onclick=el('seed').onchange=startTrial;
el('armA').onclick=el('a').onclick=()=>{arm=0;refresh()};
el('armB').onclick=el('b').onclick=()=>{arm=1;refresh()};
el('finish').onclick=()=>{
  for(let i=0;i<2;i++)while(yearOf(pair[i])<2036)completeYear(pair[i],ownPolicy(i));
  elapsed=540;setPause(true);refresh();
};
el('save').onclick=()=>{
  const rows=pair.map((w,i)=>({seed:w.seed,from:2026,to:2036,healthPercent:i?50:10,...results(w)}));
  const a=document.createElement('a');
  a.download='Project-World-Engine-101-outbreak-'+rows[0].seed+'.csv';
  a.href='data:text/csv;charset=utf-8,'+encodeURIComponent([Object.keys(rows[0]).join(','),...rows.map(r=>Object.values(r).join(','))].join('\n'));
  a.click();
};
function travel(y){
  live=atYear(y,policy);elapsed=540;setPause(true);refresh();
}
el('timebar').max=years.indexOf(2026);
el('timebar').onchange=()=>travel(years[+el('timebar').value]);
el('timebar').oninput=()=>{setPause(true);put('historyYear',date(years[+el('timebar').value]))};
function historyView(on){
  document.body.classList.toggle('exploring',on);
  el('calendar').hidden=!on;
  document.querySelector('.lab').hidden=el('begin').hidden=el('factors').hidden=on;
  put('viewTitle',on?'History copy':'Your island');
  setLenses();
}
el('begin').onclick=()=>{
  currentRun={live,policy,paused,selected,elapsed,speed,lens:el('lens').value};
  policy={...initialPolicy};rate(1);historyView(true);travel(years[0]);
  el('today').focus({preventScroll:true});window.scrollTo(0,0);
};
el('today').onclick=()=>{
  const savedRun=currentRun;
  currentRun=null;
  ({live,policy,elapsed}=savedRun);
  historyView(false);el('lens').value=savedRun.lens;
  rate(savedRun.speed);setPause(savedRun.paused);inspect(savedRun.selected);
  el('begin').focus({preventScroll:true});window.scrollTo(0,0);
};
el('step').onclick=()=>{completeYear(live,policy);elapsed=540;setPause(true);refresh()};
el('lens').onchange=refresh;
el('shock').onclick=()=>{outbreak(live);el('lens').value='ill';refresh();el('settings').close()};
el('reset').onclick=()=>{
  if(pair)return startTrial();
  if(currentRun)return travel(years[0]);
  policy={...initialPolicy};live=structuredClone(baseline);elapsed=0;rate(1);
  el('lens').value='people';el('scenario').value='1';sync();setPause(paused);inspect(0);
};
const sliders=[
  ['tax','Income tax',0,50,'Share of income collected for services and transfers.'],
  ['care','Health',0,100,'More care speeds recovery and reduces transmission.'],
  ['police','Policing',0,100,'Patrols deter theft. Heavy enforcement can lower trust.'],
  ['research','Research',0,100,'Funding unlocks better tools and eventually vaccines.'],
  ['gap','Connectivity',0,15,'Share of people still offline who connect each year.',.1],
  ['aiStart','AI start year',2027,2037,'When new AI adoption and extra US productivity gains begin.'],
  ['aiBase','Initial AI use',0,100,'Assumed share of online people using AI in 2026.'],
  ['adoption','AI adoption',0,25,'Share of remaining online nonusers who adopt AI each year.'],
  ['benefit','US gains realized',0,100,'Fraction of the estimated productivity boost applied to the US index.']
];
let resumeAfterSettings=false;
el('factors').onclick=()=>{
  resumeAfterSettings=!paused;setPause(true);
  el('settings').showModal();el('settings').scrollTop=0;
};
el('done').onclick=()=>el('settings').close();
el('settings').onclose=()=>{if(resumeAfterSettings)setPause(false)};
function factorGroup(future){
  el('policy').hidden=future;el('projection').hidden=!future;
  el('budgetTab').setAttribute('aria-pressed',!future);
  el('futureTab').setAttribute('aria-pressed',future);
}
el('budgetTab').onclick=()=>factorGroup(false);
el('futureTab').onclick=()=>factorGroup(true);
function sync(){
  for(const [key] of sliders){
    el(key).value=policy[key];put(key+'Out',policy[key]+(key==='aiStart'?'':'%'));
  }
}
sliders.forEach(([key,title,min,max,help,step=1],i)=>{
  const label=document.createElement('div');label.className='slider';
  label.innerHTML='<label for="'+key+'">'+title+'</label><input id="'+key+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" aria-describedby="'+key+'Help"><output for="'+key+'" id="'+key+'Out"></output><small id="'+key+'Help">'+help+'</small>';
  el(i<4?'taxes':'assumptions').append(label);
  el(key).oninput=()=>{
    policy[key]=+el(key).value;
    if(i>0&&i<4){
      const [a,b]=['care','police','research'].filter(k=>k!==key);
      const left=100-policy[key],total=policy[a]+policy[b];
      if(total>left){policy[a]=Math.round(policy[a]*left/total);policy[b]=left-policy[a]}
    }
    if(i>=4)el('scenario').value='custom';
    sync();refresh();
  };
});
el('scenario').onchange=()=>{
  const p=presets[el('scenario').value];
  if(!p)return;
  Object.assign(policy,{gap:p.gap,aiStart:p.start,adoption:p.diffusion,benefit:p.uptake,aiBase:20});sync();refresh();
};
function animate(now){
  const dt=Math.min(150,now-last);last=now;
  if(!paused&&!document.hidden){
    elapsed+=dt*speed;
    if(elapsed>=540){
      elapsed-=540;
      if(pair)pair.forEach((w,i)=>tick(w,ownPolicy(i)));
      else tick(live,policy);
      if(finished()){elapsed=540;setPause(true)}
      refresh();lastDraw=now;
    }else if(now-lastDraw>48){
      renderMap(island(),selected,mark,elapsed/540);lastDraw=now;
    }
  }
  requestAnimationFrame(animate);
}
sync();inspect(0);requestAnimationFrame(animate);
