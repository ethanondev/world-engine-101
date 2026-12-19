// The full-page route keeps the running world in memory while sources are open.
const uses={
  urban:'Urban living · City dwellers as a share of the world population.',
  poverty:'Extreme poverty · Share below the historical $1.90 daily threshold.',
  power:'Electricity · Share with access to electricity.',
  internet:'Internet use · World estimates through 2024. For 2025 and 2026 we use the ITU update.',
  itu:'Internet use · Revised 2025 and 2026 estimates. The change sets the steady connectivity assumption.',
  bls:'US baseline · The 2007–2019 productivity trend is a comparison point.',
  research:'Research outlook · Why we explore faster AI-assisted research.',
  target:'Research goal · March 2028 inspires the fast case. The adoption date is our assumption.',
  productivity:'US scenarios · The two task-success estimates set the low and high productivity inputs.'
};
const sections=[
  ['history','Milestones',Object.keys(sources).filter(k=>!uses[k])],
  ['data','World data',['urban','poverty','power','internet','itu']],
  ['scenarios','Future scenarios',['research','target','productivity','bls']]
];
function makeReferences(){
  const list=document.getElementById('references');
  let n=0;
  for(const [id,title,keys] of sections){
    const group=document.createElement('section');
    group.className='panel bibliography';group.id=id;
    const heading=document.createElement('h2');
    heading.textContent=title;
    group.append(heading);
    for(const key of keys){
      const row=document.createElement('article');
      const [author,url]=sources[key];
      const link=document.createElement('a');
      link.href='https://'+url;link.target='_blank';link.rel='noreferrer';
      link.textContent=author+' ↗';
      const number=document.createElement('span');
      number.textContent=String(++n).padStart(2,'0');
      const note=document.createElement('p');
      const events=chapters.filter(c=>c.refs.split(' ').includes(key));
      note.textContent=uses[key]||events.map(c=>c.date+' · '+c.title).join('  /  ');
      if(shares[key]){
        const rows=shares[key];
        note.textContent+=' '+date(rows[0][0])+' – '+date(rows.at(-1)[0])+(key==='internet'?' (combined series).':'.');
      }
      row.append(number,link,note);
      group.append(row);
    }
    list.append(group);
  }
  document.getElementById('refTitle').textContent='References ('+n+')';
}
makeReferences();
let wasRunning=false,returnY=0;
function page(){
  const hash=location.hash.slice(1);
  const reading=['references','history','data','scenarios','methods'].includes(hash);
  if(reading&&el('referencePage').hidden){
    wasRunning=!paused;returnY=scrollY;setPause(true);
    el('simulation').hidden=true;el('referencePage').hidden=false;
    document.title='References · Project World Engine 101';
    el('refTitle').focus({preventScroll:true});
  }else if(!reading&&!el('referencePage').hidden){
    el('referencePage').hidden=true;el('simulation').hidden=false;
    document.title='Project World Engine 101';
    if(wasRunning)setPause(false);
    el('sources').focus({preventScroll:true});window.scrollTo(0,returnY);
  }
  if(reading){
    if(hash==='references')window.scrollTo(0,0);
    else el(hash).scrollIntoView();
  }
}
el('sources').onclick=()=>{location.hash='references'};
el('close').onclick=()=>{location.hash='island'};
window.addEventListener('hashchange',page);
page();
