// Cache terrain and character frames. Only people and markets change each frame.
const canvas=document.getElementById('world'),ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
function tile(w,h){
  const el=document.createElement('canvas');
  el.width=w;el.height=h;
  return el;
}
const back=tile(canvas.width,canvas.height);
const frames=costumes.map((_,i)=>[0,1,2].map(k=>{
  const el=tile(16,18);sprite(el.getContext('2d'),i,8,18,1,k);return el;
}));
let stage=-1;
function settlement(level){
  if(level===stage)return;
  stage=level;
  cityscape(back.getContext('2d'),level);
}
function drawResident(c,p,x,y,walk){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(p.dir,1);
  c.drawImage(frames[p.id%5][walk],-8,-18);c.restore();
}
// Offset crowded sprites slightly for readability. Contact uses real coordinates.
let visible=[];
function layout(district,amount){
  const positions=district.people.map(p=>{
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
  settlement(w.level);ctx.drawImage(back,0,0);
  const district=w.districts[Math.floor(selected/districtSize)];
  for(const b of district.sites)cart(ctx,b.x+17,b.y+17,b.stock>0);
  const focus=w.people[selected];
  visible=layout(district,amount);
  const pos=visible[selected%districtSize];
  ctx.strokeStyle='#543040bb';ctx.lineWidth=1.5;ctx.setLineDash([4,4]);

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
    if(mark&&mark(p)){box(ctx,'#27496f',x-4,y-24,8,6);box(ctx,'#3ee1ff',x-3,y-23,6,4)}
    if(p.sick){
      box(ctx,'white',x+4,y-22,9,9);box(ctx,'#df1935',x+7,y-21,3,7);box(ctx,'#df1935',x+5,y-19,7,3);
    }
  }
  for(const {p,x,y} of ordered)if(p!==focus)drawOne(p,x,y);
  drawOne(focus,pos.x,pos.y);
  const tag=document.getElementById('tag');
  tag.style.left=pos.x/canvas.width*100+'%';tag.style.top='calc('+((pos.y-22)/canvas.height*100)+'% - 6px)';
}
