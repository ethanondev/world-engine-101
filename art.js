// Small pixel sprites are drawn at their native resolution, then scaled by CSS.
const ink='#29283d';
const costumes=[
  ['#743947','#b75742','#ffcb95','#f56b52','#a53339','#ffdcc8'],
  ['#392d42','#62415a','#bd7358','#55b5ff','#2d62ad','#cbe8ff'],
  ['#be642f','#ffc149','#ffd5a0','#b28aff','#7447b6','#e7dcff'],
  ['#20273b','#3d4661','#de9263','#42c599','#13735e','#c4f0d9'],
  ['#753c27','#b56835','#ffbf82','#ffbd3a','#c06a25','#ffecae']
];
const heads=[
 ['    ##    ##    ','  ##hh####hh##  ',' #hHHhhhhhhHHh# ',' #hHhHHHHHHhHh# ','  ##HHHHHHHH##  ','  #hHHHhhhhhh#  '],
 ['      ##        ','    ##Hh###     ','  ##hHHHHhh##   ',' #hHHHHHHHHHh#  ','  #hHHhhHHHHhh# ','  #hhhsshhhh##  '],
 ['      ##        ','   ###HH###     ','  #HHHHHHHH#    ',' #HHHHHHHHHH#   ',' #HHHHhhHHHHh#  ',' #HHhhsshhHHh#  '],
 ['    ##   ##     ','   #HH###Hh#    ','  #HHHHHHHhh#   ',' #hHHHHHHHHHh#  ','  #hhHhHhhHhh#  ','  #hshhssshhh#  '],
 ['    #######     ','   #cccccCc#    ','  #cccccccCc#   ','  #CCCCCCCCC### ','  #hhhh######## ','  #hssssssssh#  ']
];
function box(c,color,x,y,w=1,h=1) {
  c.fillStyle=color;
  c.fillRect(Math.round(x),Math.round(y),w,h);
}
function oval(c,color,x,y,rx,ry) {
  for(let i=-ry;i<=ry;i++) {
    const w=Math.round(rx*Math.sqrt(1-(i/(ry+0.35))**2));
    box(c,color,x-w,y+i,w*2+1);
  }
}
function sprite(c,id,x,y,dir=1,walk=0) {
  const [h,H,s,C,d]=costumes[id];
  const colors={'#':ink,h,H,s,C,d,c:'#ffe170',w:'#fff9de',b:'#ef876b'};
  const rows=[...heads[id],
    '  #hssssssssh#  ','  #ss#ssss#ss#  ','  #ss#ssss#ss#  ','  #sbssssssbs#  ',
    '   #ssssssss#   ','    ###ss###    ','    #CwwwwC#    ','   #CCCssCCC#   ',
    '   #s#CCCC#s#   ','   ###dddd###   ','     ######     ',
    walk===1?'    ###  ##     ':walk===2?'     ##  ###    ':'     ##  ##     '];
  c.save(); c.translate(Math.round(x),Math.round(y)); c.scale(dir,1);
  rows.forEach((row,j)=>[...row].forEach((k,i)=>{if(colors[k]) box(c,colors[k],i-8,j-18)}));
  c.restore();
}
function cart(c,x,y,stock=true){
  box(c,ink,x-8,y-11,16,11);box(c,'#f5f1de',x-6,y-9,12,7);
  for(let i=0;i<5;i++)box(c,!stock?'#9f989b':i%2?'#fff0b1':'#e84f4d',x-8+i*3,y-12,3,5);
  box(c,'#34825a',x-4,y-6,8,3);
  for(const dx of [-6,3])box(c,ink,x+dx,y,4,2);
}
// A fictional Manhattan street grid with a skyline across the river.
function cityscape(c,level){
  let seed=909;
  const rnd=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n);
  const d=(...a)=>box(c,...a);
  const line=(color,x,y,X,Y,size=2)=>{
    const n=Math.max(Math.abs(X-x),Math.abs(Y-y));
    for(let i=0;i<=n;i++)d(color,x+i*(X-x)/n,y+i*(Y-y)/n,size,size);
  };
  const slate='#343752',gold='#ffcd57',cream='#fff1c7';
  for(let i=0;i<14;i++)d('hsl('+(198+i*1.3)+' 70% '+(71+i*2)+'%)',0,i*10,960,10);
  oval(c,'#fff1b3',614,58,34,34);
  for(let i=0;i<22;i++)d('#fff9dfaa',rnd(940),10+rnd(84),22+rnd(62),4);
  function tower(x,y,w,h,wall,shadow,glass){
    d(shadow,x,y-h,w,h);d(wall,x+2,y-h+2,w-9,h-2);
    d('#ffffff88',x+2,y-h+2,w-8,2);
    for(let i=5;i<w-10;i+=7)for(let j=7;j<h-2;j+=8)d(rnd(6)?glass:cream,x+i,y-h+j,4,5);
  }
  for(let x=0;x<960;x+=24) tower(x,138,18+rnd(23),18+rnd(62),'#94b8cf','#82aabc','#bacfd4');
  for(let x=0;x<960;x+=37) tower(x,141,28+rnd(25),28+rnd(57),'#617b9b','#485777','#9cc9d8');
  for(const [x,y] of [[211,58],[355,39],[500,65],[733,53]]){
    const stone=x===355?'#d19d78':'#7395ad';
    tower(x-34,142,68,115-y,stone,slate,'#405676');
    tower(x-24,126,48,113-y,stone,slate,'#c8e2dd');
    tower(x-14,120,28,120-y,stone,slate,'#335470');
    d(slate,x-6,y-9,12,13);d(slate,x-2,y-30,4,26);d('#fff8b2',x-1,y-30,2,13);
  }
  d('#4196b1',0,143,960,577);
  for(let i=0;i<440;i++)d(rnd(2)?'#64b9cc':'#3385a4',rnd(960),144+rnd(576),5+rnd(29),2);
  d('#3b4561',0,695,960,25);
  // Bridge over the east waterfront.
  for(const x of [632,882]){
    for(const a of [-14,9])d(slate,x+a,85,8,80);
    for(const y of [84,91,116])d(slate,x-14,y,29,5);
    for(const z of [-1,1])for(let i=0;i<126;i++){
      const yy=134-51*(1-i/125)**2;
      d(slate,x+z*i,yy,2,3);
      if(i%10===0)d(slate,x+z*i,yy,1,146-yy);
    }
  }
  d(slate,510,145,450,6);d('#c79e7d',510,144,450,2);
  for(let i=0;i<6;i++){const x=23+i*82;d(cream,x,163,32,5);d('#ce6651',x,168,28,3);d(cream,x+6,157,16,6)}
  d('#dad2bf',10,177,887,515);d('#77778a',15,182,876,504);
  for(const x of avenues){
    d('#505567',x-17,181,34,505);
    for(let y=185;y<682;y+=14)d('#fdd677',x-1,y,2,7);
  }
  for(const y of streets){
    d('#505567',14,y-17,875,34);
    for(let x=16;x<887;x+=14)d('#fdd677',x,y,7,2);
    for(const x of avenues){
      d('#515566',x-17,y-17,34,34);
      for(let j=-12;j<=12;j+=5)for(const side of [-20,14]){
        d('#eeeae0',x+j,y+side,3,6);d('#eeeae0',x+side,y+j,6,3);
      }
    }
  }
  function tree(x,y){
    oval(c,'#3a544b77',x+3,y,10,4);d('#633f37',x-2,y-10,4,11);
    oval(c,'#225854',x,y-11,9,10);oval(c,'#4c9b58',x-2,y-14,8,8);oval(c,'#97ca59',x-4,y-17,5,4);
  }
  const styles=[['#cb7961','#894a4b'],['#879cb2','#445979'],['#e2b584','#97615d'],['#b96c57','#784658'],['#88b9c8','#47738f']];
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    const x=avenues[i]+20,y=streets[j]+20;
    d('#d2c8b7',x,y,92,70);d('#f3e7ca',x,y,92,3);
    if((i===2||i===3)&&(j===1||j===2)){
      d('#8bbd57',x+1,y+1,90,68);
      line('#ffe1ac',x+2,y+30,x+84,y+43,6);line('#ffe1ac',x+42,y,x+46,y+63,6);
      oval(c,'#408495',x+38,y+37,21,13);oval(c,'#62c5ce',x+38,y+35,19,10);
      for(const [a,b] of [[12,23],[29,20],[65,18],[82,28],[18,61],[68,61],[82,56]])tree(x+a,y+b);
      continue;
    }
    let offset=5;
    const count=(i+j)%3===0?1:2;
    for(let k=0;k<count;k++){
      const w=count===1?80:39,xx=x+offset,base=y+58,h=30+rnd(23);
      const [paint,shade]=styles[rnd(styles.length)];
      d('#7b6768',xx+3,base-h+3,w+3,h+4);
      d(slate,xx-1,base-h-7,w+2,h+9);d(paint,xx,base-h,w-6,h);d(shade,xx+w-7,base-h,w>50?7:6,h);
      d('#dad8ce',xx,base-h-6,w-1,6);d('#8b8a90',xx+4,base-h-5,w-10,3);
      for(let r=0;r<h-19;r+=10)for(let a=4;a<w-12;a+=9){
        d(slate,xx+a,base-h+r+3,6,8);d(rnd(4)?'#b1d5da':gold,xx+a+1,base-h+r+4,4,4);
        d('#fae3b7',xx+a,base-h+r+10,6,1);
      }
      d('#29354a',xx+4,base-12,w-15,12);
      for(let a=6;a<w-14;a+=9)d('#93b9c7',xx+a,base-9,6,7);
      const awning=[gold,'#d94748','#228479','#5b6fc0'][rnd(4)];
      for(let a=2;a<w-10;a+=5)d(a%2?cream:awning,xx+a,base-15,5,6);
      if((i+j+k)%4===0){
        const top=base-h-6;
        for(const a of [7,18])d(slate,xx+a,top-10,3,11);
        d(slate,xx+4,top-20,20,16);d('#b6704d',xx+6,top-18,16,12);
        for(let r=0;r<7;r++)d(slate,xx+3+r,top-20-r,22-r*2,1);
      }
      if(i===4&&j===1&&k===0){d('white',xx+10,base-34,15,15);d('#db4e4c',xx+15,base-32,5,11);d('#db4e4c',xx+12,base-29,11,5)}
      if(level>0&&k===0&&j===3)d('#315f8d',xx+5,base-h-7,23,6);
      offset+=42;
    }
    tree(x+84,y+61);
    if((i+j)%2===0)tree(x+7,y+61);
    if(!((i+j)%3)){d(slate,x+25,y+57,40,11);d('#faf9ee',x+26,y+58,38,1);for(let k=0;k<3;k++)oval(c,[gold,'#ef5040','#42ad83'][k],x+33+k*11,y+63,4,4)}
  }
  for(let j=0;j<5;j++)for(let i=0;i<6;i++)if((i+j)%3===0){
    const x=avenues[i]+36+rnd(41),y=streets[j]+(i%2?8:-8);
    d(slate,x-12,y-6,24,13);d(gold,x-11,y-5,22,10);d('#354966',x-6,y-5,13,10);d(gold,x-3,y-5,7,9);d(cream,x-2,y-2,5,3);
  }
  for(let i=0;i<5;i++){
    const x=909+rnd(21),y=230+i*95;
    d('#2e6380',x+2,y+3,15,39);d(cream,x,y,15,36);d('#d06f52',x+2,y+6,11,23);
  }
}
