'use strict';
// All artwork is drawn locally. Sprite coordinates are centered on a 48-unit tile.
const Art = (() => {
  const tau = Math.PI * 2;
  let g, seed;
  function random() { seed = (Math.imul(seed,1664525)+1013904223) >>> 0; return seed/4294967296 }
  function pick(a) { return a[Math.floor(random()*a.length)] }
  function use(canvas,w=canvas.width,h=canvas.height) {
    g=canvas.getContext('2d');
    g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    g.lineJoin=g.lineCap='round'; g.clearRect(0,0,w,h);
  }
  function at(x,y,scale,fn,angle=0) {
    g.save(); g.translate(x,y); g.rotate(angle); g.scale(scale,scale); fn(); g.restore();
  }
  function paint(c,s,w=1) {
    if(c) { g.fillStyle=c; g.fill() }
    if(s) { g.lineWidth=w; g.strokeStyle=s; g.stroke() }
  }
  function line(path,s,w) { shape(path,null,s,w) }
  function shape(path,c,s,w) {
    const p=new Path2D(path);
    if(c) {g.fillStyle=c;g.fill(p)}
    if(s) {g.lineWidth=w;g.strokeStyle=s;g.stroke(p)}
  }
  function oval(x,y,a,b,c,s,w,r=0) {
    g.beginPath(); g.ellipse(x,y,a,b,r,0,tau); paint(c,s,w);
  }
  function dot(x,y,r,c,s,w) { oval(x,y,r,r,c,s,w) }
  function box(x,y,w,h,r,c,s,l) { g.beginPath();g.roundRect(x,y,w,h,r);paint(c,s,l) }
  function grad(top,bottom,...stops) {
    const fill=g.createLinearGradient(0,top,0,bottom);
    stops.forEach((s,i)=>fill.addColorStop(i/(stops.length-1),s));return fill;
  }
  function glow(x,y,r,c) {
    const fill=g.createRadialGradient(x,y,0,x,y,r);
    fill.addColorStop(0,c);fill.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,fill);
  }
  function star(x,y,r,c) {
    at(x,y,r,()=>shape('M0 -1 Q.1 -.1 .8 0 Q.1 .1 0 1 Q-.1 .1 -.8 0 Q-.1 -.1 0 -1',c));
  }
  function leaf(x,y,s,a,c,l) {
    at(x,y,s,()=>{
      shape('M0 0 Q-11 -11 0 -22 Q12 -10 0 0',c);
      shape('M0 0 Q-8 -10 0 -22 Q-2 -8 0 0',l);
    },a);
  }
  function sprig(x,y,s,a,dark,light) {
    at(x,y,s,()=>{
      line('M0 0 Q-8 -35 5 -86',dark,2);
      for(let j=0;j<7;j++) for(const k of [-1,1])
        leaf(-2+(j-2)**2*.25,-10-j*11,1.6-j*.14,k*(1.22-j*.09),dark,light);
      leaf(5,-83,.94,.22,dark,light);
    },a);
  }
  function bloom(x,y,s,c) {
    for(let i=0;i<5;i++) dot(x+Math.sin(i*tau/5)*s*.57,y+Math.cos(i*tau/5)*s*.57,s*.47,c);
    dot(x,y,s*.43,'#f8af36');
  }
  function mushroom(x,y,s) {
    at(x,y,s,()=>{
      line('M0 0 Q-1 -7 2 -14','#fff1bd',6);
      shape('M-12 -10 Q-8 -27 2 -25 Q12 -25 15 -13 Q9 -6 -12 -10','#ce492b','#75352a',1.2);
      shape('M-10 -12 Q-5 -27 4 -24 Q11 -22 12 -16 Q2 -19 -10 -12','#fa8143');
      dot(-3,-18,2.4,'#fff0b8');dot(6,-21,1.8,'#fff0b8');dot(10,-15,1.5,'#fff0b8');
    },-.12);
  }
  function lamp(x,y,s) {
    at(x,y,s,()=>{
      glow(0,0,27,'#ffd33eb5');
      dot(0,-14,4,null,'#66301a',2);
      box(-9,-10,18,22,5,grad(-10,11,'#ffb323','#ffffb4','#ffb82d'),'#743d1a',2);
      box(-5,-7,10,15,4,'#fffac4');star(0,0,7,'white');
      shape('M-12 -9 L-5 -15 H5 L12 -9Z M-10 9 H10 L8 14 H-8Z','#905029','#532b19',2);
      line('M-9 -10 H8 M-6 10 H4','#ffce62',1.7);
    });
  }
  function squirrel(t=0) {
    const ink='#452617', fur=grad(-16,14,'#ef9b45','#bb592b','#77301e');
    at(-12,9,1,()=>{
      shape('M7 5 C-21 14 -26 -15 -20 -24 C-15 -34 -1 -32 1 -23 C3 -14 -8 -18 -5 -10 Q-3 -3 7 -4Z',grad(-30,6,'#f7bc65','#b45b2c','#823b26'),ink,2.1);
      line('M-7 -26 C-19 -27 -22 -9 -9 1','#ffe199',4.3);
      line('M-5 -22 Q-14 -24 -12 -10','#74361e',3.5);
    },Math.sin(t)*.12);
    for(const k of [-1,1]) oval(-3+k*7,17+Math.sin(t)*k*2,6,3.6,'#aa5029',ink,2);
    oval(-3,7,13,13,fur,ink,2); oval(1,9,8,10,'#ffe0a3');
    line('M-13 2 Q-17 12 -9 15','#ffdc91',3);
    for(const x of [-3,16]){
      oval(x,-17,5.9,7.5,'#a94c25',ink,2);
      oval(x,-17,3,4,'#ffad86');
    }
    shape('M-10 -1 Q-13 -20 5 -20 C17 -21 21 -13 21 -8 Q32 3 14 7 Q-6 10 -10 -1',fur,ink,2);
    shape('M-8 -4 Q-1 2 8 -3 Q19 -9 23 -4 Q26 5 11 6 Q-5 7 -8 -4','#fff0c6');
    line('M-7 -8 L0 -10 M2 -17 L6 -14 M8 -18 L10 -16','#73351d',2.2);
    oval(9,-7,3.65,4.6,'#281e17');dot(10,-9,1.65,'white');
    oval(1,-2,3.4,1.95,'#f59b76');
    oval(22,-5,3.1,2.45,'#361f19');
    line('M13 1 Q17 4 19 0',ink,1.15);
    shape('M-12 3 Q-1 10 12 5 L10 10 Q0 14 -12 7Z','#47b09a','#164737',1.4);
    oval(7,13,5,3.3,'#d97b37',ink,1.5,-.5);
    lamp(-18,0,.72);
  }
  function bug(t=0) {
    const ink='#32222a';
    for(const k of [-1,1]) for(let i=-1;i<2;i++)
      at(10*k,i*8,1,()=>line('M0 0 L6 -2 L9 3',ink,3.8), (k<0?Math.PI:0)+Math.sin(t*2+i)*.35);
    dot(0,-16,4.7,null,'#6c411f',2.6);line('M0 -13 V-8','#714327',3);
    oval(0,0,16,15,grad(-14,12,'#ffbc68','#e65434','#90292c'),ink,2.4);
    line('M-13 -5 Q0 -16 13 -5 M0 -10 V0','#ffcf71',2.4);
    box(-14,-4,28,18,8,'#422c37','#ffac55',2.5);
    for(const k of [-1,1]) {
      oval(k*6,5,3,4.6,'#ffdb74',null,0,k*.23);
      dot(k*5.4,4,1.55,'#fffad5');
      dot(k*9,-6,1.7,ink);
    }
    line('M-5 16 H5',ink,2.8);
  }
  function burr(t=0) {
    at(0,0,1,()=>{
      const p=[];
      for(let i=0;i<24;i++){
        const r=i%2?14:20;
        p.push([Math.cos(i*tau/24)*r,Math.sin(i*tau/24)*r]);
      }
      shape('M'+p.join(' L')+'Z',grad(-19,18,'#f6bef5','#b572be','#724584'),'#402844',2.1);
      oval(0,3,13,12,'#733e68','#593354',2);
      for(const k of [-1,1]){
        oval(k*5,2,4.3,5.6,'#fff4c9');dot(k*4.6,3,2.5,'#2a1e28');
        line('M'+k*2+' -2 l'+k*7+' -4','#482539',2.5);
      }
      shape('M-3 9 L0 5 L3 9','#f7a068');
      leaf(-1,-14,.62,.95,'#589b4b','#acd460');
    },.13*Math.sin(t));
  }
  function flower(t=0) {
    glow(0,0,26+2*Math.sin(t),'#ffbb16cc');
    for(let i=0;i<5;i++) at(0,0,1,()=>{
      shape('M-6 -4 Q-8 -11 0 -17 Q8 -11 6 -4 L0 2Z',grad(-17,0,'#fffaba','#ffc024','#ef8421'),'#fff6b8',1.4);
    },i*tau/5+t*.19);
    dot(0,0,6,'#fff9b4','#ed9320',1.6);star(0,0,6,'white');
  }
  function drop() {
    shape('M0 -8 Q-6 -2 -6 1 A6 6 0 0 0 6 1 Q6 -2 0 -8',grad(-8,6,'#ceffff','#48dbf0','#1c95cc'),'#b4faff',1.3);
    oval(-1.8,0,1.5,2.6,'white',null,0,.4);dot(2,3,1,'#bfffff');
  }
  function forest() {
    const canvas=document.getElementById('forest'), w=innerWidth, h=innerHeight;
    const ratio=Math.min(2,devicePixelRatio);
    canvas.width=w*ratio;canvas.height=h*ratio;use(canvas,w,h);seed=238;
    box(0,0,w,h,0,grad(0,h,'#0a2934','#216063','#16464a','#062129'));
    glow(w*.46,h*.31,w*.55,'#6bb3905c');
    const unit=Math.max(480,h)/800;
    for(let layer=0;layer<3;layer++){
      for(let i=0;i<14;i++) {
        const x=random()*w;
        at(x,0,unit*(.66+layer*.22),()=>{
          const tint=['#23606166','#16494f99','#082b3699'][layer];
          shape('M-35 -20 Q22 338 -60 830 L48 830 Q2 375 57 -20',tint);
          line('M-9 410 Q-22 221 -197 147 M9 304 Q3 170 137 60',tint,16);
        },(random()-.5)*.23);
      }
    }
    for(const side of [1,-1]){
      at(side===1?0:w,0,unit,()=>{
        g.scale(side,1);
        shape('M-40 0 H83 Q24 197 64 420 Q87 557 187 686 L-48 820Z','#09282d');
        shape('M-50 -10 H459 Q401 60 196 96 Q65 113 9 257Z','#09282d');
        line('M22 470 Q-2 311 22 209 Q45 83 217 48 M30 379 Q22 180 105 127','#153a38',9);
        for(let j=0;j<9;j++){
          let x=random()*440,y=30+random()*160;
          at(x,0,1,()=>{
            line('M0 0 Q-20 58 0 '+y,'#356156',2);
            for(let i=8;i<y;i+=18) leaf(20*(i/y-1)*i/y*2,i,.65+random()*.45,pick([-2,2]),'#13463e','#225a48');
          });
        }
        for(let i=0;i<65;i++){
          const x=random()*570;
          leaf(x,random()*Math.max(0,139-x*.29)-32,1.3+random()*2,2+random()*2,pick(['#09262c','#123b38']),'#1b4e42');
        }
        for(let i=0;i<28;i++) {
          const x=random()*500;
          sprig(x,836,random()*1.9+(x<100?1.4:.45),random()*2-.86,'#082c30','#114740');
        }
        sprig(0,767,2.6,.68,'#1a5949','#307957');
        sprig(88,823,1.85,-.33,'#0c3837','#1d5946');
        for(let i=0;i<40;i++) leaf(random()*420,815,1.6+random()*3,random()*2-1,'#08262c','#10383a');
      });
    }
    for(let i=0;i<115;i++) {
      const x=random()*w,y=random()*h,s=.65+random()**3*2.6;
      glow(x,y,s*9,'#ffd94655');dot(x,y,s,'#ffec88bd');
    }
  }
  function vignette() {
    seed=634;
    box(0,0,300,135,0,grad(0,135,'#f8e6b3','#fff1c7','#b4ca83'));
    for(let i=0;i<16;i++){
      let x=random()*310;
      oval(x,137,40,random()*35+12,pick(['#9bb577','#acc979','#8db372']));
    }
    for(let i=0;i<20;i++) sprig(154+random()*163,145,random()*.9,random()*2-1,'#457547','#6c934c');
    for(let i=0;i<8;i++) leaf(279,121,2+random()*1.7,random()*2-.9,'#265949','#508345');
    at(234,75,2.38,()=>lamp(0,0,1),.13);
    sprig(297,10,.95,-2.23,'#376340','#649451');
    sprig(305,2,1.33,-1.62,'#477144','#7da644');
    for(let i=0;i<50;i++) {
      const x=random()*310;
      dot(x,135+Math.sin(x/50)*9,8+random()*12,pick(['#346442','#4e7d3f','#709a42']));
    }
    mushroom(193,124,1.48);mushroom(170,129,.79);mushroom(274,118,.96);
    for(let i=0;i<14;i++) bloom(random()*300,119+random()*16,2+random()*3,'#fff5b9');
    for(let i=0;i<9;i++) star(158+random()*140,25+random()*82,3+random()*4,'#fffed0');
  }
  function init(){
    forest(); window.addEventListener('resize',forest);
    use(document.getElementById('painting'),300,135); vignette();
    const icons={bug,burr,flower,drop,hero:squirrel,logo:squirrel};
    for(const [id,draw] of Object.entries(icons)) {
      let canvas=document.getElementById(id);
      use(canvas,60,60*canvas.height/canvas.width);
      let hero=id==='hero'||id==='logo';
      at(hero?34:30,30*canvas.height/canvas.width,hero?.96:id==='drop'?2.65:1.19,draw);
    }
  }


  const tile=45, board=document.getElementById('garden'), layer=document.createElement('canvas');
  const dew=document.createElement('canvas');
  dew.width=dew.height=60;
  use(dew,30,30);
  glow(15,15,14,'#3af5ff60');
  at(15,15,1,drop);
  layer.width=board.width;layer.height=board.height;
  const w=19*tile,h=15*tile;
  function terrain(map,level) {
    use(layer,w,h);seed=188+level;
    box(0,0,w,h,0,grad(0,h,'#203835','#244743','#20373a'));
    const palette=[
      ['#143627','#265739','#448645','#82b94c','#add665','#548e3c'],
      ['#103632','#205f55','#3c906d','#68be80','#b0df84','#39886b'],
      ['#303427','#4d5a2c','#87913d','#cbc043','#ffee89','#9a8537']
    ][level];
    function each(draw) {
      map.forEach((row,y)=>[...row].forEach((c,x)=>at(x*tile+tile/2,y*tile+tile/2,1,()=>draw(x,y,c))));
    }
    each((x,y,c)=>{
      for(let i=0;i<19;i++){
        const a=random()*45-22,b=random()*45-22;
        oval(a,b,random()*3+.4,random()*1.5+.2,pick(['#112a2b66','#9cbb8b1f','#acc39c17']));
      }
      if(c==='~'||c==='='){
        box(-23,-23,46,46,0,grad(-23,23,'#135055','#19777e','#175971'));
        for(let j=0;j<9;j++)
          oval(random()*42-21,random()*42-21,random()*7,1,'#aafceb4d');
        if(c==='~') {
          for(let i=0;i<2;i++){
            const a=random()*24-12,b=random()*24-12;
            g.beginPath();g.moveTo(a,b);g.arc(a,b,7+random()*6,.2,5.8);paint('#61a756','#36835b',1);
            if(random()<.35)bloom(a,b,5,'#ffbacf');
          }
        }
      }
      if(c==='='){
        for(let j=-2;j<=2;j++){
          box(j*9-4.5,-19+random()*3,9,37,1.4,grad(-17,17,'#e2a45e','#ad723e','#8e5833'),'#542e22',1.4);
          for(const k of [-1,1]) dot(j*9,k*13,1.35,'#684628');
          line('M'+(j*9-1)+' -9 q2 6 0 17','#ecb67980',1.3);
        }
      }
    });
    // Overlapping rounded segments join into continuous banks with shaded fronts.
    for(let z=0;z<4;z++) each((x,y,c)=>{
      if(c!=='#')return;
      const right=map[y][x+1]==='#', below=map[y+1]?.[x]==='#';
      const size=[44,42,41,39][z], off=[5,2,-1,-4][z];
      const rect=(dx,dy)=>box(-size/2,off-size/2,size+dx,size+dy,13,palette[z]);
      rect(right?45:0,0); if(below)rect(0,45);
      if(right&&below&&map[y+1][x+1]==='#')rect(45,45);
    });
    each((x,y,c)=>{
      if(c!=='#')return;
      const edge=x===0||x===18||y===0||y===14;
      for(let j=0;j<23;j++){
        const a=random()*36-18,b=random()*33-20;
        dot(a,b,random()*4+.5,pick([palette[4]+'ab',palette[2]+'71',palette[5]+'78']));
      }
      const n=edge?5:1;
      for(let j=0;j<n;j++){
        const a=random()*32-16,b=random()*30-13;
        for(const k of [-1,1])leaf(a,b,(edge?.46:.28)+random()*.32,k*(.3+random()),palette[edge?1:2],palette[edge?2:4]);
      }
      if(random()<.24) {
        for(let i=0;i<3;i++) bloom(random()*25-12,random()*25-14,2.5+random()*2.5,pick(['#fff3bc','#ffd05c','#ffad82']));
      } else if(random()<.075){
        mushroom(-2,9,.86);mushroom(11,12,.49);
      }
      if(edge&&(x===0||x===18)&&(y===2||y===12)) lamp(0,0,1);
    });
    const shade=grad(0,h,'#04161e48','#00192100','#00192100','#04161e48');
    box(0,0,w,h,0,shade);
  }
  function render(game,t) {
    use(board,w,h);g.drawImage(layer,0,0,w,h);
    const {items,player,enemies,power,safe,effects}=game;
    for(const [i,type] of items) {
      const x=(i%19+.5)*tile,y=(Math.floor(i/19)+.5)*tile;
      if(type==='*')at(x,y+Math.sin(t*3+i)*2,1,()=>flower(t));
      else {
        const r=11.8+.9*Math.sin(t*3+i);
        g.drawImage(dew,x-r,y-r,2*r,2*r);
      }
    }
    for(let i=0;i<29;i++){
      const x=((i*137+Math.cos(t*.56+i)*19)+w)%w,y=(i*53+Math.sin(t*.7+i)*17+h)%h;
      star(x,y,2.2+Math.sin(t*1.5+i)*1.9,'#ffef9aa8');
    }
    for(const a of [...enemies,player]){
      if(a.rest>0)continue;
      const x=(a.x+.5)*tile,y=(a.y+.5)*tile,hero=a===player;
      oval(x,y+14,18,6,'#071a1ca6');
      if(hero||power>0){
        glow(x,y,hero?51:29,hero?'#ffd83860':'#ffdb6977');
        if(power>0||safe>0) dot(x,y,hero?24:20,null,power>0?'#ffda55':'#affffa',2.2+Math.sin(10*t));
      }
      at(x,y+Math.sin(t*9)*1.5,1,()=>{
        if(hero) {
          if(safe>0)g.globalAlpha=.72+.26*Math.cos(t*15);
          g.scale(a.face*.88,.88);squirrel(a.dir===-1?0:t*15);
        } else {
          if(power>0){g.scale(.81,.81);g.globalAlpha=.72}
          if(a.kind==='bug')bug(t*7);else burr(t*7);
        }
      });
    }
    for(const fx of effects) {
      const life=fx.life;
      at((fx.x+.5)*tile,(fx.y+.5)*tile,1,()=>{
        g.globalAlpha=Math.min(1,life*2);
        for(let j=0;j<6;j++) star(Math.cos(j*tau/6)*(1-life)*29,Math.sin(j*tau/6)*(1-life)*29,5*life,fx.color);
        if(fx.text){
          g.font='bold 21px sans-serif';g.textAlign='center';
          g.strokeStyle='#193732';g.lineWidth=4;g.strokeText(fx.text,0,-18-(1-life)*24);
          g.fillStyle=fx.color;g.fillText(fx.text,0,-18-(1-life)*24);
        }
      });
    }
  }
  return {init,terrain,render};
})();
