// Candy world: ground, path and scenery
const canvas=document.getElementById('board');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xffd3ee,55,190);
const camera=new THREE.PerspectiveCamera(55,1,.5,200);
scene.add(new THREE.HemisphereLight(0xffffff,0xd99be8,.82));
const sun=new THREE.DirectionalLight(0xfff0e0,.45);sun.position.set(20,40,25);scene.add(sun);
const S=.13,WX=x=>(x-180)*S,WZ=y=>(y-1000)*S;
const anim=[];
const WR=rng(21),rand=(a,b)=>a+WR()*(b-a),pickOf=a=>a[Math.floor(WR()*a.length)];
const CC=['#ff5fb8','#a46bff','#5fe0bd','#ffd84d','#5db8ff','#ff9a6b'];
const mats={};
function M(c,opt){const k=c+JSON.stringify(opt||{});return mats[k]||(mats[k]=new THREE.MeshPhongMaterial(Object.assign({color:new THREE.Color(c),shininess:60,specular:0x553355},opt||{})))}
const G={sphere:new THREE.SphereGeometry(1,16,12),low:new THREE.SphereGeometry(1,10,8),
 dome:new THREE.SphereGeometry(1,18,10,0,Math.PI*2,0,Math.PI/2),cyl:new THREE.CylinderGeometry(1,1,1,16),
 cone:new THREE.ConeGeometry(1,1,18),box:new THREE.BoxGeometry(1,1,1),torus:new THREE.TorusGeometry(1,.42,10,22),
 thin:new THREE.TorusGeometry(1,.12,8,28),roof:new THREE.ConeGeometry(1,1,4)};
function mesh(g,m,x,y,z,sx=1,sy=sx,sz=sx,parent=scene){
  const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;
}
function group(x,y,z,parent=scene){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
function canvasTex(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;
}
const texCache={};
function textTex(str,color,stroke){
  const k=str+color+stroke;if(texCache[k])return texCache[k];
  const emoji=!color,w=emoji?128:512;
  return texCache[k]=canvasTex(w,128,(c)=>{
    c.textAlign='center';c.textBaseline='middle';
    let size=emoji?96:70;c.font=`700 ${size}px Fredoka, system-ui, sans-serif`;
    while(!emoji&&c.measureText(str).width>490){size-=4;c.font=`700 ${size}px Fredoka, system-ui, sans-serif`}
    if(stroke){c.lineWidth=14;c.lineJoin='round';c.strokeStyle=stroke;c.strokeText(str,w/2,66)}
    c.fillStyle=color||'#000';c.fillText(str,w/2,68);
  });
}
function sprite(str,size,x,y,z,parent=scene,color,stroke){
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:textTex(str,color,stroke),transparent:true,alphaTest:.05}));
  s.position.set(x,y,z);s.scale.set(color?size*4:size,size,1);parent.add(s);return s;
}
// ---- path heights: the bridge arches, the mountain pass climbs
tiles.forEach(t=>t.h=0);
[[B1,3],[B3,8]].forEach(([b,h])=>b.forEach((t,k)=>t.h=Math.sin(Math.PI*(k+1)/(b.length+1))*h));
const P3=t=>new THREE.Vector3(WX(t.x),t.h,WZ(t.y));
const samples=[];
tiles.forEach(a=>a.next.forEach(n=>{const b=tiles[n];for(let k=0;k<=5;k++)samples.push(P3(a).lerp(P3(b),k/5))}));
// find the roomiest spot beside each mega tile
const MEGA_SPOTS=[];
MEGA_TILES.forEach(t=>{
  let best=null;
  for(let a=0;a<6.28;a+=.26)for(let d=8;d<=11;d++){
    const x=WX(t.x)+Math.cos(a)*d,z=WZ(t.y)+Math.sin(a)*d;
    const room=Math.min(...samples.map(p=>Math.hypot(p.x-x,p.z-z)),...MEGA_SPOTS.map(s=>Math.hypot(s.x-x,s.z-z)-4));
    const score=Math.min(room,8)-d*.05-Math.max(0,z-WZ(t.y))*.15;
    if(!best||score>best.score)best={x,z,score,tile:t.i,key:t.mega};
  }
  MEGA_SPOTS.push(best);
});
const clear=(x,z,r)=>samples.every(p=>(p.x-x)**2+(p.z-z)**2>r*r)&&MEGA_SPOTS.every(s=>(s.x-x)**2+(s.z-z)**2>(r+2)**2);
const RIVER=WZ(1216),RW=5.5;
function scatter(n,z0,z1,x0,x1,r,fn){
  let done=0;
  for(let i=0;i<n*30&&done<n;i++){
    const x=rand(x0,x1),z=rand(z0,z1);
    if(clear(x,z,r)&&Math.abs(z-RIVER)>RW+1.5){fn(x,z,done);done++}
  }
}
// static scenery is merged by material for speed
const still=new THREE.Group();
const staticMesh=(g,m,x,y,z,sx,sy,sz,p=still)=>mesh(g,m,x,y,z,sx,sy,sz,p);
function bake(){
  still.updateMatrixWorld(true);
  const buckets=new Map();
  still.traverse(o=>{if(!o.isMesh)return;
    const k=o.material.uuid+'|'+Math.floor(o.matrixWorld.elements[14]/45);
    if(!buckets.has(k))buckets.set(k,{m:o.material,list:[]});buckets.get(k).list.push(o)});
  buckets.forEach(({m,list})=>{
    const P=[],N=[],U=[];
    list.forEach(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);
      for(const v of g.attributes.position.array)P.push(v);for(const v of g.attributes.normal.array)N.push(v);for(const v of g.attributes.uv.array)U.push(v)});
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
    scene.add(new THREE.Mesh(g,m));
  });
}
// ---- sky and ground
scene.background=canvasTex(4,256,(c)=>{const g=c.createLinearGradient(0,0,0,256);
  g.addColorStop(0,'#9d7bff');g.addColorStop(.3,'#c9a6ff');g.addColorStop(.55,'#ffc4ea');g.addColorStop(1,'#ffe9f6');c.fillStyle=g;c.fillRect(0,0,4,256)});
const REGION=[[150,'#ffe6ee'],[86,'#ffe6ee'],[78,'#d9b3ff'],[53,'#d9b3ff'],[47,'#d9a47c'],[17,'#d9a47c'],[10,'#ffc2ea'],[-5,'#ffc2ea'],[-11,'#ffdf9e'],[-28,'#ffdf9e'],[-34,'#bb9cff'],[-57,'#bb9cff'],[-63,'#eebb8e'],[-87,'#eebb8e'],[-93,'#d6f0ff'],[-160,'#d6f0ff']];
(function ground(){
  const g=new THREE.PlaneGeometry(300,320,60,160);g.rotateX(-Math.PI/2);
  const pos=g.attributes.position,col=[],a=new THREE.Color(),b=new THREE.Color();
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i);
    let k=0;while(k<REGION.length-2&&z<REGION[k+1][0])k++;
    const f=Math.max(0,Math.min(1,(REGION[k][0]-z)/(REGION[k][0]-REGION[k+1][0])));
    a.set(REGION[k][1]).lerp(b.set(REGION[k+1][1]),f).lerp(b.set('#ffffff'),.18+.12*Math.sin(x*.23)*Math.sin(z*.19));
    col.push(a.r,a.g,a.b);
    if(Math.abs(x)>42)pos.setY(i,(Math.abs(x)-42)*.12*(1+Math.sin(z*.11+x*.07))-.05);else pos.setY(i,-.05);
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
  scene.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true})));
  // sprinkles all over the ground
  const n=3500,inst=new THREE.InstancedMesh(new THREE.CylinderGeometry(.11,.11,.75,6),new THREE.MeshPhongMaterial(),n),d=new THREE.Object3D();
  for(let i=0;i<n;i++){
    d.position.set(rand(-40,40),.06,rand(-135,135));d.rotation.set(Math.PI/2,0,rand(0,7));d.updateMatrix();
    inst.setMatrixAt(i,d.matrix);inst.setColorAt(i,new THREE.Color(pickOf(CC.concat('#ffffff'))));
  }
  scene.add(inst);
})();
// ---- chocolate river with floating marshmallows
(function river(){
  const tex=canvasTex(256,64,(c)=>{c.fillStyle='#7a4326';c.fillRect(0,0,256,64);c.strokeStyle='#a96a42';c.lineWidth=5;
    for(let y=8;y<64;y+=16){c.beginPath();for(let x=0;x<=256;x+=8)c.lineTo(x,y+Math.sin(x/256*Math.PI*4+y)*5);c.stroke()}});
  tex.wrapS=THREE.RepeatWrapping;tex.repeat.set(14,1);
  const w=mesh(new THREE.PlaneGeometry(300,RW*2),new THREE.MeshPhongMaterial({map:tex,shininess:110,specular:0x886655}),0,.14,RIVER);
  w.rotation.x=-Math.PI/2;anim.push(t=>tex.offset.x=t*.06);
  [-1,1].forEach(s=>{for(let x=-60;x<60;x+=2.4)if(clear(x,RIVER+s*RW,1.6))staticMesh(G.low,M('#8a5130'),x+rand(-.5,.5),0,RIVER+s*RW,rand(1,1.6),rand(.5,.8),rand(.8,1.2))});
  for(let i=0;i<14;i++){const m=mesh(G.cyl,M(pickOf(['#ffffff','#ffd3ee'])),rand(-45,45),.5,RIVER+rand(-3.5,3.5),.8,.9,.8);
    const x0=m.position.x;anim.push(t=>{m.position.x=((x0+t*1.4+60)%120)-60;m.position.y=.45+Math.sin(t*2+i)*.15;m.rotation.z=Math.sin(t+i)*.2})}
})();
// ---- the path: a ribbon of frosting with big candy tiles
tiles.forEach(a=>a.next.forEach(n=>{
  const b=tiles[n],A=P3(a),B=P3(b),mid=A.clone().add(B).multiplyScalar(.5),len=A.distanceTo(B);
  const bridge=a.seg==='bridge'||b.seg==='bridge';
  const r=staticMesh(G.box,M(bridge?'#3a2431':'#fff6fb'),mid.x,mid.y+.18,mid.z,bridge?4.4:2.8,.3,len+.3);r.lookAt(B.x,B.y+.18,B.z);
  if(bridge)[-2.2,2.2].forEach(s=>{const rail=staticMesh(G.box,M('#e8386d'),mid.x,mid.y+1.5,mid.z,.28,.28,len+.3);rail.lookAt(B.x,B.y+1.5,B.z);rail.translateX(s);
    staticMesh(G.cyl,M('#ffffff'),A.x+s,A.y+.8,A.z,.18,1.6,.18)});
  if(mid.y>.8)staticMesh(G.cyl,M(bridge?'#e8386d':'#b98cff'),mid.x,mid.y/2,mid.z,bridge?.4:1.5,mid.y,bridge?.4:1.5);
}));
tiles.forEach(t=>{
  const p=P3(t);
  if(t.type==='castle')return;
  const c=t.type==='honey'?'#ffb81f':COLORS[t.col].c;
  staticMesh(G.cyl,M('#ffffff'),p.x,p.y+.3,p.z,2.45,.45,2.45);
  staticMesh(G.cyl,M(c,{shininess:120,specular:0xaaaaaa}),p.x,p.y+.48,p.z,2.1,.4,2.1);
  if(t.type==='taffy'){
    [[2.3,'#ff4fa8'],[1.55,'#8fe3d0'],[.8,'#ff4fa8']].forEach(([r,k])=>staticMesh(G.torus,M(k,{shininess:150,specular:0xffffff}),p.x,p.y+.62,p.z,r*.85,r*.85,.7).rotation.x=Math.PI/2);
    for(let i=0;i<4;i++){const a=i*1.6+t.i,s=mesh(G.cyl,M('#ff8fd0',{shininess:150}),p.x+Math.cos(a)*1.5,p.y+1,p.z+Math.sin(a)*1.5,.14,.9,.14);anim.push(tm=>{const k=.6+Math.abs(Math.sin(tm*1.8+i))*.7;s.scale.set(.2-k*.07,k,.2-k*.07);s.position.y=p.y+.6+k/2})}
  }
  if(t.type==='honey'){
    for(let i=0;i<5;i++){const a=i*1.3+t.i;staticMesh(G.sphere,M('#ffc12e',{shininess:140,specular:0xffffff}),p.x+Math.cos(a)*2.2,p.y+.35,p.z+Math.sin(a)*2.2,1,.3,1)}
    const drop=mesh(G.sphere,M('#ffb000',{shininess:140}),p.x+1.2,p.y+4,p.z,.25,.4,.25);
    anim.push(tm=>drop.position.y=p.y+4.2-((tm*1.6+t.i)%1)**2*3.5);
  }
});
