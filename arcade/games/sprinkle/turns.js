const SETBACKS=[
 {e:'🥤',t:'Sticky Spill!',s:'Slide back 3 spaces',c:'#e8386d',fn:async p=>{await walkBack(p,3)}},
 {e:'🏔️',t:'Gumdrop Slide!',s:'Whoosh back 5 spaces',c:'#e8386d',fn:async p=>{await walkBack(p,5)}},
 {e:'🍋',t:'Sour Surprise!',s:'Lose 2 points',c:'#e8c52d',fn:async p=>{addPts(p,-2);burst(tiles[p.pos].x,tiles[p.pos].y,['🍋','😖','💦'],'sparkle',36)}},
 {e:'🧌',t:'Grumpy Gnome!',s:'He grabs 3 points',c:'#7a4a2e',fn:async p=>{addPts(p,-3);burst(tiles[p.pos].x,tiles[p.pos].y,['🧌','💨','🍬'],'sparkle',40)}},
 {e:'🍯',t:'Honey Hiccup!',s:'Stuck, miss a turn',c:'#e9961f',fn:async p=>{p.skip=1}}];
const BONUS=[
 {e:'🫧',t:'Hiccup Hop!',s:'Bounce ahead 2 spaces',c:'#2fb985',fn:async p=>{await walkForward(p,2)}},
 {e:'🎊',t:'Sprinkle Shower!',s:'+2 points',c:'#a46bff',fn:async p=>{addPts(p,2);p.meter+=2;rain();drawScore()}},
 {e:'🦄',t:'Unicorn Lift!',s:'Fly ahead 3 spaces',c:'#ff5fb8',fn:async p=>{await walkForward(p,3)}}];
const STORIES=[
 {e:'🦄',t:'The Lost Baby Unicorn',x:'A tiny unicorn is crying by the road. She lost her mama!',
  o:['Walk her home (miss a turn, +6 points)','Point the way (+1 point)'],
  r:[{pts:6,skip:1,m:'Mama unicorn hugs you. Sparkles everywhere!'},{pts:1,m:'The baby unicorn trots off happily.'}]},
 {e:'🍪',t:'The Baker Lost His Sprinkles',x:'The gingerbread baker cannot find his sprinkle jar.',
  o:['Help look (miss a turn, +5 points)','Wave hello (+1 point)'],
  r:[{pts:5,skip:1,m:'Found it under a cupcake! He pays you in cookies.'},{pts:1,m:'He waves back with a frosting spoon.'}]},
 {e:'🧌',t:'The Troll at the Gumdrop Bridge',x:'A troll wants a toll to let you hop ahead.',
  o:['Pay 2 points, leap ahead 5','Tell him a joke (risky!)'],
  r:[{pts:-2,steps:5,m:'You pay the toll and leap across!'},'joke']}];
function drawCard(p){
  const prog=p.trail.length;
  const sb=prog<14?0:Math.min(.12,.05+(prog-14)*.002);
  if(Math.random()<sb&&(p.cool|0)<=0){
    p.cool=4;
    const ok=SETBACKS.filter(s=>p.pts>=3||!['Sour Surprise!','Grumpy Gnome!'].includes(s.t));
    return{k:'set',d:ok[Math.floor(Math.random()*ok.length)]};
  }
  p.cool=(p.cool|0)-1;
  const r=Math.random();
  if(r<.1)return{k:'bonus',d:BONUS[Math.floor(Math.random()*BONUS.length)]};
  if(r<.18)return{k:'story'};
  if(r<.3&&nextMega(p))return{k:'mega',d:MEGA[nextMega(p).tile.mega]};
  return{k:'color',col:Math.floor(Math.random()*6),dbl:r<.42};
}
async function storyCard(p){
  const s=STORIES[Math.floor(Math.random()*STORIES.length)];
  pop(s.e,'Story Card',s.t,'#a46bff');await wait(POP);
  if(s.e==='🧌')await summonTroll(p);
  const i=await ask(s.e+' '+s.t,s.x,s.o,p.cpu?Math.floor(Math.random()*2):undefined);
  let r=s.r[i];
  if(r==='joke'){
    if(Math.random()<.5){r={pts:3,steps:3,m:'The troll laughs so hard he lets you through!'}}
    else r={pts:-2,steps:-2,m:'The troll groans. Thud! You get tossed back.'};
  }
  say(r.m);
  if(troll){troll.mood=r.pts===-2&&r.steps<0?'mad':'laugh';speak(r.m);await wait(1800);dismissTroll();await wait(500)}
  if(r.pts)addPts(p,r.pts);if(r.skip)p.skip=1;
  if(r.pts>0)burst(tiles[p.pos].x,tiles[p.pos].y,['✨','💖','⭐'],'sparkle',40);
  await wait(1300);
  if(r.steps>0)await walkForward(p,r.steps);else if(r.steps<0)await walkBack(p,-r.steps);
}
function showFace(c){
  const f=$('cardface');f.classList.remove('flip');void f.offsetWidth;f.classList.add('flip');
  if(c.k==='color')f.innerHTML=`<i style="background:${COLORS[c.col].c}">${c.dbl?'2x':''}</i>`;
  else f.innerHTML=`<i style="background:#fff">${c.k==='story'?'📖':c.d.e}</i>`;
  f.classList.toggle('mega',c.k==='mega');
}
async function play(){
  try{await playInner()}catch(e){console.error(e);cancelTap();dismissTroll(true);clearRoute();cam.feature=null;$('modal').hidden=true;extraTurn=false;busy=false;if(!over)endTurn()}
}
async function playInner(){
  if(busy||over)return;
  busy=true;cam.intro=0;$('deck').disabled=true;$('deck').querySelector('.lbl').textContent='Drawing...';
  const p=players[turn];extraTurn=false;focus(p);
  if(p.skip>0){
    const goo=p.stuck==='taffy'?'taffy':'honey';p.skip--;p.stuck=null;pop(goo==='taffy'?'🕸️':'🍯','Stuck!',`${p.name} is stuck in the ${goo}`,goo==='taffy'?'#e8386d':'#e9961f');say(`${p.name} is stuck in the ${goo}. Squish squish.`);
    await wait(1600);return endTurn();
  }
  const c=drawCard(p);showFace(c);sfx('card',{v:.9});sfx('pop',{v:.35,wait:.2});
  if(c.k==='color'){
    pop('🃏',`${p.name} drew ${c.dbl?'double ':''}${COLORS[c.col].n}!`,c.dbl?'Go to the second one':'Hop to the next one',COLORS[c.col].c);
    say(`${p.name} drew ${c.dbl?'double ':''}${COLORS[c.col].n}!`);await wait(POP);
    await moveToColor(p,c.col,c.dbl?2:1);
    if(!atEnd())await land(p);
  }else if(c.k==='mega'){
    pop(c.d.e,'MEGA TREAT CARD!',c.d.name,'#ffb300');say(`${p.name} drew a mega treat card!`);speak('Mega treat card!');sfx('mega',{v:.9});sfx('magic',{v:.7,wait:.4});
    await wait(POP);await megaTrip(p);
    if(!atEnd())await land(p,1);
  }else if(c.k==='story'){
    sfx('flip',{v:.8});pop('📖','Story Card!','Something is happening on the road...','#a46bff');await wait(POP);await storyCard(p);
    if(!atEnd())await land(p,1);
  }else{
    pop(c.d.e,c.d.t,c.d.s,c.d.c);say(`${p.name}: ${c.d.t} ${c.d.s}.`);sfx(c.k==='set'?'back':'good',{v:.75});
    await wait(POP);await c.d.fn(p);
    if(!atEnd())await land(p,1);
  }
  if(atEnd())return finish(p);
  await wait(1400);
  endTurn();
}
const atEnd=()=>players[turn].pos===CASTLE.i;
let readyAt=0;
function announce(p,again){
  const i=players.indexOf(p),d=$('deck');
  markTurn();
  $('stage').style.setProperty('--pc',p.color);
  const b=$('banner');b.style.setProperty('--pc',p.color);
  b.innerHTML=`<span>${p.emoji}</span> ${p.name}${again?', go again!':"'s turn!"}`;
  b.classList.remove('show');void b.offsetWidth;b.classList.add('show');
  d.style.setProperty('--pc',p.color);
  d.querySelector('.lbl').textContent=p.cpu?'Computer is playing':`${p.name}: tap to draw`;
  d.disabled=p.cpu;readyAt=Date.now()+700;
  say(p.cpu?`${p.name} is thinking...`:`${p.name}, tap Draw card!`);
  sfx('turn',{v:.5});
}
function endTurn(){
  if(!extraTurn)turn=(turn+1)%players.length;
  drawScore();busy=false;saveGame();
  const p=players[turn];focus(p);announce(p,extraTurn);
  if(p.cpu)setTimeout(play,3000);
}
function finish(p){
  over=true;clearSave();addPts(p,10);rain();
  const f=CASTLE;burst(f.x,f.y,['🎉','✨','💖','🌈','⭐','🍭','🎊','💜'],'sparkle',80);
  sfx('win',{v:1});sfx('clap',{v:.8,wait:.8});SND.duck(4,.35);
  const sorted=[...players].sort((a,b)=>b.pts-a.pts);
  const m=$('modal');
  m.innerHTML=`<div class="box"><h2>${sorted[0].emoji} ${sorted[0].name} wins!</h2><p>${p.name} reached the Sugar Castle first (+10 bonus).</p>
   <ol class="rank">${sorted.map(s=>`<li>${s.emoji} ${s.name}: <b>${s.pts}</b> points, ${s.candies} candies</li>`).join('')}</ol>
   <div class="opts"><button id="again">Play again</button></div></div>`;
  m.hidden=false;$('again').onclick=()=>{m.hidden=true;newGame()};
}
function newGame(){
  dismissTroll(true);players.forEach(removeToken);cam.who=null;cam.feature=null;cam.zoom=1;cam.yaw=0;clearRoute();cancelTap();
  showSetup(cfg=>{
    players=cfg.map((c,i)=>({...c,pos:0,trail:[],pts:0,candies:0,meter:0,skip:0,last:null,streak:0}));
    players.forEach(mkToken);players.forEach(p=>place(p,0));
    resetCandy();turn=0;over=false;busy=false;extraTurn=false;seenLands=new Set(['PEPPERMINT FOREST']);saveGame();
    $('cardface').textContent='?';drawScore();focus(players[0]);snapCam();flyover();
    const p=players[0];announce(p,false);
    if(p.cpu)setTimeout(play,5200);
  });
}
function resumeGame(s){
  players=s.players.map(p=>({...p,trail:[...p.trail]}));players.forEach(mkToken);players.forEach(p=>place(p,p.pos));
  resetCandy();s.eaten.forEach(i=>{const t=tiles[i];if(t){t.eaten=true;removeCandy(t)}});
  seenLands=new Set(s.seen);turn=s.turn;over=false;busy=false;extraTurn=false;
  $('cardface').textContent='?';drawScore();focus(players[turn]);snapCam();
  const p=players[turn];announce(p,s.again);
  if(p.cpu)setTimeout(play,3000);
}
$('deck').addEventListener('click',()=>{if(!players[turn].cpu&&Date.now()>readyAt)play()});
resetCandy();requestAnimationFrame(frame);newGame();
