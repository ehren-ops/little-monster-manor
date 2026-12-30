// ---- collectible candy, player tokens, effects and camera
const ICON={hill:'☁️',slide:'🌈',sneeze:'🤧',dance:'🧸',hiccup:'🫧',story:'📖',mega:'🌟',sour:'🍋',bakery:'🏠',start:'🚩',taffy:'🕸️'};
const TILE_HINT={hill:'+4',slide:'+6',sneeze:'-3',hiccup:'+2',sour:'-2',taffy:'STUCK'};
function candyModel(e,i){
  const g=new THREE.Group(),c=CC[i%6],add=(geo,m,x,y,z,sx,sy,sz)=>mesh(geo,m,x,y,z,sx,sy,sz,g);
  const gloss=col=>M(col,{shininess:140,specular:0xffffff});
  if(e==='🍭'){add(G.cyl,M('#ffffff'),0,-.5,0,.09,1.4,.09);const d=add(disc,swirls[i%6],0,.55,0,.75,.7,.75);d.rotation.x=Math.PI/2}
  else if(e==='🍬'){add(G.sphere,gloss(c),0,0,0,.65,.5,.5);[-1,1].forEach(s=>{const w=add(G.cone,gloss(c),s*.95,0,0,.4,.6,.4);w.rotation.z=s*Math.PI/2})}
  else if(e==='🍡'){add(G.cyl,M('#d9a066'),0,-.2,0,.07,2,.07);['#ff9fd0','#ffffff','#9be8b0'].forEach((k,j)=>add(G.sphere,gloss(k),0,.7-j*.6,0,.34,.34,.34))}
  else if(e==='🧁'){add(G.cyl,M('#5fe0bd'),0,-.4,0,.6,.65,.6);[[0,.65],[.35,.5],[.62,.3]].forEach(([y,r])=>add(G.sphere,gloss('#ff8fd2'),0,y,0,r,r*.6,r));add(G.sphere,gloss('#ff2e6c'),0,.95,0,.2,.2,.2)}
  else if(e==='🍩'){add(G.torus,M('#e0a45c'),0,0,0,.6,.6,.6);add(G.torus,gloss(c),0,0,.1,.6,.6,.5);for(let j=0;j<10;j++)add(G.box,M(CC[j%6]),Math.cos(j*.63)*.6,Math.sin(j*.63)*.6,.36,.18,.06,.06).rotation.z=j}
  else if(e==='🍪'){const d=add(disc,M('#d99a55'),0,0,0,.85,.7,.85);d.rotation.x=Math.PI/2;[[-.3,.3],[.3,.15],[0,-.3],[-.45,-.2],[.35,-.4]].forEach(([x,y])=>add(G.low,M('#4a2614'),x,y,.2,.13,.13,.1))}
  else if(e==='🍫'){add(G.box,M('#6b3a20',{shininess:100}),0,0,0,1.1,1.5,.28);for(let x=-1;x<2;x+=2)for(let y=-1;y<2;y++)add(G.box,M('#82492a'),x*.27,y*.45,.18,.42,.36,.1);add(G.box,gloss(c),0,-.55,0,1.16,.55,.4)}
  else if(e==='🍰'){add(G.cyl,M('#fbe0a8'),0,-.35,0,.85,.45,.85);add(G.cyl,gloss('#ff7ac8'),0,0,0,.87,.25,.87);add(G.cyl,M('#fbe0a8'),0,.3,0,.85,.35,.85);add(G.cyl,gloss('#ffffff'),0,.55,0,.88,.18,.88);add(G.sphere,gloss('#ff2e6c'),0,.85,0,.25,.25,.25)}
  else if(e==='🍦'){add(G.cone,M('#d9a066'),0,-.55,0,.48,1.1,.48).rotation.x=Math.PI;add(G.sphere,gloss('#ff9fd0'),0,.25,0,.6,.55,.6);add(G.sphere,gloss('#aee3ff'),0,.8,0,.45,.45,.45)}
  else{sprite(e,2.2,0,0,0,g)}
  return g;
}
function makeCandy(t){
  const g=group(WX(t.x),t.h+2,WZ(t.y));
  const list=t.pile?[[-.85,-.1],[.85,-.1],[0,.7]]:[[0,0]];
  list.forEach(([x,y],k)=>{const m=candyModel(t.treat.e,t.i+k);m.position.set(x,y,k*.3);m.scale.setScalar(t.pile?.75:1.05);g.add(m)});
  if(t.treat.gold){const halo=mesh(G.thin,M('#ffe45c',{emissive:0x886600}),0,0,0,1.4,1.4,1,g);g.userData.halo=halo}
  g.userData.t=t;t.candy=g;
}
function removeCandy(t){if(t.candy){scene.remove(t.candy);t.candy=null}}
function resetCandy(){tiles.forEach(t=>{t.eaten=false;if(t.treat){removeCandy(t);makeCandy(t)}})}
// floating icons over special squares
tiles.forEach(t=>{
  const x=WX(t.x),z=WZ(t.y);
  if(t.type==='plain'||t.type==='castle'||t.type==='honey'&&false)return;
  const s=sprite(t.type==='honey'?'🍯':ICON[t.type],2.4,x,t.h+2.6,z);
  anim.push(tm=>s.position.y=t.h+2.6+Math.sin(tm*2+t.i)*.3);
  if(TILE_HINT[t.type])sprite(TILE_HINT[t.type],1.3,x,t.h+4.3,z,scene,'#ffffff',['sneeze','sour','taffy'].includes(t.type)?'#e8386d':'#1f9a6e');
});
[F1,F2].forEach(t=>{sprite('🔀',2.4,WX(t.x),t.h+4.8,WZ(t.y))});
// ---- tokens
const OFF=[[-.95,.7],[.95,.7],[-.95,-.8],[.95,-.8]];
function mkToken(p,i){
  const g=group(0,0,0);p.g=g;p.off=OFF[i];p.fresh=true;
  mesh(G.cyl,M(p.color,{shininess:120}),0,.3,0,.95,.55,.95,g);
  mesh(G.thin,M('#ffffff'),0,.6,0,.95,.95,1.5,g).rotation.x=Math.PI/2;
  p.body=sprite(p.emoji,2.3,0,1.85,0,g);
  p.ring=mesh(G.thin,new THREE.MeshBasicMaterial({color:p.color}),0,.2,0,1.6,1.6,1.6,g);p.ring.rotation.x=Math.PI/2;
  p.mark=mesh(G.cone,M(p.color,{emissive:0x333333}),0,4.3,0,.55,1.1,.55,g);p.mark.rotation.x=Math.PI;
  p.ring.visible=p.mark.visible=false;
}
function removeToken(p){if(p.g)scene.remove(p.g)}
function place(p,idx){
  const t=tiles[idx];p.pos=idx;
  const to=new THREE.Vector3(WX(t.x)+p.off[0],t.h+.65,WZ(t.y)+p.off[1]);
  if(p.fresh){p.g.position.copy(to);p.fresh=false;p.tw=null}
  else p.tw={from:p.g.position.clone(),to,k:0};
}
function hop(){}
function markTurn(){players.forEach((p,i)=>{const on=i===turn&&!over;p.mark.visible=p.ring.visible=on;p.g.scale.setScalar(on?1.15:.9)})}
// ---- particles and floating words
const parts=[];
function burst(x,y,items,cls,spread){
  const near=tiles.reduce((a,t)=>Math.hypot(t.x-x,t.y-y)<Math.hypot(a.x-x,a.y-y)?t:a,tiles[0]);
  items.forEach((s,i)=>{
    const a=Math.PI*2*i/items.length+Math.random(),v=spread*.11*(.6+Math.random()*.6);
    const crumb='·•✦⋆'.includes(s);
    const sp=sprite(crumb?'●':s,crumb?.45:1.3,WX(x),near.h+2.4,WZ(y),scene,null,null);
    if(crumb){sp.material.map=textTex('●',null,null);sp.material.color.set(CC[i%6]);sp.material.map=crumbTex}
    parts.push({s:sp,v:new THREE.Vector3(Math.cos(a)*v,4+Math.random()*5,Math.sin(a)*v),life:1.1});
  });
}
const crumbTex=canvasTex(32,32,(c)=>{c.fillStyle='#fff';c.beginPath();c.arc(16,16,14,0,7);c.fill()});
function floatText(x,h,z,text,cls){
  const v=new THREE.Vector3(x,h,z).project(camera),r=canvas.getBoundingClientRect();
  const d=document.createElement('div');d.className='float '+(cls||'');d.textContent=text;
  d.style.left=Math.max(60,Math.min(r.width-60,(v.x+1)/2*r.width))+'px';
  d.style.top=Math.max(50,Math.min(r.height-30,(1-v.y)/2*r.height))+'px';
  document.getElementById('floats').appendChild(d);setTimeout(()=>d.remove(),1400);
}
// ---- camera: rides behind the active player
const cam={target:new THREE.Vector3(0,0,WZ(1850)),dir:new THREE.Vector3(0,0,-1),yaw:0,zoom:1,user:1,map:false,intro:0,drag:null};
function focus(p){if(p&&p.g)cam.who=p}
/* where the path goes from here: a point a few tiles ahead, so bends are seen early */
function ahead(p,n){let i=p.pos,h=0;const pts=[];for(let k=0;k<n;k++){const t=tiles[i];if(!t.next.length)break;const via=route&&route.ids?t.next.find(x=>route.ids.has(x)):undefined;i=via===undefined?t.next[0]:via;pts.push(tiles[i])}return pts}
const rig={pos:new THREE.Vector3(),vel:new THREE.Vector3(),yaw:0,yv:0,k:1,kv:0,who:null,ok:false};
function headingAt(p){
  const t=tiles[p.pos],pts=ahead(p,5);if(!pts.length)return rig.ok?new THREE.Vector3(Math.sin(rig.yaw),0,-Math.cos(rig.yaw)):new THREE.Vector3(0,0,-1);
  const d=new THREE.Vector3();pts.forEach((q,i)=>{const w=[.7,1,1.2,1,.7][i];d.x+=(WX(q.x)-WX(t.x))*w;d.z+=(WZ(q.y)-WZ(t.y))*w});d.normalize();
  return d.multiplyScalar(.86).add(new THREE.Vector3(0,0,-.14)).normalize();
}
/* a spring that arrives without overshoot */
function damp1(v,to,vel,T,dt){const w=2/T,x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x),c=v-to,m=(vel+w*c)*dt;return[to+(c+m)*e,(vel-w*m)*e]}
function ride(dt,snap){
  const p=cam.who;if(!p||!p.g)return;const w=p.tw,b=tiles[p.pos],to=new THREE.Vector3();
  if(w)to.lerpVectors(w.from,w.to,w.k);else to.copy(p.g.position);to.y=w?w.from.y+(w.to.y-w.from.y)*w.k:to.y;
  const d=headingAt(p);let a=Math.atan2(d.x,-d.z);
  if(snap||!rig.ok){rig.pos.copy(to);rig.vel.set(0,0,0);rig.yaw=a;rig.yv=0;rig.ok=true;rig.who=p;return}
  const far=rig.pos.distanceTo(to),T=rig.who!==p||far>16?.55:.2;if(far<6)rig.who=p;
  ['x','y','z'].forEach(n=>{const r=damp1(rig.pos[n],to[n],rig.vel[n],n==='y'?.4:T,dt);rig.pos[n]=r[0];rig.vel[n]=r[1]});
  a=rig.yaw+Math.atan2(Math.sin(a-rig.yaw),Math.cos(a-rig.yaw));const r=damp1(rig.yaw,a,rig.yv,.85,dt);rig.yaw=r[0];rig.yv=clamp1(r[1],1.9);
  if((w||cam.moved!==p)&&!cam.drag)cam.yaw*=Math.exp(-dt*2.6);if(!w)cam.moved=p;
}
const clamp1=(v,m)=>Math.max(-m,Math.min(m,v));
function desired(){
  const p=cam.who,pos=p&&rig.ok?rig.pos.clone():new THREE.Vector3(0,0,WZ(1850));
  const dir=(p&&rig.ok?new THREE.Vector3(Math.sin(rig.yaw),0,-Math.cos(rig.yaw)):new THREE.Vector3(0,0,-1)).applyAxisAngle(new THREE.Vector3(0,1,0),cam.yaw);
  const tall=camera.aspect<1?1.18:1,k=cam.zoom*cam.user*tall;
  if(cam.feature){const f=cam.feature,away=pos.clone().sub(f).setY(0).normalize();
    return{dir,look:f.clone().add(new THREE.Vector3(0,cam.featureY??5,0)),eye:f.clone().addScaledVector(away,(cam.featureDist??(camera.aspect<1?30:21))*cam.user).add(new THREE.Vector3(0,cam.featureUp??13,0))}}
  if(cam.map)return{dir,look:pos.clone(),eye:pos.clone().add(new THREE.Vector3(0,75*cam.user,22))};
  return{dir,look:pos.clone().addScaledVector(dir,(camera.aspect<1?8:10)*k).add(new THREE.Vector3(0,.8,0)),
    eye:pos.clone().addScaledVector(dir,(camera.aspect<1?-13.5:-14)*k).add(new THREE.Vector3(0,(camera.aspect<1?12:10.5)*k,0))};
}
const eye=new THREE.Vector3(),look=new THREE.Vector3();
function snapCam(){ride(0,true);const d=desired();eye.copy(d.eye);look.copy(d.look)}
function flyover(){cam.intro=5}
let tour=0;
function moveCam(dt){
  // title screen: drift through the kingdom behind the menu
  if(!document.getElementById('setup').hidden){
    tour+=dt;const z=WZ(1000)+Math.cos(tour*.07)*85;
    eye.set(Math.sin(tour*.13)*9,13,z+24);look.set(0,5,z-10);
    camera.position.copy(eye);camera.lookAt(look);return;
  }
  ride(dt);const d=desired(),fol=!cam.feature&&!cam.map;cam.ease=fol?Math.min(1,(cam.ease||0)+dt/1.1):0;
  if(cam.intro>0){
    cam.intro-=dt;const f=Math.max(0,cam.intro/5),e=f*f*(3-2*f);
    const far=new THREE.Vector3(0,30,WZ(330)),farLook=new THREE.Vector3(0,6,WZ(120));
    eye.copy(d.eye).lerp(far,e);look.copy(d.look).lerp(farLook,e);eye.y+=Math.sin(Math.PI*e)*14;
  }else{const a=1-Math.exp(-dt*(2.4+cam.ease*cam.ease*20));eye.lerp(d.eye,a);look.lerp(d.look,a)}
  camera.position.copy(eye);camera.lookAt(look);
}
function layout(){
  const r=document.getElementById('stage').getBoundingClientRect();if(!r.width||!r.height)return;
  renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.fov=camera.aspect<1?64:52;camera.updateProjectionMatrix();
}
new ResizeObserver(layout).observe(document.getElementById('stage'));
window.addEventListener('orientationchange',()=>setTimeout(layout,200));
canvas.addEventListener('pointerdown',e=>{cam.drag={x:e.clientX,yaw:cam.yaw};cam.intro=0;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(cam.drag)cam.yaw=cam.drag.yaw+(e.clientX-cam.drag.x)*.008});
['pointerup','pointercancel'].forEach(n=>canvas.addEventListener(n,()=>cam.drag=null));
canvas.addEventListener('wheel',e=>{e.preventDefault();cam.user=Math.max(.6,Math.min(2,cam.user+e.deltaY*.001))},{passive:false});
document.getElementById('find').onclick=()=>{cam.yaw=0;cam.user=1;cam.map=false;cam.intro=0;if(players[turn])focus(players[turn])};
document.getElementById('mapbtn').onclick=()=>{cam.map=!cam.map;cam.intro=0;scene.fog.far=cam.map?320:190;scene.fog.near=cam.map?120:55};
// ---- mini map so you always know who is ahead
const mini=document.getElementById('mini').getContext('2d');
function drawMini(){
  const c=mini.canvas,X=x=>x/W*c.width,Y=y=>y/H*c.height;
  mini.clearRect(0,0,c.width,c.height);mini.lineWidth=5;mini.strokeStyle='#ffffff';mini.lineCap='round';
  tiles.forEach(a=>a.next.forEach(n=>{mini.beginPath();mini.moveTo(X(a.x),Y(a.y));mini.lineTo(X(tiles[n].x),Y(tiles[n].y));mini.stroke()}));
  mini.font='18px sans-serif';mini.textAlign='center';mini.textBaseline='middle';mini.fillText('🏰',X(CASTLE.x),Y(CASTLE.y));
  players.forEach((p,i)=>{if(p.pos===undefined)return;const t=tiles[p.pos];mini.fillStyle=p.color;mini.beginPath();mini.arc(X(t.x)+(i%2?5:-5),Y(t.y),i===turn?9:6,0,7);mini.fill();mini.fillText(p.emoji,X(t.x)+(i%2?5:-5),Y(t.y))});
}
let last=0,miniT=0,seeT=0,slowN=0,fineN=0,pr=Math.min(window.devicePixelRatio||1,1.75),skip=false;
function frame(ms){
  const title=!document.getElementById('setup').hidden;
  if(title&&(skip=!skip)){requestAnimationFrame(frame);return}
  const real=(ms-last*1000)/(title?2:1);
  if(last&&real<400){if(real>30)slowN++;else fineN++;if(slowN+fineN>=45){if(slowN>27&&pr>1){pr=Math.max(1,pr-.25);renderer.setPixelRatio(pr);layout()}slowN=fineN=0}}
  const t=ms/1000,dt=Math.min(.05,t-last||.016);last=t;
  anim.forEach(f=>f(t,dt));
  tiles.forEach(tl=>{const c=tl.candy;if(c&&!c.userData.eating){c.rotation.y=Math.sin(t*1.3+tl.i)*.7;c.position.y=tl.h+2+Math.sin(t*2+tl.i)*.25}});
  players.forEach(p=>{if(!p.g||!p.tw)return;const w=p.tw;w.k=Math.min(1,w.k+dt/(TWEEN/1000));p.g.position.lerpVectors(w.from,w.to,w.k);p.g.position.y+=Math.sin(Math.PI*w.k)*2.2;if(w.k===1)p.tw=null});
  players.forEach(p=>{if(p.mark&&p.mark.visible){p.mark.position.y=4.3+Math.sin(t*5)*.35;p.mark.rotation.y=t*2;p.ring.scale.setScalar(1.6+Math.sin(t*4)*.2)}});
  for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.life-=dt;q.v.y-=14*dt;q.s.position.addScaledVector(q.v,dt);q.s.material.opacity=Math.min(1,q.life*2);
    if(q.life<=0){scene.remove(q.s);q.s.material.dispose();parts.splice(i,1)}}
  moveCam(dt);
  if((seeT-=dt)<0){seeT=.3;const c=camera.position,R=cam.map?400:95;tiles.forEach(tl=>{if(tl.candy)tl.candy.visible=Math.abs(WZ(tl.y)-c.z)<R});camera.far=cam.map?340:200;camera.updateProjectionMatrix()}
  const fp=cam.feature||(cam.who&&cam.who.g&&cam.who.g.position);
  if(fp&&!cam.map&&!(cam.intro>0)&&document.getElementById('setup').hidden){camera.updateMatrixWorld();
    fadeFocus.value.copy(fp).applyMatrix4(camera.matrixWorld.clone().invert());fadeHeight.value=fp.y-.65}
  else fadeFocus.value.set(0,0,0);
  renderer.render(scene,camera);
  if((miniT+=dt)>.2){miniT=0;drawMini()}
  requestAnimationFrame(frame);
}
layout();snapCam();
