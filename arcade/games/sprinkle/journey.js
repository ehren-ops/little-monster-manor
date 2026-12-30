// ---- save and resume, land arrivals, and tap-to-count
const SAVE='sprinkle-save-v1';
let seenLands=new Set(['PEPPERMINT FOREST']),tapOn=false,tapState=null;
try{tapOn=localStorage.getItem('sprinkle-tap')==='1'}catch(e){}
function setTap(v){tapOn=v;try{localStorage.setItem('sprinkle-tap',v?'1':'0')}catch(e){}}
function saveGame(){
  try{localStorage.setItem(SAVE,JSON.stringify({n:tiles.length,turn,again:extraTurn,seen:[...seenLands],eaten:tiles.filter(t=>t.eaten).map(t=>t.i),
    players:players.map(({name,emoji,cpu,color,pos,trail,pts,candies,meter,skip,stuck,last,streak,cool})=>({name,emoji,cpu,color,pos,trail,pts,candies,meter,skip,stuck,last,streak,cool}))}))}catch(e){}
}
function clearSave(){try{localStorage.removeItem(SAVE)}catch(e){}}
function loadSave(){
  try{const s=JSON.parse(localStorage.getItem(SAVE));
    return s&&s.n===tiles.length&&Array.isArray(s.players)&&s.players.length&&s.players[s.turn]&&s.players.every(p=>tiles[p.pos]&&Array.isArray(p.trail))?s:null}catch(e){return null}
}
// a banner and the land's name, the first time anyone gets there
const LAND_ICON=['🍬','🍭','🍫','☁️','🏖️','⛰️','🏠','🍦'];
async function arrive(p){
  const z=WZ(tiles[p.pos].y),i=LANDS.findIndex(l=>z>=l.z[0]&&z<l.z[1]),L=LANDS[i];
  if(!L||seenLands.has(L.name))return;seenLands.add(L.name);
  const name=L.name.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
  pop(LAND_ICON[i],name,`${p.name} got there first!`,L.color);say(`Welcome to ${name}!`);speak(`${name}!`);sfx('magic',{v:.7});
  burst(tiles[p.pos].x,tiles[p.pos].y,[LAND_ICON[i],'✨',LAND_ICON[i],'⭐'],'sparkle',44);
  await wait(2200);
}
// little ones tap each square as they count it
function tapStep(p,idx,n){
  if(!tapOn||p.cpu)return Promise.resolve();
  return new Promise(res=>{
    const t=tiles[idx],b=document.createElement('button'),v=new THREE.Vector3(),stage=$('stage');
    b.id='tap';b.style.setProperty('--pc',p.color);b.innerHTML=`<span>👆</span><b>${n}</b>`;b.setAttribute('aria-label','Tap to hop, number '+n);
    const done=()=>{if(!tapState||tapState.b!==b)return;tapState=null;b.remove();res()};
    const move=()=>{v.set(WX(t.x),t.h+4,WZ(t.y)).project(camera);const W=stage.clientWidth,H=stage.clientHeight;
      b.style.left=Math.max(120,Math.min(W-120,(v.x+1)/2*W))+'px';b.style.top=Math.max(70,Math.min(H-70,(1-v.y)/2*H))+'px'};
    b.onclick=done;tapState={b,move,done};stage.appendChild(b);move();
    say(`Tap and count: ${n}`);
  });
}
function cancelTap(){if(tapState)tapState.done()}
anim.push(()=>tapState&&tapState.move());
