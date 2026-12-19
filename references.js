let wasRunning=false,returnY=0;
function page(){
  const hash=location.hash.slice(1);
  const reading=hash==='references';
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
  if(reading)window.scrollTo(0,0);
}
el('sources').onclick=()=>{location.hash='references'};
el('close').onclick=()=>{location.hash='island'};
window.addEventListener('hashchange',page);
page();
