// ---- candy builders
function swirlTex(c){return canvasTex(128,128,(x)=>{x.fillStyle=c;x.fillRect(0,0,128,128);x.strokeStyle='#fff';x.lineWidth=11;x.lineCap='round';x.beginPath();
  for(let a=0;a<19;a+=.15){const r=3+a*3.1;x.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)}x.stroke()})}
const swirls=CC.map(c=>new THREE.MeshPhongMaterial({map:swirlTex(c),shininess:100,specular:0x888888}));
const stripeTex=canvasTex(64,64,(c)=>{c.fillStyle='#fff';c.fillRect(0,0,64,64);c.fillStyle='#ff3f8e';for(let i=-64;i<128;i+=32){c.beginPath();c.moveTo(i,0);c.lineTo(i+16,0);c.lineTo(i+80,64);c.lineTo(i+64,64);c.fill()}});
stripeTex.wrapS=stripeTex.wrapT=THREE.RepeatWrapping;stripeTex.repeat.set(12,1);
const stripe=new THREE.MeshPhongMaterial({map:stripeTex,shininess:90});
const disc=new THREE.CylinderGeometry(1,1,.5,28);
function lollipop(x,z,h,i,sway){
  const par=sway?group(x,0,z):still,ox=sway?0:x,oz=sway?0:z,r=h*.28;
  mesh(G.cyl,M('#fff4fb'),ox,h/2,oz,.3,h,.3,par);
  const d=mesh(disc,swirls[i%6],ox,h+r*.7,oz,r,1,r,par);d.rotation.x=Math.PI/2;
  const rim=mesh(G.thin,M(CC[i%6]),ox,h+r*.7,oz,r,r,r*2.2,par);
  if(sway)anim.push(t=>par.rotation.z=Math.sin(t*1.1+i)*.06);
}
const caneGeo={};
function cane(x,z,h,dir){
  if(!caneGeo[dir]){const pts=[[0,0],[0,.55],[0,.8],[.06,.95],[.18,1],[.3,.95],[.34,.84]].map(p=>new THREE.Vector3(p[0]*dir*6,p[1]*6,0));
    caneGeo[dir]=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),36,.38,10)}
  const k=h/6;staticMesh(caneGeo[dir],stripe,x,0,z,k,k,k);
}
function cotton(x,z,s,c){
  staticMesh(G.cyl,M('#fff4fb'),x,s,z,s*.18,s*2,s*.18);
  [[0,2.6,0,1.3],[-1,2.2,.2,.9],[1,2.3,-.2,1],[0,3.6,.1,.9],[.3,2.4,1,.8],[-.3,2.5,-1,.8]].forEach(([a,b,c2,r])=>staticMesh(G.sphere,M(c,{shininess:5}),x+a*s,b*s,z+c2*s,r*s,r*s,r*s));
}
function gumdrop(x,z,r,c,par=still){
  staticMesh(G.cyl,M(c,{shininess:120}),x,r*.3,z,r,r*.6,r,par);staticMesh(G.dome,M(c,{shininess:120}),x,r*.6,z,r,r*1.05,r,par);
  for(let i=0;i<14;i++){const a=rand(0,6.3),b=rand(.1,1.3);staticMesh(G.low,M('#ffffff'),x+Math.cos(a)*Math.sin(b)*r,r*.6+Math.cos(b)*r*1.05,z+Math.sin(a)*Math.sin(b)*r,r*.045,r*.045,r*.045,par)}
}
function house(x,z,s,i){
  const g=group(x,0,z,still);g.rotation.y=(x>0?-1:1)*rand(.3,.9);g.scale.set(s,s,s);
  staticMesh(G.box,M('#c98a52'),0,1.7,0,4,3.4,3.4,g);
  const roof=staticMesh(G.roof,M(CC[i%6]),0,4.6,0,3.4,2.6,3.2,g);roof.rotation.y=Math.PI/4;
  for(let k=-2;k<=2;k+=.5)staticMesh(G.low,M('#ffffff'),k,3.35,1.85,.28,.28,.2,g);
  staticMesh(G.box,M('#7a4a2e'),0,.9,1.75,1,1.8,.15,g);
  [-1.3,1.3].forEach(wx=>{staticMesh(G.box,M('#fff1a8',{emissive:0x554400}),wx,2,1.75,.8,.8,.12,g);staticMesh(G.torus,M('#ffffff'),wx,2,1.78,.55,.55,.3,g)});
  staticMesh(G.sphere,M('#ff5fb8'),0,6,0,.4,.4,.4,g);
}
function gummy(x,y,z,c,s,phase){
  const g=group(x,y,z),m=M(c,{transparent:true,opacity:.88,shininess:130,specular:0xffffff});
  mesh(G.sphere,m,0,1.1,0,.75,.95,.6,g);mesh(G.sphere,m,0,2.3,0,.62,.6,.55,g);
  [[-.45,2.85,0,.24],[.45,2.85,0,.24],[-.75,1.4,.1,.3],[.75,1.4,.1,.3],[-.4,.25,.15,.36],[.4,.25,.15,.36]].forEach(([a,b,d,r])=>mesh(G.low,m,a,b,d,r,r,r,g));
  [-.2,.2].forEach(a=>mesh(G.low,M('#3a1438'),a,2.4,.52,.08,.08,.08,g));
  g.scale.set(s,s,s);
  anim.push(t=>{g.position.y=y+Math.abs(Math.sin(t*3+phase))*.7;g.rotation.z=Math.sin(t*3+phase)*.18;g.rotation.y=Math.sin(t*1.5+phase)*.7});
  return g;
}
function arch(zMid,xMid,label,color){
  const g=group(xMid,0,zMid,still),w=6.5;
  const c=new THREE.CatmullRomCurve3([[-w,0],[-w,6],[-w*.7,9.5],[0,10.8],[w*.7,9.5],[w,6],[w,0]].map(p=>new THREE.Vector3(p[0],p[1],0)));
  staticMesh(new THREE.TubeGeometry(c,60,.55,10),stripe,0,0,0,1,1,1,g);
  [-w,w].forEach(x=>gumdrop(x,0,1.3,color,g));
  sprite(label,2.6,xMid,12.6,zMid,scene,'#ffffff','#8a3fc4');
  [-4,-2,0,2,4].forEach((x,i)=>{const b=mesh(G.sphere,M(CC[i]),xMid+x,9.6-Math.abs(x)*.2,zMid,.45);anim.push(t=>b.position.y=9.6-Math.abs(x)*.2+Math.sin(t*2+i)*.25)});
}
(function build(){
  // region gateways sit on the path
  const at=(t,l,c)=>arch(WZ(t.y),WX(t.x),l,c);
  at(tiles[3],'SPRINKLE MEADOW','#ff5fb8');at(F1,'CHOCOLATE RIVER','#8a5130');
  at(S2[2],'COTTON CANDY HILLS','#ff9fd0');at(F2,'GUMDROP MOUNTAIN','#a46bff');at(S4[1],'GINGERBREAD VILLAGE','#c98a52');
  // lollipop forest and meadow
  let n=0;
  scatter(46,WZ(1330),118,-30,30,6,(x,z)=>lollipop(x,z,rand(4,11),n++,n%4===0));
  scatter(26,WZ(1330),118,-30,30,4.5,(x,z)=>gumdrop(x,z,rand(.7,1.9),pickOf(CC)));
  scatter(14,WZ(1330),118,-28,28,5,(x,z)=>cane(x,z,rand(4,8),x>0?-1:1));
  scatter(20,25,WZ(1330),-30,30,6,(x,z)=>lollipop(x,z,rand(5,12),n++,n%3===0));
  // cotton candy hills
  scatter(34,WZ(790),WZ(1100),-32,32,6,(x,z)=>cotton(x,z,rand(1,2.3),pickOf(['#ffb3e1','#d9b8ff','#aee3ff','#ffd9f1'])));
  scatter(10,WZ(790),WZ(1100),-30,30,7,(x,z)=>staticMesh(G.dome,M(pickOf(['#ffc4e8','#cdb2ff']),{shininess:5}),x,0,z,rand(4,6),rand(2,4),rand(4,6)));
  // gumdrop mountains
  scatter(34,WZ(540),WZ(790),-30,30,6,(x,z)=>gumdrop(x,z,rand(1.5,3.8),pickOf(CC)));
  [[-31,WZ(660),11],[31,WZ(700),9],[36,WZ(560),13],[-38,WZ(500),10]].forEach(([x,z,r],i)=>{gumdrop(x,z,r,CC[(i*2+1)%6]);
    staticMesh(G.dome,M('#ffffff'),x,r*1.34,z,r*.62,r*.34,r*.62);sprite('🍒',r*.45,x,r*1.95,z)});
  // gingerbread village
  let h=0;scatter(22,WZ(150),WZ(520),-28,28,6.5,(x,z)=>house(x,z,rand(.85,1.25),h++));
  scatter(20,WZ(130),WZ(540),-30,30,4,(x,z)=>gumdrop(x,z,rand(.5,1.1),pickOf(CC)));
  scatter(12,WZ(150),WZ(540),-30,30,5,(x,z)=>cane(x,z,rand(4,7),x>0?-1:1));
  // towering candy walls on both sides so you feel surrounded
  [-1,1].forEach(s=>{for(let z=125,i=0;z>-140;z-=8.5,i++){
    if(Math.abs(z-RIVER)<8)continue;const x=s*rand(35,44);
    if(i%3===0)lollipop(x,z,rand(12,20),i);else if(i%3===1)cotton(x,z,rand(3,4.2),pickOf(['#ffb3e1','#d9b8ff','#aee3ff']));else cane(x,z,rand(13,18),-s);
  }});
  // honey corner: hives, pots and bees beside the marsh
  scatter(5,WZ(1110),WZ(1320),12,30,4.5,(x,z,i)=>{
    [1.7,1.95,1.8,1.4,.9].forEach((r,k)=>staticMesh(G.torus,M(k%2?'#ffc12e':'#f0a41e'),x,.6+k*.95,z,r,r,1.4,still).rotation.x=Math.PI/2);
    staticMesh(G.sphere,M('#5a3210'),x,1.6,z+1.9,.55,.7,.35);
    const bee=sprite('🐝',1.6,x,6,z);anim.push(t=>bee.position.set(x+Math.cos(t*1.7+i)*3,5+Math.sin(t*5+i)*.5,z+Math.sin(t*1.7+i)*3));
  });
  // characters living on special squares
  tiles.forEach(t=>{
    const x=WX(t.x),z=WZ(t.y),side=x>0?-1:1;
    if(t.type==='dance'){gummy(x-3,t.h,z-.5,CC[t.i%6],.85,0);gummy(x+3,t.h,z-.5,CC[(t.i+2)%6],.85,2)}
    if(t.type==='sneeze'){const g=group(x+side*3.4,t.h,z);mesh(G.cyl,M('#ffffff'),0,1.3,0,1.1,2.2,1.1,g);mesh(G.dome,M('#ffffff'),0,2.4,0,1.1,.4,1.1,g);
      sprite('🤧',1.9,0,1.5,1.2,g);anim.push(tm=>{const k=(tm*.6+t.i)%2,a=k<.25?Math.sin(k*4*Math.PI):0;g.scale.set(1+a*.35,1-a*.3,1+a*.35)})}
  });
  // cotton candy clouds and balloons overhead
  for(let i=0;i<34;i++){const g=group(rand(-60,60),rand(19,34),130-i*8),c=M(pickOf(['#ffffff','#ffd3ee','#e3d0ff']),{emissive:0x331133,shininess:2});
    [[0,0,2.4],[-2.4,-.4,1.7],[2.4,-.3,1.9],[.8,1,1.6]].forEach(([a,b,r])=>mesh(G.low,c,a,b,0,r,r*.75,r,g));
    const x0=g.position.x;anim.push(t=>g.position.x=x0+Math.sin(t*.1+i)*6)}
  // the Sugar Castle
  const cx=WX(CASTLE.x),cz=WZ(CASTLE.y)-7;
  const tower=(x,z,h,r,c)=>{staticMesh(G.cyl,M('#ffd9f1'),x,h/2,z,r,h,r);staticMesh(G.thin,M('#ffffff'),x,h,z,r,r,r*3).rotation.x=Math.PI/2;
    staticMesh(G.cone,M(c,{shininess:90}),x,h+r*1.5,z,r*1.35,r*3,r*1.35);staticMesh(G.sphere,M('#ff2e6c',{shininess:150}),x,h+r*3.2,z,r*.4,r*.4,r*.4)};
  staticMesh(G.box,M('#ffc2e6'),cx,4,cz-2,16,8,7);
  for(let k=-7;k<=7;k+=2)gumdrop(cx+k,cz+1.3,0,'#fff'),staticMesh(G.sphere,M(CC[(k+7)%6]),cx+k,8.3,cz+1.3,.7,.7,.7);
  tower(cx-9,cz,11,2.2,'#a46bff');tower(cx+9,cz,11,2.2,'#a46bff');tower(cx-4.5,cz-3,14,1.8,'#ff5fb8');tower(cx+4.5,cz-3,14,1.8,'#ff5fb8');tower(cx,cz-6,19,2.6,'#5db8ff');
  staticMesh(G.box,M('#7a2fb5'),cx,2,cz+1.55,3.6,4,.2);staticMesh(G.dome,M('#7a2fb5'),cx,4,cz+1.55,1.8,1.8,.15);
  sprite('SUGAR CASTLE',3,cx,13.5,cz+4,scene,'#ffffff','#d42f94');
  bake();
  // falling sprinkle snow around the camera
  const n2=260,pos=new Float32Array(n2*3),col=new Float32Array(n2*3),c=new THREE.Color();
  for(let i=0;i<n2;i++){pos.set([rand(-30,30),rand(0,26),rand(-30,30)],i*3);c.set(pickOf(CC.concat('#ffffff')));col.set([c.r,c.g,c.b],i*3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const snow=new THREE.Points(g,new THREE.PointsMaterial({size:.32,vertexColors:true}));scene.add(snow);snow.frustumCulled=false;
  anim.push((t,dt)=>{for(let i=0;i<n2;i++){pos[i*3+1]-=dt*(1+(i%5)*.4);if(pos[i*3+1]<0)pos[i*3+1]=26}g.attributes.position.needsUpdate=true;
    snow.position.set(camera.position.x,0,camera.position.z-18)});
})();
