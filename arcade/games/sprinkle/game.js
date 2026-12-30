let players=[],turn=0,busy=false,over=false,extraTurn=false;
function drawScore(){
  $('score').innerHTML=players.map((p,i)=>`<span class="pill ${i===turn&&!over?'on':''}" style="--pc:${p.color}">
   <b>${p.emoji} ${p.name}</b> <em>${p.pts}</em>${p.skip?(p.stuck==='taffy'?' 🕸️':' 🍯'):''}
   <span class="meter" title="Sprinkle Meter"><i style="width:${Math.min(100,p.meter*10)}%"></i></span></span>`).join('');
}
async function chooseFork(p,t){
  const f=FORKS[t.i];
  const pick=p.cpu?Math.floor(Math.random()*2):undefined;
  const i=await ask(f.title,f.text,f.opts,pick);
  return t.fork[i];
}
async function stepForward(p,num){
  const t=tiles[p.pos];
  if(!t.next.length)return false;
  let n=t.next[0];
  if(t.next.length>1)n=await chooseFork(p,t);
  await tapStep(p,n,num);
  p.trail.push(p.pos);place(p,n);hop(p);focus(p);sfx('hop',{v:.55,rate:.9+(p.trail.length%8)*.06,fix:1});
  await wait(STEP);return true;
}
// which tiles a move will cover (stops at a fork until the player chooses)
function planColor(from,col,count){
  const path=[];let i=from,found=0;
  while(tiles[i].next.length===1){
    i=tiles[i].next[0];path.push(i);const t=tiles[i];
    if(t.type==='castle'||(t.col===col&&t.type!=='honey'&&++found===count))break;
  }
  return path;
}
function planSteps(from,n){
  const path=[];let i=from;
  while(path.length<n&&tiles[i].next.length===1){i=tiles[i].next[0];path.push(i)}
  return path;
}
async function preview(p,path,color,words){
  if(!path.length)return;
  showRoute(p.pos,path,color);
  const atFork=tiles[path[path.length-1]].next.length>1;
  const msg=atFork?`Follow the arrows to the crossroads!`:`${words} Count ${path.length} hop${path.length>1?'s':''}!`;
  say(msg);speak(msg);await wait(1500);
}
async function walkForward(p,n){
  await preview(p,planSteps(p.pos,n),'#2fd39a','Go forward.');
  for(let k=0;k<n;k++){
    const forked=tiles[p.pos].next.length>1;
    if(!await stepForward(p,k+1))break;countHop(k+1,p);
    if(forked)showRoute(p.pos,planSteps(p.pos,n-k-1),'#2fd39a');
  }
  clearRoute();
}
async function walkBack(p,n){
  const back=p.trail.slice(-n).reverse();
  if(back.length){showRoute(p.pos,back,'#e8386d');const msg=`Go back. Count ${back.length} hop${back.length>1?'s':''}!`;say(msg);speak(msg);await wait(1500)}
  for(let k=0;k<n&&p.trail.length;k++){await tapStep(p,p.trail[p.trail.length-1],k+1);place(p,p.trail.pop());focus(p);sfx('hop',{v:.5,rate:Math.max(.55,1-k*.06),fix:1});countHop(k+1,p);await wait(STEP)}
  clearRoute();focus(p);
}
async function moveToColor(p,col,count){
  const c=COLORS[col];let found=0,n=0;
  await preview(p,planColor(p.pos,col,count),c.c,`Go to ${count>1?'the second ':''}${c.n}.`);
  while(true){
    const forked=tiles[p.pos].next.length>1;
    if(!await stepForward(p,n+1))break;
    countHop(++n,p);
    const t=tiles[p.pos];
    if(t.type==='castle')break;
    if(t.col===col&&t.type!=='honey'&&++found===count)break;
    if(forked){showRoute(p.pos,planColor(p.pos,col,count-found),c.c);await wait(600)}
  }
  clearRoute();
}
// ---- mega treats
const nextMega=p=>{
  const seen=new Set([p.pos]),queue=[[p.pos,[]]];
  while(queue.length){
    const [i,path]=queue.shift();
    if(path.length&&tiles[i].type==='mega')return{tile:tiles[i],path};
    tiles[i].next.forEach(n=>{if(!seen.has(n)){seen.add(n);queue.push([n,[...path,n]])}});
  }
  return null;
};
async function megaTrip(p){
  const m=nextMega(p);if(!m)return;
  const info=MEGA[m.tile.mega];
  await preview(p,m.path,'#ffb300',`Off to the ${info.name.toLowerCase()}.`);
  let n=0;
  for(const i of m.path){await tapStep(p,i,n+1);p.trail.push(p.pos);place(p,i);focus(p);sfx('hop',{v:.55,rate:1+Math.min(12,n)*.05,fix:1});countHop(++n,p);await wait(STEP)}
  clearRoute();
}
async function megaFeast(p,t){
  const info=MEGA[t.mega];cam.feature=info.pos;
  burst(t.x,t.y,['✨','🌟','💖','✨'],'sparkle',50);
  say(`${p.name} found the ${info.name.toLowerCase()}!`);speak(`Wow! The ${info.name.toLowerCase()}!`);
  await wait(2200);
  const n=2+Math.floor(Math.random()*6);
  const nums=[n,n+1,n>2?n-1:n+2].sort((a,b)=>a-b);
  let tries=0;
  while(true){
    speak('Count the treats. How many do you see?');
    const i=await ask('Count the treats!',`<span class="count">${Array(n).fill(`<i>${info.e}</i>`).join('')}</span>`,nums.map(String),p.cpu?nums.indexOf(n):undefined);
    if(nums[i]===n)break;
    tries++;say(`Good try! Let's count together.`);
    for(let k=1;k<=n;k++){floatText(info.pos.x,6,info.pos.z,String(k),'count');speak(k);await wait(700)}
    if(tries>=2)break;
  }
  say(`Yes! ${n}! Feast time!`);speak(`${n}! Great counting! Yum yum.`);
  for(let k=0;k<n;k++){
    info.g.scale.setScalar(k%2?1.06:.92);sfx('munch',{v:.7});
    burst(t.x,t.y,[info.e,info.e,'✦','•'],'crumb',50);floatText(info.pos.x+(k%2?3:-3),8,info.pos.z,'NOM!','nom');await wait(380);
  }
  info.g.scale.setScalar(1);rain();p.candies+=n;addPts(p,n);
  floatText(info.pos.x,11,info.pos.z,`+${n}`,'pts');
  await wait(1200);cam.feature=null;
}
function rain(){
  const r=$('rain');r.innerHTML='';
  const cs=['#ff5fb8','#a46bff','#5fe0bd','#ffd84d','#5db8ff','#ff9a6b'];
  for(let i=0;i<70;i++){
    const s=document.createElement('i');
    s.style.cssText=`left:${Math.random()*100}%;background:${cs[i%6]};animation-delay:${Math.random()*.8}s;transform:rotate(${Math.random()*180}deg)`;
    r.appendChild(s);
  }
  r.hidden=false;setTimeout(()=>r.hidden=true,2400);
}
function addPts(p,n){p.pts=Math.max(0,p.pts+n);drawScore()}
async function chomp(p,t,emoji,pts){
  const node=t.candy,x=WX(t.x),z=WZ(t.y),h=t.h;
  cam.zoom=.55;if(node)node.userData.eating=true;
  const mouth=sprite('😋',3,x,h+5,z);
  await wait(350);
  const sizes=[.78,.56,.36,0];
  for(let b=0;b<4;b++){
    mouth.position.y=h+3.6;if(node){node.scale.set(sizes[b]*1.2,sizes[b]*.8,sizes[b]*1.2);node.position.x=x+(b%2?.3:-.3)}
    p.g.scale.set(1.3,.95,1.3);sfx('munch',{v:.8});burst(t.x,t.y,['·','•','✦','⋆','·','•'],'crumb',30);
    floatText(x+(b%2?2:-2),h+3,z,b%2?'CRUNCH!':'NOM!','nom');
    await wait(230);mouth.position.y=h+4.6;p.g.scale.setScalar(1.15);if(node)node.scale.setScalar(sizes[b]);await wait(240);
  }
  removeCandy(t);scene.remove(mouth);
  burst(t.x,t.y,['✨','💖','⭐','🌟','💜','✨'],'sparkle',46);sfx('good',{v:.7});sfx('chime',{v:.5,wait:.2});
  let combo=0;
  if(p.last===emoji)p.streak++;else p.streak=1;
  p.last=emoji;combo=p.streak-1;
  const total=pts+combo;p.candies++;addPts(p,total);
  floatText(x,h+3.5,z,`+${total}${combo?' combo x'+p.streak:''}`,'pts');
  setTimeout(()=>cam.zoom=1,500);
  p.meter+=pts;drawScore();
  if(p.meter>=10){
    p.meter-=10;await wait(500);
    pop('🌈','SPRINKLE BURST!','+5 points and 2 steps forward','#a46bff');rain();addPts(p,5);sfx('sprinkle',{v:.8});sfx('magic',{v:.6});
    await wait(POP);await walkForward(p,2);
  }
}
async function eatTile(p,t){
  t.eaten=true;
  say(`${p.name} found ${t.pile?'a pile of ':'a '}${t.treat.e}! Nom nom nom...`);
  await chomp(p,t,t.treat.e,t.treat.p*(t.pile?2:1));
}
const FX={
  hill:'Wheee! Cotton candy hill! Up and over!',slide:'Rainbow slide! Whoosh!',
  sneeze:'ACHOO! A marshmallow sneezes you backward!',hiccup:'Hic! Your hiccup bounces you ahead!',
  sour:'Sour lemon! Pucker up and drop 2 points.',honey:'Sticky honey! Glooop. You miss your next turn.',
  dance:'Gummy bear dance party! Go again!',bakery:'The gingerbread baker gives you a fresh cookie!'};
async function land(p,depth=0){
  await arrive(p);
  const t=tiles[p.pos];
  if(t.type!=='plain'&&t.type!=='start'&&FX[t.type])say(FX[t.type]);
  const mv={hill:[4,1],slide:[6,1],hiccup:[2,1],sneeze:[-3,1]}[t.type];
  if(mv){
    if(depth>0)return;
    pop(ICON[t.type],t.type==='sneeze'?'ACHOO!':t.type==='hill'?'Cotton Candy Hill':t.type==='slide'?'Rainbow Slide':'Hiccup Hop',(mv[0]>0?'+':'')+mv[0]+' spaces',COLORS[t.col].c);
    await wait(POP);
    if(mv[0]>0)await walkForward(p,mv[0]);else await walkBack(p,-mv[0]);
    return land(p,depth+1);
  }
  if(t.type==='taffy'){p.skip=1;p.stuck='taffy';pop('🕸️','Sticky Taffy!','Miss your next turn','#e8386d');say('Stretch! Snap! Stuck in the taffy.');speak('You are stuck in the taffy!');
    sfx('honey',{v:.9});sfx('back',{v:.6,wait:.3});burst(t.x,t.y,['🕸️','💗','🕸️'],'sparkle',30);await wait(1800);drawScore()}
  else if(t.type==='honey'){p.skip=1;p.stuck='honey';sfx('honey',{v:.9});sfx('back',{v:.6,wait:.3});burst(t.x,t.y,['🍯','💧','🍯'],'sparkle',30);await wait(900);drawScore()}
  else if(t.type==='dance'){extraTurn=true;burst(t.x,t.y,['🎵','🎶','💃','🎵'],'sparkle',40);sfx('good',{v:.8});await wait(1000)}
  else if(t.type==='sour'){addPts(p,-2);burst(t.x,t.y,['🍋','💦','😖'],'sparkle',36);sfx('sour',{v:.8});await wait(900)}
  else if(t.type==='bakery'&&!t.eaten){
    t.eaten=true;t.treat_tmp=true;t.candy=group(WX(t.x),t.h+2,WZ(t.y));t.candy.add(candyModel('🍪',t.i));
    await chomp(p,t,'🍪',3);
  }
  else if(t.type==='mega')await megaFeast(p,t);
  else if(t.type==='story'&&depth===0)await storyCard(p);
  else if(t.treat&&!t.eaten)await eatTile(p,t);
}

