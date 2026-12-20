'use strict';
const levels=[
  {name:'萤火溪谷',speed:2.32,duration:8,map:[
    '###################',
    '#*......#........*#',
    '#.###.#.#.###.###.#',
    '#.B.#.#.....#.....#',
    '###.#.###.#.#.###.#',
    '#.......#.#...#...#',
    '#.###~#.#.###~#.#.#',
    '#....=...P...=....#',
    '#.#.#~###.#.#~###.#',
    '#...#...#.#.......#',
    '#.###.#.#.###.#.###',
    '#.....#.....#.#.F.#',
    '#.###.###.#.#.###.#',
    '#*........#......*#',
    '###################'
  ]},
  {name:'青荷水庭',speed:2.72,duration:7,map:[
    '###################',
    '#...#....*....#...#',
    '#.#.#.###.###.#.#.#',
    '#.#...#.....#...#.#',
    '#.###.#.###.#.###.#',
    '#....B...#....F...#',
    '#.~~#.##.#.##.#~~.#',
    '#*==.....P.....==*#',
    '#.~~#.#.###.#.#~~.#',
    '#.....#..#..#.....#',
    '###.####.#.####.###',
    '#...#....#....#...#',
    '#.#.#.##...##.#.#.#',
    '#........*........#',
    '###################'
  ]},
  {name:'金叶幽径',speed:3.05,duration:6,map:[
    '###################',
    '#*....#.....#....*#',
    '#.#.#.#.###.#.###.#',
    '#...#...#B..#.#...#',
    '#.#.###.#.#.#.#.###',
    '#.#...#...#...#...#',
    '#.#~#.###.#.###~#.#',
    '#..=.....P.....=..#',
    '#.#~###.#.###.#~#.#',
    '#..=....#.......#.#',
    '#.#~#.#####.###.#.#',
    '#.#......F......#.#',
    '#.#.####.#..#####.#',
    '#........*.......*#',
    '###################'
  ]}
];

const directions=[[0,-1],[1,0],[0,1],[-1,0]];
const $=id=>document.getElementById(id);
const game={mode:'start',level:0,score:0,best:0,lives:3,clock:0};
const key='mosslight-best-v1';
try { game.best=Number(localStorage.getItem(key))||0 } catch {}
let sound=false,audio;
function tone(freq,duration=.12){
  if(!sound || !audio)return;
  const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
  osc.frequency.value=freq;gain.gain.value=.045;
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+duration);
}
$('sound').onclick=()=>{
  if(!audio && window.AudioContext)audio=new AudioContext();
  if(!audio)return;
  audio.resume();sound=!sound;
  $('sound').setAttribute('aria-pressed',sound);
  $('sound').setAttribute('aria-label',sound?'关闭音效':'开启音效');
  tone(784,.3);
};
function hud(){
  if(game.score>game.best){
    game.best=game.score;
    try{localStorage.setItem(key,game.best)}catch{}
  }
  $('best').textContent=game.best;$('score').textContent=game.score;
  $('level').textContent='第'+['一','二','三'][game.level]+'关';
  $('place').textContent=levels[game.level].name;
  $('amount').textContent=game.count;$('total').textContent=game.total;
  $('fill').style.width=game.count/game.total*100+'%';
  $('hearts').setAttribute('aria-label',game.lives+' 条生命');
  if($('hearts').childElementCount!==3){
    $('hearts').innerHTML='<svg viewBox="0 0 24 24"><path d="M12 21C9 18 1 13 1 8Q1 -1 12 5Q23 -1 23 8C23 13 15 18 12 21Z"/><path d="M5 9Q5 6 8 6" fill="none" stroke="#ffcf95" stroke-width="2"/></svg>'.repeat(3);
  }
  [...$('hearts').children].forEach((h,i)=>h.classList.toggle('empty',i>=game.lives));
}
function meter(){
  const show=game.power>0;
  $('power').hidden=!show;
  if(show) {
    const label='苔灯反击　'+game.power.toFixed(1)+' 秒';
    if($('status').textContent!==label)$('status').textContent=label;
    $('time').style.transform='scaleX('+game.power/levels[game.level].duration+')';
  }
}
function screen(mode) {
  game.mode=mode;
  const prompts={
    start:['点亮小苔灯','收齐露珠，采星灯花反击巡守','开始寻露'],
    pause:['林间小憩','本关已收集 '+game.count+' / '+game.total+' 颗露珠','继续寻露'],
    next:['露珠收齐啦','下一站 · '+levels[game.level+1]?.name+'　生命 +1（最多 3 条）','进入下一关'],
    lost:['苔灯熄灭了',levels[game.level].name+' · 得分 '+game.score,'再试一次'],
    won:['三座花园全亮了','全部通关 · 总得分 '+game.score,'再玩一次']
  };
  const prompt=prompts[mode];
  $('cover').hidden=!prompt;
  $('pause').disabled=mode!=='play' && mode!=='pause';
  $('pause').querySelector('span').textContent=mode==='pause'?'继续':'暂停';
  if(prompt){
    [$('heading').textContent,$('message').textContent,$('action').textContent]=prompt;
    $('reset').hidden=mode!=='pause';
  }
  hud();meter();
}
function actor(c,kind) {
  const index=game.cells.indexOf(c);
  const x=index%19,y=Math.floor(index/19);
  return {kind,x,y,tx:x,ty:y,dir:-1,face:1,rest:0};
}
function spawn() {
  game.player=actor('P','squirrel');
  game.enemies=[actor('B','bug'),actor('F','burr')];
  game.buffer=-1;game.power=0;game.safe=0;game.stun=0;game.effects=[];
}
function setup(level) {
  game.level=level;
  const map=levels[level].map;
  game.cells=map.join('');
  game.items=new Map();
  game.count=game.total=0;
  [...game.cells].forEach((c,i)=>{
    if(c==='*')game.items.set(i,'*');
    else if('.='.includes(c)) {game.items.set(i,'.');game.total++}
  });
  spawn();Art.terrain(map,level);
}
function restart(){
  game.lives=3;game.score=0;setup(0);screen('play');steer(1);
}
function action(){
  if(game.mode==='pause')screen('play');
  else if(game.mode==='next'){
    game.lives=Math.min(3,game.lives+1);setup(game.level+1);screen('play');steer(1);
  }else if(game.mode!=='play')restart();
}
function pause(){
  if(game.mode==='play')screen('pause');
  else if(game.mode==='pause')screen('play');
}
function openPath(x,y) {return !'#~'.includes(game.cells[y*19+x])}
function canGo(a,d){
  if(d===-1)return false;
  const [dx,dy]=directions[d];return openPath(a.x+dx,a.y+dy);
}
function steer(dir) {
  if(game.mode==='start') {screen('play')}
  if(game.mode!=='play')return;
  const p=game.player;
  // Reverse immediately even between tiles. Other turns wait for the next matching exit.
  if(p.dir!==-1 && dir===(p.dir+2)%4 && (p.x!==p.tx||p.y!==p.ty)) {
    const [dx,dy]=directions[dir];
    p.tx+=dx;p.ty+=dy;p.dir=dir;game.buffer=-1;
    if(dx)p.face=dx;
  }else game.buffer=dir;
}
function turn(a) {
  if(canGo(a,game.buffer)){
    const d=game.buffer;game.buffer=-1;return d;
  }
  return canGo(a,a.dir)?a.dir:-1;
}
// A flood from the target gives the true walking distance through the maze.
function distanceField(x,y) {
  const field=new Int16Array(game.cells.length).fill(-1), queue=[y*19+x];
  field[queue[0]]=0;
  for(let head=0;head<queue.length;head++){
    const i=queue[head];
    for(const n of [i-19,i+1,i+19,i-1]){
      if(field[n]===-1 && !'#~'.includes(game.cells[n])){
        field[n]=field[i]+1;queue.push(n);
      }
    }
  }
  return field;
}
function chase(a) {
  const p=game.player;
  let x=p.tx,y=p.ty;
  if(a.kind==='burr' && p.dir>=0 && !game.power){
    const [dx,dy]=directions[p.dir];
    for(let i=0;i<4+game.level;i++){
      if(!openPath(x+dx,y+dy))break;
      x+=dx;y+=dy;
    }
  }
  const field=distanceField(x,y);
  let choices=[0,1,2,3].filter(d=>canGo(a,d));
  if(choices.length>1 && a.dir!==-1)choices=choices.filter(d=>d!==(a.dir+2)%4);
  const value=d=>{
    const [dx,dy]=directions[d];
    const other=game.enemies.find(b=>b!==a);
    const same=other.tx===a.x+dx && other.ty===a.y+dy && !other.rest;
    return field[(a.y+dy)*19+a.x+dx]*(game.power?-1:1)+(same?3:0);
  };
  return choices.sort((a,b)=>value(a)-value(b))[0];
}
function move(a,amount,choose){
  while(amount>0){
    if(a.x===a.tx && a.y===a.ty){
      a.dir=choose(a);
      if(a.dir===-1)break;
      const [dx,dy]=directions[a.dir];
      a.tx+=dx;a.ty+=dy;if(dx)a.face=dx;
    }
    const distance=Math.abs(a.x-a.tx)+Math.abs(a.y-a.ty);
    if(amount>=distance) {
      a.x=a.tx;a.y=a.ty;amount-=distance;
      if(a===game.player)collect();
      if(game.mode!=='play')break;
    }else {
      const [dx,dy]=directions[a.dir];
      a.x+=amount*dx;a.y+=amount*dy;break;
    }
  }
}
function effect(a,color,text=''){
  game.effects.push({x:a.x,y:a.y,color,text,life:1});
}
function collect(){
  const p=game.player,i=p.y*19+p.x,c=game.items.get(i);
  if(!c)return;
  game.items.delete(i);
  if(c==='*'){
    game.power=levels[game.level].duration;game.score+=50;
    tone(1160,.45);effect(p,'#ffe887','+50');
  }else{
    game.score+=10;game.count++;tone([660,784,880,988][game.count%4]);effect(p,'#a8ffff');
  }
  if(game.count===game.total){
    game.power=0;tone(1320,.7);screen(game.level===levels.length-1?'won':'next');
  }else hud();
}
function step(dt) {
  if(game.mode!=='play')return;
  game.clock+=dt;
  game.effects=game.effects.filter(e=>(e.life-=dt*(e.text?1.2:3.2))>0);
  if(game.stun>0) {game.stun-=dt;return}
  game.power=Math.max(0,game.power-dt);game.safe=Math.max(0,game.safe-dt);
  move(game.player,dt*4.7,turn);
  if(game.mode!=='play')return;
  for(let i=0;i<game.enemies.length;i++){
    const a=game.enemies[i];
    if(a.rest>0){
      a.rest=Math.max(0,a.rest-dt);
      if(Math.hypot(a.x-game.player.x,a.y-game.player.y)<3)a.rest=Math.max(a.rest,.5);
      continue;
    }
    move(a,dt*levels[game.level].speed*(game.power?.65:1),chase);
    if(Math.hypot(a.x-game.player.x,a.y-game.player.y)>.69)continue;
    if(game.power){
      game.score+=150;effect(a,'#ffef8b','+150');tone(1470,.3);
      const enemy=actor(i===0?'B':'F',a.kind);enemy.rest=4;
      game.enemies[i]=enemy;hud();
    }else if(!game.safe){
      game.lives--;tone(155,.45);
      if(!game.lives)screen('lost');
      else {
        spawn();game.safe=2.3;game.stun=.65;
        effect(game.player,'#ff9d83','−1');hud();
      }
      break;
    }
  }
}
$('action').onclick=action;$('reset').onclick=restart;$('pause').onclick=pause;
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','KeyW','KeyD','KeyS','KeyA'].indexOf(e.code);
  if(d>=0) {e.preventDefault();if(!e.repeat)steer(d%4)}
  else if(['Space','Escape','Enter','KeyP'].includes(e.code)){
    if(e.code==='Enter' && document.activeElement.tagName==='BUTTON')return;
    e.preventDefault();if(e.repeat)return;
    if(game.mode==='play'||game.mode==='pause')pause();
    else if(e.code==='Space'||e.code==='Enter')action();
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden && game.mode==='play')pause()});
for(const button of document.querySelectorAll('[data-dir]')){
  button.addEventListener('pointerdown',e=>{
    if(e.isPrimary){steer(+button.dataset.dir);button.setPointerCapture(e.pointerId);button.classList.add('pressed')}
  });
  button.addEventListener('lostpointercapture',()=>button.classList.remove('pressed'));
  button.addEventListener('click',e=>{if(!e.detail)steer(+button.dataset.dir)});
}
let swipe;
$('frame').addEventListener('pointerdown',e=>{
  if(e.isPrimary && !e.target.closest('button')){
    swipe={x:e.clientX,y:e.clientY,id:e.pointerId};$('frame').setPointerCapture(e.pointerId);
  }
});
function slide(e){
  if(swipe?.id!==e.pointerId)return;
  const x=e.clientX-swipe.x,y=e.clientY-swipe.y;
  if(Math.max(Math.abs(x),Math.abs(y))<14)return;
  steer(Math.abs(x)>Math.abs(y)?(x>0?1:3):(y>0?2:0));swipe=null;
}
$('frame').addEventListener('pointermove',slide);
$('frame').addEventListener('pointerup',slide);
$('frame').addEventListener('lostpointercapture',()=>swipe=null);
Art.init();setup(0);screen('start');
let lastTime=performance.now(),lastMode;
function frame(now){
  let dt=Math.min(.1,(now-lastTime)/1000);lastTime=now;
  while(dt>0){const delta=Math.min(dt,1/90);step(delta);dt-=delta}
  if(game.mode==='play'||game.mode!==lastMode){
    meter();Art.render(game,game.clock);lastMode=game.mode;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
