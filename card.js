// Local social card. Label the evidence separately from the simulated inhabitants.
function makeCard(average=false){
  const report=average?showRange():null;
  const image=tile(1080,1350),c=image.getContext('2d');
  c.imageSmoothingEnabled=false;
  const text=(s,x,y,size,weight=700,fill=ink,width=980)=>{
    c.font=weight+' '+size+'px "Avenir Next", sans-serif';c.fillStyle=fill;c.fillText(s,x,y,width);
  };
  box(c,'#fffaf0',0,0,1080,1350);
  text('Project Level Up',44,75,44,800,ink,606);
  text(document.querySelector('#experiments [aria-pressed=true]').textContent.trim()+' · '+(average?2050:yearOf(city())),680,74,32,800,ink,355);
  box(c,ink,0,111,1080,817);c.drawImage(canvas,0,115,1080,810);
  text(metrics[metric][0]+' · '+fmt(population)+' residents per city',45,1001,49,800);
  text(average?'2050 averages · 30 paired simulations · Map is illustrative':'District '+(districtIndex()+1)+' · '+policies[arm].name+' · '+months[city().phase]+' '+yearOf(city()),46,1047,29,600);
  const single=!average&&!comparing;
  pair.forEach((w,i)=>{
    if(single&&i!==arm)return;
    const x=single?45:45+i*506;
    box(c,i?'#d4f1ec':'#ffe69e',x,1080,single?988:482,135);
    const p=policies[i];
    text(p.name,x+20,1114,28,800,ink,440);
    text(fmt(p.initialUsers)+' users in 2026 · '+adoptionRate(p)+' per year',x+20,1147,23,600,ink,440);
    const mean=average&&(i?report.b:report.a);
    const score=average?(isCount(metric)?share(mean).toFixed(2)+'%':mean.toFixed(metric==='wage'?4:2)+(metric==='rich'?'%':'')):value(metric,results(w)[metric]);
    const suffix=average&&isCount(metric)?' of residents':metric==='rich'?' of cash':' '+units[metric];
    text(score+suffix,x+20,1199,41,800,ink,single?940:442);
  });
  text(average?difference(metric,report.a,report.b):el('question').textContent,45,1266,34);
  text(average?'Rates are yearly chances for nonusers. Hypothetical model.':'Annual rate per nonuser · Simulated scenario, 2026–2050',45,1314,27,500);
  return image;
}
function saveImage(average){
  setPause(true);
  const a=document.createElement('a');
  a.href=makeCard(average).toDataURL();a.download='Project-Level-Up-'+policy.test+'-'+metric+'-'+(average?'30-pairs':yearOf(city()))+'.png';a.click();
}
el('photo').onclick=()=>saveImage(false);
el('meanCard').onclick=()=>saveImage(true);
