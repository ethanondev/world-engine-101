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
function berry(c,x,y,ripe=true) {
  oval(c,'#67994b',x,y+1,7,2);
  oval(c,'#225543',x,y-2,6,3);
  oval(c,'#225543',x,y-4,4,3);
  oval(c,'#328444',x,y-3,5,2);
  for(const [dx,dy] of [[-4,-4],[-2,-6],[1,-5],[3,-3],[-2,-2]]) box(c,'#85c937',x+dx,y+dy,3,2);
  if(!ripe) return;
  for(const [dx,dy] of [[-4,-5],[0,-8],[3,-4],[-1,-2]]) {
    box(c,'#9b2040',x+dx-1,y+dy-1,4,4);
    box(c,'#ff4149',x+dx-1,y+dy-1,3,3);
    box(c,'#fff2c9',x+dx-1,y+dy-1);
  }
}
function landscape(c,stage) {
  let seed=201;
  const rnd=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n);
  const dot=(...args)=>box(c,...args);
  const disc=(...args)=>oval(c,...args);
  const W=c.canvas.width,H=c.canvas.height;
  dot('#51bdcf',0,0,W,H);
  // The same stepped coastline traces the shallow water, sand and grassy bank.
  const shore=[];
  for(let j=0;j<H;j+=2) for(let i=0;i<W;i+=2) {
    const x=(i-176)/154,y=(j-134)/103;
    const a=Math.atan2(y,x);
    const r=Math.hypot(x,y)+0.032*Math.sin(5*a)+0.022*Math.cos(9*a)+0.018*Math.sin(14*a)+0.012*Math.cos(19*a);
    shore.push([i,j,r]);
    if(r<1.18) dot('#53cdd4',i,j,2,2);
    if(r<1.11) dot('#70e0d9',i,j,2,2);
    if(r<1.055) dot('#94ebe0',i,j,2,2);
    if(r<1.023) dot('#edfff0',i,j,2,2);
    if(r<1) dot('#dfa054',i,j,2,2);
    if(r<0.985) dot('#ffdc8b',i,j,2,2);
    if(r<0.964) dot('#ffe7a2',i,j,2,2);
    if(r<0.956 && rnd(10)===0) dot('#ecbb70',i,j,2);
  }
  for(let i=0;i<460;i++) {
    const [x,y,r]=shore[rnd(shore.length)];
    if(r>1.035) {
      dot(rnd(4)?'#ffffff47':'#299fbd77',x,y,2+rnd(7));
      if(!rnd(3)) dot('#ffffff70',x+3,y+1,3);
    }
  }
  for(const [i,j,r] of shore) {
    if(r<0.928) dot('#be7e42',i,j-1,2,2);
    if(r<0.928) dot(rnd(5)?'#e6a34e':'#d69145',i,j-3,2,2);
    if(r<0.928) dot('#64933c',i,j-5,2,2);
    if(r<0.928) dot('#91c949',i,j-7,2,2);
    if(r<0.90) dot('#a8d95a',i,j-7,2,2);
  }
  for(let i=0;i<360;i++){
    const [x,y,r]=shore[rnd(shore.length)];
    if(r<0.83) disc(['#b0dd60','#99d056','#9bd352'][rnd(3)],x,y-7,4+rnd(10),2+rnd(4));
  }
  // Old footpaths meeting at the cottage.
  function path(points,width) {
    for(let j=1;j<points.length;j++) {
      const [x,y]=points[j-1], [a,b]=points[j], n=Math.ceil(Math.hypot(a-x,b-y));
      for(let i=0;i<n;i++) {
        const X=x+(a-x)*i/n,Y=y+(b-y)*i/n;
        disc('#e2cb72',X,Y,width+rnd(3),width-1+rnd(3));
        disc('#f5da86',X,Y,width,width-2);
        if(!rnd(2)) dot('#d7b969',X+rnd(12)-6,Y+rnd(10)-5,2,1);
      }
    }
  }
  path([[175,78],[175,98],[161,115],[155,132],[165,149],[184,165],[200,187],[202,204]],6);
  path([[157,132],[140,138],[102,137],[78,131],[65,120]],5);
  path([[165,148],[186,142],[215,121],[230,119],[250,126],[266,144]],5);
  for(let i=0;i<1700;i++){
    const [x,y,r]=shore[rnd(shore.length)];
    if(r>0.89) continue;
    const col=['#69ad4b','#d4ec69','#87c043','#f3f191'][rnd(4)];
    dot(col,x,y-7,2);
    if(!rnd(4)){dot(col,x-1,y-8);dot(col,x+2,y-9,1,2)}
    if(!rnd(20)) {
      dot('#4b9b4a',x,y-8,1,3);
      dot(rnd(3)?'#fffde3':'#ff9b68',x-1,y-9,3,2);
      dot('#ffb72e',x,y-9);
    }
  }
  function tree(x,y,s) {
    const tile=document.createElement('canvas');
    tile.width=36;tile.height=48;
    const brush=tile.getContext('2d');
    brush.translate(18,42);
    const disc=(...args)=>oval(brush,...args),dot=(...args)=>box(brush,...args);
    disc('#649c42',2,0,14,4);
    dot('#503530',-4,-15,8,16);dot('#894b31',-2,-13,5,13);dot('#bd7238',-2,-10,2,8);
    const crown=[[0,-30,10],[-7,-24,8],[7,-23,8],[-9,-17,8],[8,-16,8],[0,-16,11]];
    for(const [a,b,r] of crown) disc('#235645',a,b,r,r-1);
    for(const [a,b,r] of crown) disc('#308044',a,b-1,r-1,r-3);
    for(const [a,b,r] of crown.reverse()) {
      disc('#4ca83e',a-1,b-3,r-2,r-4);
      disc('#7ec43a',a-2,b-5,r-4,r-6);
      for(let i=0;i<7;i++) dot(rnd(2)?'#b3dd50':'#61b636',a-6+rnd(9),b-8+rnd(6),2+rnd(3),2);
    }
    c.imageSmoothingEnabled=false;
    c.drawImage(tile,x-Math.round(18*s),y-Math.round(42*s),Math.round(36*s),Math.round(48*s));
  }
  function rock(x,y,r){
    disc('#639b4b',x,y+1,r+2,2);disc('#485064',x,y-2,r,r-2);
    disc('#878e97',x,y-3,r-1,r-3);disc('#c3c4ac',x-1,y-5,r-3,2);
  }
  function fence(x,y,n){
    dot('#874b2d',x,y-7,n*9+1,6);dot('#ecae5c',x,y-6,n*9,2);
    for(let i=0;i<=n;i++){
      dot('#794831',x+i*9,y-10,4,12);dot('#d58843',x+i*9+1,y-9,2,10);dot('#ffd980',x+i*9,y-10,4,2);
    }
  }
  fence(115,75,4);fence(198,75,4);fence(67,187,3);fence(245,184,3);
  for(const a of [[105,76,6],[247,91,7],[256,93,5],[47,146,5],[105,201,7],[112,204,4],[224,200,6],[305,128,6],[271,173,5]]) rock(...a);
  for(const a of [[129,59,0.78],[214,59,0.8],[103,68,1],[237,71,1.04],[72,86,0.86],[58,106,1.1],[39,124,0.8],[277,96,1.12],[298,109,0.88],[42,168,0.69],[59,187,0.94],[298,180,0.78],[275,197,0.92],[251,210,0.82],[84,202,0.76],[135,223,0.69],[112,215,0.85]]) tree(...a);
  if(stage===0){
    disc('#997749',176,72,16,5);
    for(let i=0;i<14;i++)dot('#92643d',174-i,46+i*2,4+2*i,2);
    for(let i=0;i<9;i++)dot('#493333',175-i,56+i*2,2+2*i,2);
    return;
  }
  // Cottage
  disc('#79a645',176,78,28,5);
  dot('#583635',154,50,44,30);dot('#f5b663',156,52,40,25);
  for(let i=0;i<5;i++)dot('#ffdc8a',156,58+i*4,40,2);
  dot('#5f3430',169,60,13,20);dot('#a85936',171,62,9,17);dot('#ffd874',177,70,2,2);
  for(const x of [158,185]) {
    dot('#813e2c',x,61,9,11);dot('#84d8e0',x+1,62,7,8);
    dot('#fff6ba',x+1,62,7,2);dot('#835344',x+4,62,1,8);dot('#835344',x,66,8);
    dot('#90502d',x-1,71,11,2);
  }
  dot('#593737',184,33,9,18);dot('#aa5c48',185,34,6,16);dot('#6b3f38',183,32,11,4);
  dot('#ffc083',184,32,9,2);
  for(let i=0;i<11;i++){
    dot('#642e33',160-i,37+i*2,32+i*2,3);
    dot(i%2?'#c64332':'#e95533',162-i,38+i*2,28+i*2,2);
    for(let j=0;j<4;j++)dot('#ff8648',163-i+rnd(25+i*2),38+i*2,3);
  }
  dot('#fd9352',160,37,32,2);dot('#8d4933',168,79,15,2);dot('#e69c56',167,81,17,2);
}
