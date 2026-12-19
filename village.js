// Cache terrain and character frames. Only people and fruit change each frame.
const canvas=document.getElementById('world'),ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
function tile(w,h){
  const el=document.createElement('canvas');
  el.width=w;el.height=h;
  return el;
}
const ground=tile(352,264),back=tile(704,528);
const frames=costumes.map((_,i)=>[0,1,2].map(k=>{
  const el=tile(16,18);sprite(el.getContext('2d'),i,8,18,1,k);return el;
}));
let stage=-1;
function settlement(year){
  const next=year<-10000?0:year<-3200?1:year<1800?2:year<1989?3:year<2027?4:5;
  if(next===stage)return;
  stage=next;
  landscape(ground.getContext('2d'),stage);
  const c=back.getContext('2d');
  c.imageSmoothingEnabled=false;c.drawImage(ground,0,0,704,528);
  const dot=(...a)=>box(c,...a);
  function house(x,y,color,roof,clinic=false){
    oval(c,'#739947',x,y,26,5);
    dot('#54303a',x-20,y-30,40,31);dot(color,x-18,y-26,36,25);
    dot('#693e32',x-5,y-15,10,15);dot('#c87e3f',x-3,y-13,6,12);
    dot('#ffec9b',x+1,y-7,2,2);
    for(const a of [-15,8]){
      dot('#58373e',x+a,y-18,8,10);dot('#8de3f2',x+a+1,y-17,6,7);dot('white',x+a+1,y-17,6,2);
    }
    for(let i=0;i<10;i++){
      dot('#4b3336',x-14-i,y-41+i*2,28+2*i,3);
      dot(roof,x-12-i,y-40+i*2,24+2*i,2);
      if(i%2===0)dot('#ffffff48',x-12-i,y-40+i*2,24+2*i,1);
    }
    if(clinic){dot('white',x-7,y-38,15,15);dot('#d9383d',x-1,y-36,4,11);dot('#d9383d',x-5,y-32,12,4)}
  }
  function plot(x,y){
    dot('#7f4a36',x,y,54,32);dot('#bd793e',x+2,y+2,50,28);
    for(let i=0;i<6;i++)for(let j=0;j<3;j++){
      const a=x+5+i*8,b=y+6+j*9;
      dot('#7a442d',a,b+2,6,3);dot('#357742',a+1,b-1,4,4);
      dot('#c7ed44',a-1,b-2,3,3);dot('#ffe342',a+3,b-3,3,3);
    }
  }
  if(stage>0){plot(192,349);plot(438,357);house(258,160,'#ffe29d','#cb7040')}
  if(stage>=2){house(450,159,'#f8edbd','#488abb',stage>=3);house(145,213,'#ffe9be','#bd5536')}
  if(stage>=3){house(552,212,'#f3d5b7','#7461ae');house(346,420,'#ffd880','#b4542d')}
  if(stage>=4){
    for(const x of [285,411]){
      dot(ink,x-12,111,24,45);dot('#6592ab',x-10,113,20,41);dot('#9ecbdd',x-10,113,15,41);
      for(let i=0;i<4;i++)for(let j=0;j<3;j++)dot('#386484',x-8+j*6,117+i*9,4,6);
      dot(ink,x-1,101,2,10);dot('#ff7d3d',x-2,99,4,3);
    }
  }
  if(stage===5)for(const x of [282,399]){
    dot(ink,x,395,36,20);
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){dot('#486db8',x+2+i*8,397+j*8,7,7);dot('#77befc',x+2+i*8,397+j*8,7,2)}
  }
}
function drawResident(c,p,x,y,walk){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(p.dir,1);
  c.drawImage(frames[p.id%5][walk],-8,-18);c.restore();
}
// Offset crowded sprites slightly for readability. Contact uses real coordinates.
let visible=[];
function layout(w,amount){
  const positions=w.people.map(p=>{
    const from=p.prev||p;
    return {p,x:from.x+(p.x-from.x)*amount,y:from.y+(p.y-from.y)*amount};
  });
  for(let k=0;k<3;k++){
    for(let i=0;i<positions.length;i++){
      const a=positions[i];
      for(let j=0;j<i;j++){
        const b=positions[j],dx=a.x-b.x,dy=a.y-b.y;
        if(Math.abs(dx)>15||Math.abs(dy)>18)continue;
        const d=Math.hypot(dx,dy)||.1;
        const scale=Math.max(0,16-d)*.48/d;
        const x=(dx||.1)*scale,y=dy*scale;
        a.x+=x;b.x-=x;a.y+=y;b.y-=y;
      }
    }
  }
  return positions;
}
function renderMap(w,selected,mark,amount){
  settlement(yearOf(w));ctx.drawImage(back,0,0);
  for(const b of w.sites)berry(ctx,b.x,b.y,b.stock>0);
  const focus=w.people[selected];
  visible=layout(w,amount);
  const pos=visible[selected];
  ctx.strokeStyle='#543040bb';ctx.lineWidth=1.5;ctx.setLineDash([4,4]);
  ctx.beginPath();ctx.moveTo(pos.x,pos.y);ctx.lineTo(focus.goal.x,focus.goal.y);ctx.stroke();
  const ordered=[...visible].sort((a,b)=>a.y-b.y);
  for(const {p,x,y} of ordered){
    oval(ctx,'#32472760',x,y,8,2);
    if(mark&&mark(p))oval(ctx,'#fff0a6',x,y-8,11,12);
  }
  function drawOne(p,x,y){
    if(p===focus){
      oval(ctx,ink,x,y,11,4);oval(ctx,'#fff6c5',x,y,10,3);
      oval(ctx,'#6d9944',x,y,8,2);
    }
    const step=Math.floor((p.steps-(1-amount)*(p.travel||0))/3)%4;
    drawResident(ctx,p,x,y,step===1?1:step===3?2:0);
    if(mark&&mark(p)&&!p.sick){box(ctx,'#27496f',x-4,y-24,8,6);box(ctx,'#3ee1ff',x-3,y-23,6,4)}
    if(p.sick){
      box(ctx,'white',x+4,y-22,9,9);box(ctx,'#df1935',x+7,y-21,3,7);box(ctx,'#df1935',x+5,y-19,7,3);
    }
  }
  for(const {p,x,y} of ordered)if(p!==focus)drawOne(p,x,y);
  drawOne(focus,pos.x,pos.y);
  const tag=document.getElementById('tag');
  tag.style.left=pos.x/704*100+'%';tag.style.top='calc('+((pos.y-22)/528*100)+'% - 6px)';
}
