// Local social card. Label the evidence separately from the simulated inhabitants.
function makeCard(){
  const image=tile(1080,1350),c=image.getContext('2d');
  c.imageSmoothingEnabled=false;
  const text=(s,x,y,size,weight=700,fill=ink,width=980)=>{
    c.font=weight+' '+size+'px "Avenir Next", sans-serif';c.fillStyle=fill;c.fillText(s,x,y,width);
  };
  box(c,'#fffaf0',0,0,1080,1350);
  text('Project World Engine 101',44,75,44,800,ink,606);
  text(el('test').selectedOptions[0].text+' · '+yearOf(island()),680,74,32,800,ink,355);
  box(c,ink,0,111,1080,817);c.drawImage(canvas,0,115,1080,810);
  text(metrics[metric][0]+' · 100 residents',45,1001,49,800);
  text('Map shows island '+(arm?'B':'A')+' · Run '+seed+' · '+months[island().phase]+' '+yearOf(island()),46,1047,29,600);
  pair.forEach((w,i)=>{
    const x=45+i*506;
    box(c,i?'#d4f1ec':'#ffe69e',x,1080,482,135);
    text((i?'B   ':'A   ')+treatmentLabel(i),x+20,1120,27);
    text(value(metric,results(w)[metric]),x+20,1187,55,800);
  });
  text('Simulated from 2026 · Hypothetical assumptions',45,1270,30);
  text(questions[policy.test][0],45,1314,27,500);
  return image;
}
el('photo').onclick=()=>{
  setPause(true);
  const a=document.createElement('a');
  a.href=makeCard().toDataURL();a.download='Project-World-Engine-101-'+yearOf(island())+'.png';a.click();
};
