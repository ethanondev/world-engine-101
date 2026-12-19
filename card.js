// Local social card. Label the evidence separately from the simulated inhabitants.
function makeCard(summary){
  const image=tile(1080,1350),c=image.getContext('2d');
  c.imageSmoothingEnabled=false;
  const text=(s,x,y,size,weight=700,fill=ink,width=980)=>{
    c.font=weight+' '+size+'px "Avenir Next", sans-serif';c.fillStyle=fill;c.fillText(s,x,y,width);
  };
  box(c,'#fffaf0',0,0,1080,1350);
  text('Project World Engine 101',44,75,44,800,ink,606);
  text(summary?'30 PAIRED RUNS':pair?'PAIRED TEST '+el('seed').value:'ISLAND OF 100',675,74,32,800,ink,360);
  box(c,ink,0,111,1080,817);c.drawImage(canvas,0,115,1080,810);
  if(pair){
    const info=summary||pair.map(results);
    const left=summary?'Mean residents ever ill':'Residents ever ill';
    text(left,45,1001,49,800);
    text('Map shows island '+(arm?'B':'A')+' · '+date(yearOf(island())),46,1047,29,600);
    for(let i=0;i<2;i++){
      const x=45+i*506;
      box(c,i?'#dcf0ce':'#ffdfce',x,1080,482,135);
      text((i?'B   50%':'A   10%')+' health budget',x+20,1120,27);
      text((summary?info[i].cases.toFixed(1):info[i].cases)+' of 100',x+20,1187,55,800);
    }
    text('Simulation · 10 initial cases per island · 2026 to '+yearOf(island()),45,1270,30);
    text('More care raises recovery under our rules. Transfers fall to pay for it.',45,1314,27,500);
  }else{
    text(date(yearOf(live))+' · '+lenses[el('lens').value],42,1005,53,800);
    text(el('key').textContent,42,1065,31);
    text('Island simulation · '+sum(live.people,p=>+p.sick)+' ill · '+fmt(live.history.at(-1)?.output||0)+' goods last turn',42,1145,32);
    text('Each resident represents one percentage point.',42,1210,29,500);
    const lens=el('lens').value;
    const attribution=yearOf(live)>2026&&['ai','internet'].includes(lens)?'Hypothetical technology scenario. No forecast implied.':sources[lens]?(lens==='internet'&&yearOf(live)>=2025?sources.itu[0]:sources[lens][0]):'Fictional society. No measured class or health shares.';
    text(attribution,42,1290,27,600);
  }
  return image;
}
el('photo').onclick=()=>{
  setPause(true);
  const a=document.createElement('a');
  a.href=makeCard().toDataURL();a.download='Project-World-Engine-101-'+date(yearOf(island()))+'.png';a.click();
};
