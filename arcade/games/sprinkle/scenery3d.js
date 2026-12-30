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
function arch(zMid,xMid,label,color,turn){
  const g=group(xMid,0,zMid,still),w=6.5,cs=Math.cos(turn),sn=Math.sin(turn);g.rotation.y=turn;
  const c=new THREE.CatmullRomCurve3([[-w,0],[-w,6],[-w*.7,9.5],[0,10.8],[w*.7,9.5],[w,6],[w,0]].map(p=>new THREE.Vector3(p[0],p[1],0)));
  staticMesh(new THREE.TubeGeometry(c,60,.55,10),stripe,0,0,0,1,1,1,g);
  [-w,w].forEach(x=>gumdrop(x,0,1.3,color,g));
  sprite(label,2.6,xMid,12.6,zMid,scene,'#ffffff','#8a3fc4');
  [-4,-2,0,2,4].forEach((x,i)=>{const b=mesh(G.sphere,M(CC[i]),xMid+x*cs,9.6-Math.abs(x)*.2,zMid-x*sn,.45);anim.push(t=>b.position.y=9.6-Math.abs(x)*.2+Math.sin(t*2+i)*.25)});
}
// ---- chocolate waterfalls: cake cliffs with chocolate pouring off the front
const fallTex=canvasTex(128,256,(c)=>{c.fillStyle='#6b3517';c.fillRect(0,0,128,256);c.lineCap='round';
  for(let i=0;i<46;i++){c.strokeStyle=['#8a4a24','#a8663a','#4f250f','#c48a5c'][i%4];c.lineWidth=3+(i%3)*3;
    const x=(i*37)%128,y=(i*71)%256,l=30+(i*13)%60;[0,-256].forEach(o=>{c.beginPath();c.moveTo(x,y+o);c.lineTo(x,y+o+l);c.stroke()})}});
fallTex.wrapS=fallTex.wrapT=THREE.RepeatWrapping;
const fallMat=new THREE.MeshPhongMaterial({map:fallTex,shininess:130,specular:0x997766});
anim.push(t=>fallTex.offset.y=t*.55);
function waterfall(x,z,w,h){
  const cake=M('#9a5a34'),dark=M('#7a4326'),ice=M('#ffc4e8',{shininess:90});
  staticMesh(G.box,dark,x,h*.2,z-1.6,w+4,h*.4,4.4);staticMesh(G.box,cake,x,h*.6,z-2,w+2,h*.4,3.6);staticMesh(G.box,dark,x,h*.9,z-2.4,w,h*.2,3);
  for(let k=-w/2;k<=w/2;k+=1.5){staticMesh(G.sphere,ice,x+k,h,z-.9,1,.7,1);staticMesh(G.low,ice,x+k,h-.7-rand(0,.7),z-.6,.35,.75,.35)}
  mesh(G.box,fallMat,x,h*.5,z+.7,w*.72,h,.5);
  const lip=mesh(G.cyl,M('#8a4a24',{shininess:150,specular:0xcc9977}),x,h,z+.5,.9,w*.74,.9);lip.rotation.z=Math.PI/2;
  [-1,1].forEach(a=>mesh(G.cyl,M('#c48a5c',{shininess:150}),x+a*w*.36,h*.5,z+.8,.35,h,.35));
  staticMesh(G.cyl,M('#6b3517',{shininess:150,specular:0xcc9977}),x,.22,z+2,w*.5,.3,3);
  for(let i=0;i<9;i++){const f=mesh(G.low,M('#f3d9c4'),x+(i-4)*w*.075,.6,z+1.3+(i%3)*.5,.6,.45,.6);anim.push(t=>f.scale.setScalar(.45+Math.abs(Math.sin(t*4+i*1.3))*.4))}
}
// ---- salt water taffy
const TAFFY=['#ff8fd0','#8fe3d0','#ffe27a','#b99cff','#ff9a6b'];
function wrapped(x,y,z,s,c){
  const g=group(x,y,z,still);g.rotation.y=rand(0,3.1);g.rotation.z=rand(-.3,.3);
  staticMesh(G.cyl,M(c,{shininess:100}),0,0,0,.8*s,2*s,.8*s,g).rotation.z=Math.PI/2;
  [-1,1].forEach(a=>staticMesh(G.cone,M('#ffffff',{shininess:140}),a*1.55*s,0,0,.8*s,1.1*s,.8*s,g).rotation.z=a*Math.PI/2);
}
function sandTrap(x,z,r,i){
  staticMesh(G.cyl,M('#f2c879',{shininess:5}),x,.08,z,r*1.35,.16,r*1.35);
  staticMesh(G.torus,M('#ffe3a6',{shininess:5}),x,.15,z,r,r,.7).rotation.x=Math.PI/2;
  for(let k=3;k>0;k--)staticMesh(G.cyl,M(TAFFY[(i+k)%5],{shininess:140,specular:0xffffff}),x,.2+(3-k)*.07,z,r*k/3.4,.14,r*k/3.4);
  wrapped(x+r*.5,.55,z-r*.3,.8,TAFFY[i%5]);
}
function taffyPull(x,z){
  [-3.2,3.2].forEach(a=>{staticMesh(G.cyl,M('#5db8ff'),x+a,3.5,z,.5,7,.5);staticMesh(G.sphere,M('#ffffff'),x+a,7.2,z,.8,.8,.8)});
  [['#ff8fd0',6,0],['#8fe3d0',4.6,.45],['#ffe27a',3.2,-.45]].forEach(([c,y,dz],i)=>{
    const l=mesh(G.torus,M(c,{shininess:140,specular:0xffffff}),x,y,z+dz,2.6,.55,1.4);
    anim.push(t=>{const k=Math.sin(t*1.8+i*2);l.scale.set(2.5+k*.45,.55-k*.14,1.4);l.rotation.z=k*.16})});
}
// ---- peppermints, ice cream and gingerbread friends
const mintTex=canvasTex(128,128,(c)=>{c.fillStyle='#fff';c.fillRect(0,0,128,128);c.fillStyle='#ff2e55';
  for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(64,64);c.arc(64,64,90,a,a+Math.PI/8);c.fill()}});
const mintMat=new THREE.MeshPhongMaterial({map:mintTex,shininess:120});
function mint(x,z,r){staticMesh(disc,mintMat,x,r*.28,z,r,r*1.1,r);staticMesh(G.thin,M('#ffffff'),x,r*.55,z,r,r,r*1.6).rotation.x=Math.PI/2}
function icecream(x,z,s,i){
  const c=['#ff9fd0','#fff1c4','#9be8b0','#c79bff','#aee3ff'];
  staticMesh(G.cone,M('#e0a45c'),x,2*s,z,1.5*s,4*s,1.5*s).rotation.x=Math.PI;
  staticMesh(G.sphere,M(c[i%5]),x,4.6*s,z,1.8*s,1.6*s,1.8*s);staticMesh(G.sphere,M(c[(i+2)%5]),x,6.6*s,z,1.4*s,1.3*s,1.4*s);
  staticMesh(G.sphere,M('#ff1f4f',{shininess:160}),x,8.1*s,z,.45*s,.45*s,.45*s);
}
function frosting(x,z,s,c){[[2.6,.5],[1.8,1.4],[1,2.2]].forEach(([r,y])=>staticMesh(G.sphere,M(c,{shininess:40}),x,y*s,z,r*s,.7*s,r*s));staticMesh(G.cone,M(c),x,3*s,z,.6*s,1.2*s,.6*s)}
function cookiePal(x,z,s){
  const g=group(x,0,z,still),m=M('#c47a3d'),w=M('#ffffff');g.scale.setScalar(s);
  staticMesh(G.sphere,m,0,3.4,0,1.1,1.1,.45,g);staticMesh(G.sphere,m,0,1.9,0,1,1.3,.45,g);
  [-1,1].forEach(a=>{staticMesh(G.sphere,m,a*1.3,2.3,0,.8,.42,.35,g).rotation.z=a*.35;staticMesh(G.sphere,m,a*.55,.6,0,.45,.9,.35,g).rotation.z=a*.25;
    staticMesh(G.low,M('#3a1438'),a*.35,3.65,.45,.13,.13,.1,g)});
  [2.3,1.75].forEach(y=>staticMesh(G.low,M('#ff2e55'),0,y,.45,.17,.17,.1,g));staticMesh(G.box,w,0,3.05,.45,.65,.12,.1,g);
}
// ---- themed lands, from the start (large z) to the castle. Lollipops grow only in their forest.
const soft=['#ffb3e1','#d9b8ff','#aee3ff','#ffd9f1'];
let lolly=0;
const LANDS=[
 {name:'PEPPERMINT FOREST',z:[82,140],ground:'#ffe6ee',color:'#ff2e55',
  side:(x,z,i,s)=>cane(x,z,rand(12,18),-s),
  fill:()=>{scatter(12,84,116,-30,30,8,(x,z)=>{if(Math.abs(x)>13)cane(x,z,rand(5,10),x>0?-1:1);else mint(x,z,rand(.8,1.4))});
    scatter(20,82,116,-28,28,4,(x,z)=>mint(x,z,rand(1,2.2)))}},
 {name:'LOLLIPOP FOREST',z:[50,82],ground:'#d9b3ff',color:'#a46bff',
  side:(x,z,i)=>lollipop(x,z,rand(12,20),i),
  fill:()=>{scatter(34,52,80,-30,30,4.8,(x,z)=>lollipop(x,z,Math.abs(x)<16?rand(3.5,6):rand(6,11),lolly++,lolly%4===0));
    scatter(10,52,80,-28,28,4,(x,z)=>gumdrop(x,z,rand(.5,1),pickOf(CC)))}},
 {name:'CHOCOLATE FALLS',z:[13,50],ground:'#d9a47c',color:'#8a5130',
  side:(x,z,i)=>{if(Math.abs(z-RIVER)>9)waterfall(x,z,6,rand(9,14))},
  fill:()=>{const z=RIVER-RW-2.6;waterfall(-20,z,11,11);waterfall(-35,z-1,9,15);waterfall(33,z,9,12);
    scatter(16,33,49,-30,30,4.5,(x,z)=>{const r=rand(.8,1.7);staticMesh(G.dome,M('#6b3517',{shininess:150,specular:0xcc9977}),x,0,z,r,r*1.1,r);staticMesh(G.thin,M('#ffd3ee'),x,r*.55,z,r*.85,r*.85,r*1.4).rotation.x=Math.PI/2});
    // honey swamp on the marsh side
    scatter(6,14,41,12,27,4.2,(x,z,i)=>{
      staticMesh(G.cyl,M('#ffc12e',{shininess:140,specular:0xffffff}),x,.1,z,3.2,.14,2.6);
      [1.7,1.95,1.8,1.4,.9].forEach((r,k)=>staticMesh(G.torus,M(k%2?'#ffc12e':'#f0a41e'),x,.6+k*.95,z,r,r,1.4).rotation.x=Math.PI/2);
      staticMesh(G.sphere,M('#5a3210'),x,1.6,z+1.9,.55,.7,.35);
      const bee=sprite('🐝',1.6,x,6,z);anim.push(t=>bee.position.set(x+Math.cos(t*1.7+i)*3,5+Math.sin(t*5+i)*.5,z+Math.sin(t*1.7+i)*3));
    });
    sprite('HONEY SWAMP',1.6,22,9,32,scene,'#ffffff','#c97a12')}},
 {name:'COTTON CANDY HILLS',z:[-8,13],ground:'#ffc2ea',color:'#ff9fd0',
  side:(x,z)=>cotton(x,z,rand(3,4.2),pickOf(soft)),
  fill:()=>{scatter(32,-7,12,-32,32,4.6,(x,z)=>cotton(x,z,rand(1,Math.abs(x)<15?1.6:2.6),pickOf(soft)));
    scatter(12,-7,12,-30,30,6,(x,z)=>staticMesh(G.dome,M(pickOf(['#ffc4e8','#cdb2ff']),{shininess:5}),x,0,z,rand(4,6),rand(2,4),rand(4,6)))}},
 {name:'TAFFY SAND TRAPS',z:[-31,-8],ground:'#ffdf9e',color:'#8fe3d0',
  side:(x,z,i,s)=>{staticMesh(G.dome,M('#f7d08a',{shininess:5}),x,0,z,7,rand(4,8),6);wrapped(x-s*4,4.5,z,1.8,TAFFY[i%5])},
  fill:()=>{let n=0;scatter(2,-24,-15,15,26,6,(x,z)=>taffyPull(x,z));scatter(1,-24,-12,-24,-15,6,(x,z)=>taffyPull(x,z));
    scatter(14,-29,-10,-29,29,4.6,(x,z)=>sandTrap(x,z,rand(2,3.4),n++));
    scatter(22,-30,-9,-30,30,3.5,(x,z)=>wrapped(x,.7,z,rand(.7,1.2),pickOf(TAFFY)))}},
 {name:'GUMDROP MOUNTAIN',z:[-60,-31],ground:'#bb9cff',color:'#a46bff',
  side:(x,z,i)=>gumdrop(x,z,rand(5,8),CC[i%6]),
  fill:()=>{scatter(36,-59,-32,-30,30,5,(x,z)=>gumdrop(x,z,rand(1.2,3.6),pickOf(CC)));
    [[-30,-44,11],[31,-40,9],[35,-55,13]].forEach(([x,z,r],i)=>{gumdrop(x,z,r,CC[(i*2+1)%6]);
      staticMesh(G.dome,M('#ffffff'),x,r*1.34,z,r*.62,r*.34,r*.62);sprite('🍒',r*.45,x,r*1.95,z)})}},
 {name:'GINGERBREAD VILLAGE',z:[-90,-60],ground:'#eebb8e',color:'#c98a52',
  side:(x,z,i)=>house(x,z,rand(1.9,2.4),i),
  fill:()=>{let h=0;scatter(16,-89,-62,-28,28,6,(x,z)=>house(x,z,rand(.85,1.25),h++));
    scatter(12,-89,-62,-28,28,4,(x,z)=>cookiePal(x,z,rand(.8,1.15)))}},
 {name:'ICE CREAM KINGDOM',z:[-140,-90],ground:'#d6f0ff',color:'#5db8ff',
  side:(x,z,i)=>icecream(x,z,rand(1.7,2.2),i),
  fill:()=>{let n=0;scatter(22,-118,-91,-30,30,5,(x,z)=>icecream(x,z,rand(.7,1.3),n++));
    scatter(18,-118,-91,-30,30,4.2,(x,z)=>frosting(x,z,rand(.6,1.1),pickOf(['#ffffff','#ffd3ee','#e3f6ff'])))}}
];
(function build(){
  // one gateway sign where each land begins, turned to face along the path
  const trunkTiles=S0.concat(S2,S4),dirOf=t=>{const n=tiles[t.next[0]]||t,dx=WX(n.x)-WX(t.x),dz=WZ(n.y)-WZ(t.y),l=Math.hypot(dx,dz)||1;return[dx/l,dz/l]};
  const gate=(t,L)=>{const[dx,dz]=dirOf(t);arch(WZ(t.y),WX(t.x),L.name,L.color,t===F1||t===F2?0:Math.atan2(-dx,-dz))};
  const near=z=>trunkTiles.reduce((a,b)=>Math.abs(WZ(b.y)-z)+Math.abs(dirOf(b)[0])*7<Math.abs(WZ(a.y)-z)+Math.abs(dirOf(a)[0])*7?b:a);
  [tiles[3],near(80),F1,near(12),near(-9),F2,near(-61),near(-90)].forEach((t,i)=>gate(t,LANDS[i]));
  LANDS.forEach(L=>L.fill());
  // tall walls on both sides, matching the land you are walking through
  [-1,1].forEach(s=>{for(let z=125,i=0;z>-140;z-=8.5,i++){
    const L=LANDS.find(l=>z>=l.z[0]&&z<l.z[1]);
    if(L&&Math.abs(z-RIVER)>=8)L.side(s*rand(36,44),z,i,s);
  }});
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
  const snow=new THREE.Points(g,new THREE.PointsMaterial({size:.22,vertexColors:true}));scene.add(snow);snow.frustumCulled=false;
  anim.push((t,dt)=>{for(let i=0;i<n2;i++){pos[i*3+1]-=dt*(1+(i%5)*.4);if(pos[i*3+1]<0)pos[i*3+1]=26}g.attributes.position.needsUpdate=true;
    snow.position.set(camera.position.x,0,camera.position.z-18)});
})();
