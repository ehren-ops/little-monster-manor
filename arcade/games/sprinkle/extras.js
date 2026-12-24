// ---- background music: a gentle, bouncy music-box loop made in the browser
let musicOn=true,voiceOn=true,musicTimer=null,musicBus=null,nextNote=0,stepNo=0;
const NOTE=n=>440*Math.pow(2,(n-69)/12),BEAT=60/96/2;
const CHORDS=[[48,64,67],[43,62,67],[45,60,64],[41,60,65],[48,64,67],[41,60,65],[43,62,65],[48,64,67]];
const TUNE=[76,0,79,76,72,0,74,76, 74,0,71,74,79,0,74,0, 72,0,76,72,69,0,72,76, 77,76,74,0,72,0,69,0,
 76,79,81,0,79,76,72,0, 77,0,81,77,76,0,72,0, 74,76,77,74,79,0,77,74, 72,0,76,0,72,0,0,0];
function tone(freq,at,dur,vol,type){
  const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=freq;
  g.gain.setValueAtTime(0.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.02);g.gain.exponentialRampToValueAtTime(.0001,at+dur);
  o.connect(g);g.connect(musicBus);o.start(at);o.stop(at+dur+.05);
}
function schedule(){
  if(nextNote<ac.currentTime)nextNote=ac.currentTime+.05;
  while(nextNote<ac.currentTime+.4){
    const i=stepNo%64,ch=CHORDS[Math.floor(i/8)],n=TUNE[i];
    if(n){tone(NOTE(n),nextNote,.55,.5,'sine');tone(NOTE(n+12),nextNote,.25,.1,'triangle')}
    if(i%4===0)tone(NOTE(ch[0]),nextNote,.7,.55,'triangle');
    if(i%4===2){tone(NOTE(ch[1]),nextNote,.35,.16,'sine');tone(NOTE(ch[2]),nextNote,.35,.16,'sine')}
    nextNote+=BEAT;stepNo++;
  }
}
function startMusic(){
  if(!musicOn||musicTimer)return;
  try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
    if(!musicBus){musicBus=ac.createGain();musicBus.gain.value=.11;musicBus.connect(ac.destination)}
    musicTimer=setInterval(schedule,100)}catch(e){}
}
function stopMusic(){clearInterval(musicTimer);musicTimer=null}
document.addEventListener('pointerdown',startMusic);
document.addEventListener('visibilitychange',()=>document.hidden?stopMusic():startMusic());
function speak(text){
  if(!voiceOn||!window.speechSynthesis)return;
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(text));u.pitch=1.25;u.rate=1;speechSynthesis.speak(u);
}
document.getElementById('music').onclick=e=>{musicOn=!musicOn;e.currentTarget.classList.toggle('off',!musicOn);musicOn?startMusic():stopMusic()};
document.getElementById('voice').onclick=e=>{voiceOn=!voiceOn;e.currentTarget.classList.toggle('off',!voiceOn);if(!voiceOn&&window.speechSynthesis)speechSynthesis.cancel()};
// ---- route arrows: show where the player is going before they hop
let route=null;
function clearRoute(){if(route){scene.remove(route);route=null}}
function showRoute(from,path,color){
  clearRoute();if(!path.length)return;
  route=new THREE.Group();scene.add(route);
  const m=new THREE.MeshBasicMaterial({color}),w=new THREE.MeshBasicMaterial({color:0xffffff});
  let prev=tiles[from];
  path.forEach((i,k)=>{
    const t=tiles[i],x=WX(t.x),z=WZ(t.y),a=Math.atan2(x-WX(prev.x),z-WZ(prev.y));
    const g=group(x,t.h+1.15,z,route);g.rotation.y=a;
    mesh(G.cone,w,0,-.04,0,1,1.5,.12,g).rotation.x=Math.PI/2;
    mesh(G.cone,m,0,.08,0,.7,1.1,.14,g).rotation.x=Math.PI/2;
    prev=t;
  });
  const end=tiles[path[path.length-1]],x=WX(end.x),z=WZ(end.y);
  mesh(G.thin,w,x,end.h+1,z,2.5,2.5,3,route).rotation.x=Math.PI/2;
  mesh(G.thin,m,x,end.h+1.35,z,2.5,2.5,3,route).rotation.x=Math.PI/2;
  mesh(new THREE.CylinderGeometry(2.3,2.3,9,24,1,true),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false}),x,end.h+5.3,z,1,1,1,route);
  sprite('⭐',2.2,x,end.h+7,z,route);
}
function countHop(n,p){
  const v=p.g.position,t=tiles[p.pos];
  floatText(WX(t.x),t.h+5,WZ(t.y),String(n),'count');speak(n);
}
// ---- MEGA treats: giant landmarks you can feast on
const strawberry=(g,x,y,z,s)=>{
  const k=group(x,y,z,g);k.scale.setScalar(s);
  mesh(G.sphere,M('#ff2e55',{shininess:90}),0,.5,0,1.25,1,1.25,k);mesh(G.cone,M('#ff2e55',{shininess:90}),0,-.6,0,1.19,1.7,1.19,k).rotation.x=Math.PI;
  mesh(G.cone,M('#5a2c14',{shininess:130}),0,-.93,0,.82,1.14,.82,k).rotation.x=Math.PI;
  mesh(G.thin,M('#5a2c14'),0,-.38,0,.84,.84,1.5,k).rotation.x=Math.PI/2;
  for(let i=0;i<14;i++){const a=i*2.4,h=.95-(i%4)*.3,r=1.24-(i%4)*.05;mesh(G.low,M('#ffe27a'),Math.cos(a)*r,h,Math.sin(a)*r,.08,.11,.08,k)}
  for(let i=0;i<6;i++){const l=mesh(G.cone,M('#3fbf6a'),Math.cos(i)*.55,1.5,Math.sin(i)*.55,.28,1,.1,k);l.rotation.set(Math.sin(i)*1.25,0,-Math.cos(i)*1.25)}
  return k;
};
const MEGA={
 strawberry:{name:'GIANT STRAWBERRIES',e:'🍓',build(g){const a=strawberry(g,0,4.6,0,3),b=strawberry(g,-3.8,2,2,1.4),c=strawberry(g,3.8,2.2,1.5,1.6);anim.push(t=>{a.rotation.y=t*.4;b.rotation.z=Math.sin(t*2)*.2;c.rotation.z=-Math.sin(t*2)*.2})}},
 marshmallow:{name:'MARSHMALLOW TOWER',e:'☁️',build(g){[[2.9,1.6],[2.3,4.5],[1.7,6.9]].forEach(([r,y],i)=>{const k=group(0,y,0,g);mesh(G.cyl,M(i===1?'#ffd3ee':'#ffffff'),0,0,0,r,r*1.05,r,k);mesh(G.dome,M(i===1?'#ffd3ee':'#ffffff'),0,r*.52,0,r,r*.25,r,k);
   [-.35,.35].forEach(x=>mesh(G.low,M('#3a1438'),x*r,.15*r,r*.97,.11*r,.14*r,.06,k));mesh(G.thin,M('#e8386d'),0,-.15*r,r*.98,.2*r,.12*r,1,k);
   anim.push(t=>{const s=Math.sin(t*2.4+i*1.6);k.position.y=y+Math.max(0,s)*.5;k.scale.set(1-s*.04,1+s*.07,1-s*.04)})})}},
 fountain:{name:'CHOCOLATE FOUNTAIN',e:'🍫',build(g){const choc=M('#6b3517',{shininess:150,specular:0xcc9977});
   mesh(G.cyl,M('#ff9fd0'),0,.7,0,4.8,1.4,4.8,g);mesh(G.cyl,choc,0,1.45,0,4.4,.2,4.4,g);mesh(G.cyl,M('#ffd84d'),0,4.5,0,.5,7,.5,g);
   [[3,3.4],[2,5.7],[1.1,7.8]].forEach(([r,y])=>{mesh(G.cyl,M('#ffd84d',{shininess:100}),0,y,0,r,.35,r,g);mesh(G.cyl,choc,0,y+.22,0,r*.93,.16,r*.93,g);
     for(let i=0;i<14;i++){const a=i/14*6.283,d=mesh(G.low,choc,Math.cos(a)*r,y,Math.sin(a)*r,.2,.55,.2,g);anim.push(t=>d.position.y=y-((t*1.3+i*.37)%1)**2*2.2)}});
   mesh(G.sphere,choc,0,8.6,0,.7,.9,.7,g);for(let i=0;i<5;i++)strawberry(g,Math.cos(i*1.26)*5.6,1,Math.sin(i*1.26)*5.6,.75)}},
 sundae:{name:'MOUNTAIN SUNDAE',e:'🍨',build(g){mesh(G.cyl,M('#5db8ff',{shininess:150}),0,.3,0,2.2,.5,2.2,g);mesh(G.cyl,M('#5db8ff'),0,1.2,0,.6,1.6,.6,g);mesh(G.dome,M('#5db8ff',{shininess:150,side:THREE.DoubleSide}),0,4.4,0,4,2.6,4,g).rotation.x=Math.PI;
   [['#ff9fd0',-1.9,5,0],['#fff1c4',1.9,5,0],['#9be8b0',0,5,1.7],['#c79bff',0,7,0]].forEach(([c,x,y,z])=>mesh(G.sphere,M(c),x,y,z,2.2,2.1,2.2,g));
   mesh(G.dome,M('#5a2c14',{shininess:140}),0,7.6,0,2.05,1.7,2.05,g);const ch=mesh(G.sphere,M('#ff1f4f',{shininess:160}),0,10,0,.85,.85,.85,g);
   const w=mesh(G.box,M('#e0a45c'),2,8.6,0,.7,4,.25,g);w.rotation.z=-.5;anim.push(t=>ch.position.y=10+Math.abs(Math.sin(t*3))*.8)}},
 cupcake:{name:'QUEEN CUPCAKE',e:'🧁',build(g){mesh(new THREE.CylinderGeometry(1.25,.95,1,14),M('#5fe0bd',{flatShading:true}),0,1.8,0,2.6,3.6,2.6,g);
   [[3.6,4],[2.7,5.3],[1.8,6.5],[1,7.5]].forEach(([r,y],i)=>mesh(G.sphere,M(i%2?'#ffd3ee':'#ff7ac8',{shininess:80}),0,y,0,r,r*.45,r,g));
   for(let i=0;i<30;i++){const a=i*2.4,r=3.3-i*.085;mesh(G.box,M(CC[i%6]),Math.cos(a)*r,4.4+i*.11,Math.sin(a)*r,.55,.18,.18,g).rotation.y=i}
   const ch=mesh(G.sphere,M('#ff1f4f',{shininess:160}),0,8.7,0,.9,.9,.9,g);anim.push(t=>ch.rotation.y=t,t=>ch.position.y=8.7+Math.abs(Math.sin(t*2.5))*.6)}}
};
MEGA_SPOTS.forEach(s=>{
  const t=tiles[s.tile],m=MEGA[s.key],g=group(s.x,0,s.z);m.build(g);
  g.lookAt(WX(t.x),0,WZ(t.y));m.g=g;m.pos=g.position;
  sprite(m.name,1.7,s.x,13,s.z,scene,'#ffffff','#d42f94');
});
// ---- see-through window: anything between the camera and the active player fades
const fadeFocus={value:new THREE.Vector3()},fadeHeight={value:0};
function seeThrough(mat){
  if(mat.userData.fade||!(mat.isMeshPhongMaterial||mat.isMeshLambertMaterial))return;
  mat.userData.fade=true;
  mat.onBeforeCompile=sh=>{
    sh.uniforms.uFocus=fadeFocus;sh.uniforms.uBase=fadeHeight;
    sh.vertexShader='varying vec3 vFadeView;varying float vFadeY;\n'+sh.vertexShader.replace('#include <project_vertex>',
     '#include <project_vertex>\n vFadeView=mvPosition.xyz;\n vec4 fw=vec4(transformed,1.0);\n #ifdef USE_INSTANCING\n fw=instanceMatrix*fw;\n #endif\n vFadeY=(modelMatrix*fw).y;');
    sh.fragmentShader='uniform vec3 uFocus;uniform float uBase;varying vec3 vFadeView;varying float vFadeY;\n'+sh.fragmentShader.replace('void main() {',
     `void main() {
  float depth=-vFadeView.z, focusDepth=-uFocus.z;
  if(focusDepth>0.0 && depth<focusDepth-1.5 && vFadeY>uBase+1.2){
    float d=length(vFadeView.xy/depth-uFocus.xy/focusDepth)*focusDepth;
    float alpha=mix(0.18,1.0,smoothstep(3.5,7.5,d));
    float dither=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))));
    if(dither>alpha) discard;
  }`);
  };
  mat.needsUpdate=true;
}
scene.traverse(o=>{if(o.isMesh)seeThrough(o.material)});
