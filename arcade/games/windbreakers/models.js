/* The Last Lightkeepers models: every ship, machine and place is shaped in code */
'use strict';
const M={};
const MAT={};
function buildMaterials(){
  const R=seeded(3);
  /* hull plating: seams, rivets and light wear, multiplied over the paint */
  const plate=tex(512,512,(x,w)=>{x.fillStyle='#fff';x.fillRect(0,0,w,w);for(let i=0;i<220;i++){x.fillStyle=`rgba(${R()<.5?'60,60,80':'255,255,255'},${R()*.07})`;x.fillRect(R()*w,R()*w,R()*130,R()*60)}
    x.strokeStyle='rgba(25,25,45,.5)';x.lineWidth=2;for(const y of[64,170,300,420]){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}for(let i=0;i<14;i++){const a=(i*137)%w,y=[0,64,170,300,420][i%5],h=[64,106,130,120,92][i%5];x.beginPath();x.moveTo(a,y);x.lineTo(a,y+h);x.stroke()}
    x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=1;for(const y of[66,172,302,422]){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}
    x.fillStyle='rgba(20,20,40,.35)';for(const y of[74,180,310,430])for(let i=0;i<w;i+=16)x.fillRect(i,y,2,2)},{rep:[1,1]});
  const rock=tex(256,256,(x,w)=>{x.fillStyle='#e8e8e8';x.fillRect(0,0,w,w);for(let i=0;i<2600;i++){const v=R()<.5?0:255;x.fillStyle=`rgba(${v},${v},${v},${R()*.055})`;const s=1+R()*R()*18;x.beginPath();x.ellipse(R()*w,R()*w,s*1.2,s*.7,R()*3,0,7);x.fill()}},{rep:[1,1]});
  const S=o=>new THREE.MeshStandardMaterial({vertexColors:true,...o});
  MAT.paint=S({metalness:.3,roughness:.34,map:plate,bumpMap:plate,bumpScale:.03,envMapIntensity:.95});
  MAT.metal=S({metalness:.92,roughness:.3,map:plate,envMapIntensity:1.25});
  MAT.matte=S({metalness:0,roughness:.85,envMapIntensity:.55});
  MAT.rock=S({metalness:0,roughness:.95,map:rock,bumpMap:rock,bumpScale:.14,envMapIntensity:.5});
  MAT.glass=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.75,roughness:.06,envMapIntensity:1.9});
  MAT.glow=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  MAT.flash=new THREE.MeshBasicMaterial({color:0xff9a3a,toneMapped:false});
  /* comic ink line around everything that matters. Enemies get a loud color that nothing else in that place uses */
  const line=(c,w,fog)=>new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{c:{value:raw(c)},w:{value:w},ink:U.ink,uBend:U.bend,fogC:{value:scene.fog.color},den:{value:.002},fg:{value:fog}},vertexShader:'attribute vec3 sn;uniform float w,ink;uniform vec2 uBend;varying float dz;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*sn);float z=max(-p.z,6.);p.xy+=n.xy*w*ink*min(z,150.);p.z-=.02*w;p.xy+=uBend*p.z*p.z;dz=-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 c,fogC;uniform float den,fg;varying float dz;void main(){gl_FragColor=vec4(mix(c,fogC,(1.-exp(-den*den*dz*dz))*fg),1.);}'});
  MAT.lineInk=line('#17102b',2,0);MAT.lineFoe=line('#e0103a',2.7,0);MAT.lineRock=line('#17102b',2.6,.85);MAT.linePick=line('#17102b',2,0);
  MAT.window=S({metalness:.5,roughness:.25,envMapIntensity:.9,emissive:0xffffff,emissiveIntensity:1.15});
  MAT.window.emissiveMap=tex(256,512,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);const C=['#ffd48a','#7fe9ff','#ff8ad8','#fff2cf','#ffb35c'];for(let y=4;y<h;y+=16)for(let i=4;i<w;i+=16){const on=R();if(on<.24){x.globalAlpha=.25+R()*.45;x.fillStyle=pick(C);x.fillRect(i,y,10,9)}}},{rep:[1,1]});
}
/* gather parts by material, then merge each into one mesh */
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler();
class Kit{
  constructor(){this.b={}}
  add(mat,g,c,p=[0,0,0],r=[0,0,0],s=[1,1,1]){
    if(typeof s==='number')s=[s,s,s];g=g.index?g.toNonIndexed():g.clone();
    _m.compose(V3(...p),_q.setFromEuler(_e.set(...r)),V3(...s));const flip=_m.determinant()<0;g.applyMatrix4(_m);
    const n=g.attributes.position.count,col=g.attributes.color?g.attributes.color.array:null,out=new Float32Array(n*3);const base=typeof c==='function'?null:lin(c||'#fff');
    if(mat==='glow'&&base)base.copy(raw(c)).convertSRGBToLinear().multiplyScalar(1.6);
    const P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<n;i++){const k=base||(col?null:c(P.getX(i),P.getY(i),P.getZ(i),N.getX(i),N.getY(i),N.getZ(i)));if(k){out[i*3]=k.r;out[i*3+1]=k.g;out[i*3+2]=k.b}else{out[i*3]=col[i*3];out[i*3+1]=col[i*3+1];out[i*3+2]=col[i*3+2]}}
    const A={position:P.array,normal:N.array,uv:g.attributes.uv?g.attributes.uv.array:new Float32Array(n*2),color:out};
    if(flip)for(const[k,sz]of[['position',3],['normal',3],['uv',2],['color',3]]){const a=A[k];for(let i=0;i<n;i+=3)for(let j=0;j<sz;j++){const t=a[(i+1)*sz+j];a[(i+1)*sz+j]=a[(i+2)*sz+j];a[(i+2)*sz+j]=t}}
    (this.b[mat]=this.b[mat]||[]).push(A);return this;
  }
  two(mat,g,c,p,r=[0,0,0],s=[1,1,1]){if(typeof s==='number')s=[s,s,s];this.add(mat,g,c,p,r,s);return this.add(mat,g,c,[-p[0],p[1],p[2]],[r[0],-r[1],-r[2]],[-s[0],s[1],s[2]])}
  geos(){const o={};for(const k in this.b){const L=this.b[k],g=new THREE.BufferGeometry();for(const[a,sz]of[['position',3],['normal',3],['uv',2],['color',3]]){let n=0;for(const q of L)n+=q[a].length;const f=new Float32Array(n);n=0;for(const q of L){f.set(q[a],n);n+=q[a].length}g.setAttribute(a,new THREE.BufferAttribute(f,sz))}g.computeBoundingSphere();o[k]=g}return o}
  proto(shadow=true,ol){const g=this.geos(),og=ol&&outlineGeo(g);return()=>{const G=new THREE.Group();if(og){const m=new THREE.Mesh(og,MAT[ol]);m.renderOrder=-1;G.add(m)}for(const k in g){const m=new THREE.Mesh(g[k],MAT[k]);m.userData.mat=MAT[k];m.castShadow=shadow&&k!=='glow';m.receiveShadow=k!=='glow'&&k!=='glass';G.add(m)}return G}}
}
function outlineGeo(g){
  const L=Object.keys(g).filter(k=>k!=='glow'||Object.keys(g).length===1).map(k=>g[k]);let n=0;for(const q of L)n+=q.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),H=new Map(),K=new Array(n);let o=0;
  for(const q of L){P.set(q.attributes.position.array,o*3);const a=q.attributes.normal.array,p=q.attributes.position.array;for(let i=0;i<p.length/3;i++){const k=Math.round(p[i*3]*200)+'_'+Math.round(p[i*3+1]*200)+'_'+Math.round(p[i*3+2]*200);let v=H.get(k);if(!v)H.set(k,v=[0,0,0]);v[0]+=a[i*3];v[1]+=a[i*3+1];v[2]+=a[i*3+2];K[o+i]=v}o+=p.length/3}
  for(let i=0;i<n;i++){const v=K[i],l=Math.hypot(...v)||1;N[i*3]=v[0]/l;N[i*3+1]=v[1]/l;N[i*3+2]=v[2]/l}
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('sn',new THREE.BufferAttribute(N,3));r.computeBoundingSphere();return r}
/* smooth hull through a list of cross sections [z, half width, half height, y, squareness] */
function loft(S,seg=28,cap=true){
  const P=[],N=[],T=[],I=[],n=S.length,pt=(s,a)=>{const e=2/(s[4]||2),c=Math.cos(a),q=Math.sin(a);return[Math.sign(c)*Math.pow(Math.abs(c),e)*s[1],Math.sign(q)*Math.pow(Math.abs(q),e)*s[2]+(s[3]||0),s[0]]};
  const L=[];const sub=4;for(let i=0;i<n-1;i++)for(let j=0;j<sub;j++){const t=j/sub,a=S[Math.max(0,i-1)],b=S[i],c=S[i+1],d=S[Math.min(n-1,i+2)];L.push([0,1,2,3,4].map(k=>{const A=a[k]??(k===4?2:0),B=b[k]??(k===4?2:0),C=c[k]??(k===4?2:0),D=d[k]??(k===4?2:0);if(k===0)return mix(B,C,t);const v=.5*(2*B+(C-A)*t+(2*A-5*B+4*C-D)*t*t+(3*B-A-3*C+D)*t*t*t);return k===3?v:Math.max(k===4?1.2:.001,v)}))}L.push(S[n-1].map((v,k)=>v));
  let len=0;L.forEach((s,i)=>{if(i)len+=Math.abs(s[0]-L[i-1][0]);for(let j=0;j<=seg;j++){const p=pt(s,j/seg*Math.PI*2);P.push(...p);T.push(j/seg*2,len*.22)}});
  for(let i=0;i<L.length-1;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+1,c=a+seg+1,d=c+1;I.push(a,b,c,b,d,c)}
  if(cap)for(const e of[0,L.length-1]){const c=P.length/3;P.push(0,L[e][3]||0,L[e][0]);T.push(.5,.5);for(let j=0;j<seg;j++){const a=e*(seg+1)+j;e?I.push(c,a,a+1):I.push(c,a+1,a)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);
  /* make sure it faces outward */
  g.computeVertexNormals();const nn=g.attributes.normal,mid=Math.floor(L.length/2)*(seg+1);if(nn.getX(mid)*(P[mid*3])<0){for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}g.setIndex(I);g.computeVertexNormals()}
  const N2=g.attributes.normal;for(let i=0;i<L.length;i++){const a=i*(seg+1),b=a+seg;const v=V3(N2.getX(a)+N2.getX(b),N2.getY(a)+N2.getY(b),N2.getZ(a)+N2.getZ(b)).normalize();N2.setXYZ(a,v.x,v.y,v.z);N2.setXYZ(b,v.x,v.y,v.z)}
  return g;
}
/* wing going out along +x. root/tip chord, sweep back, rise, thickness */
function wing(span,root,tip,sweep,rise,th=.16){
  const pr=[[0,0],[.06,.5],[.25,1],[.55,.85],[1,.05],[.55,-.5],[.25,-.65],[.06,-.4]],st=5,P=[],T=[],I=[];
  for(let i=0;i<=st;i++){const t=i/st,c=mix(root,tip,t),h=th*mix(1,.4,t);for(let j=0;j<=pr.length;j++){const q=pr[j%pr.length];P.push(span*t,rise*t+q[1]*h,sweep*t+q[0]*c);T.push(t*span*.2,q[0]*c*.24)}}
  const w=pr.length+1;for(let i=0;i<st;i++)for(let j=0;j<pr.length;j++){const a=i*w+j,b=a+1,c=a+w,d=c+1;I.push(a,b,c,b,d,c)}
  const k=P.length/3;P.push(span+.04,rise,sweep+tip*.45);T.push(0,0);for(let j=0;j<pr.length;j++)I.push(k,st*w+j,st*w+j+1);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);g.computeVertexNormals();
  let up=0;const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(P[i*3+1]>rise*P[i*3]/span+th*.3)up+=n.getY(i);if(up<0){for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}g.setIndex(I);g.computeVertexNormals()}
  return g;
}
const cyl=(a,b,h,s=24,o=false)=>new THREE.CylinderGeometry(a,b,h,s,1,o),box=(x,y,z)=>new THREE.BoxGeometry(x,y,z),ball=(r,a=24,b=16)=>new THREE.SphereGeometry(r,a,b),tor=(r,t,a=12,b=36,arc)=>new THREE.TorusGeometry(r,t,a,b,arc),cone=(r,h,s=20)=>new THREE.ConeGeometry(r,h,s);
const HP=Math.PI/2;
/* ---------- the four ships. Nose points to -z ---------- */
const stripe=(a,b,f)=>{const A=lin(a),B=lin(b);return(x,y,z,nx,ny)=>f(x,y,z,nx,ny)?B:A};
function engine(k,x,y,z,r,c,ring){k.two('metal',cyl(r*.82,r,r*1.6,24,true),'#8b93a8',[x,y,z],[HP,0,0]);k.two('metal',tor(r*.86,r*.13,8,24),ring||'#d8dce8',[x,y,z+r*.8]);k.two('glow',cyl(r*.72,r*.72,.06,20),c,[x,y,z+r*.5],[HP,0,0])}
M.ships={
  june(){const k=new Kit(),W='#f1ead6',T='#0d8f98',O='#ff4a2a';
    k.add('paint',loft([[-4.3,.03,.03,-.12],[-3.6,.2,.15,-.1],[-2.4,.42,.32,-.04],[-.9,.66,.52,.06,2.3],[.8,.74,.56,.08,2.6],[2.2,.58,.44,.08,2.6],[2.9,.4,.32,.08,2.4]]),stripe(T,W,(x,y,z)=>Math.abs(x)<.2&&y>0||Math.abs(z-1.9)<.18||z<-3.3));
    k.add('glass',loft([[-1.9,.05,.04,.3],[-1.35,.3,.26,.36],[-.5,.38,.42,.42],[.45,.3,.32,.44],[1.1,.05,.06,.46]]),'#1c3448');
    k.two('paint',wing(3.7,2.3,.85,-1.15,.32,.17),stripe(O,W,(x,y,z)=>Math.abs(x)>3.2&&Math.abs(x)<3.6),[.5,0,.1]);
    k.two('paint',box(.05,.03,.9),T,[2.6,.36,.1],[0,-.29,.08],[1.6,1,1]);k.two('paint',wing(1.35,1.1,.5,.75,1.05,.09),T,[.35,.25,1.7]);k.two('paint',loft([[-.9,.03,.03],[-.5,.17,.17],[.7,.2,.2],[1.1,.13,.13]],16),O,[4.2,.33,-.5]);
    k.two('metal',cyl(.055,.07,1.7,10),'#aab0c4',[1.95,.02,-1.1],[HP,0,0]);k.two('metal',loft([[-1.5,.2,.18,0,3],[-1,.34,.3,0,3],[1.1,.36,.33]],18),'#c9cfdd',[.92,-.06,1.6]);engine(k,.92,-.06,2.9,.36,'#5ff5ff');k.two('glow',ball(.07,8,6),'#ff5040',[4.2,.33,-1.42]);return k},
  brick(){const k=new Kit(),A='#e8912b',C='#4a4654',S='#d9cdb8';
    k.add('paint',loft([[-3.2,.5,.3,-.25,3.4],[-2.7,.86,.52,-.18,3.6],[-1.4,1.12,.8,0,3.6],[.8,1.26,.92,.06,3.8],[2.3,1.1,.82,.06,3.6],[2.8,.8,.6,.06,3]]),stripe(A,C,(x,y,z)=>(z>-.4&&z<.1)||(y<-.35)||z<-2.8));
    k.add('glass',loft([[-2.5,.14,.05,.42,3],[-2,.56,.22,.5,3],[-1.2,.62,.34,.66,3],[-.5,.4,.2,.8,3]]),'#3b2a10');
    k.two('paint',wing(2.7,2.9,1.9,.5,-.35,.34),stripe(A,S,(x,y,z)=>Math.abs(x)>3.1),[1,-.05,-1.3]);
    k.two('metal',loft([[-2,.4,.4,0,3],[-1.6,.58,.58,0,3],[1.4,.62,.62,0,2.6],[2,.5,.5]],22),'#6d6878',[3.7,-.35,.4]);k.two('paint',tor(.62,.1,8,24),A,[3.7,-.35,-.6]);
    k.two('metal',cyl(.13,.16,1.9,12),'#33313d',[3.7,-.35,-2.5],[HP,0,0]);k.two('metal',cyl(.2,.2,.3,12),A,[3.7,-.35,-3.3],[HP,0,0]);
    for(const y of[.18,-.18])for(const x of[1.75,2.2])k.two('paint',loft([[-.8,.02,.02],[-.5,.15,.15],[.7,.15,.15]],12),y>0?'#d2342e':'#fff3d8',[x,-.52+y*1.1,-.4]);
    k.two('paint',wing(.5,1.6,.8,.7,1.35,.16),C,[.75,.6,1]);engine(k,3.7,-.35,2.5,.56,'#ffb14d','#e8912b');engine(k,.55,.06,2.9,.42,'#ffb14d');return k},
  pip(){const k=new Kit(),Y='#ffd21f',V='#3a2f8f',W='#f6f3ff';
    k.add('paint',loft([[-2,.1,.1],[-1.7,.6,.55],[-.9,1.02,.95],[.2,1.12,1.02],[1.3,.8,.74],[2.1,.34,.32]],32),stripe(Y,V,(x,y,z)=>(z>1.05&&z<1.35)||y<-.45));
    k.add('glass',loft([[-1.9,.1,.1,.18],[-1.4,.6,.5,.3],[-.6,.84,.74,.42],[.2,.66,.54,.5],[.7,.1,.1,.6]],28),'#2a1f6a');
    k.add('paint',tor(2.55,.17,14,64),stripe(W,V,(x,y)=>Math.abs(y)<.5),[0,.05,.5],[0,0,0],[1,1,2.6]);k.add('glow',tor(2.55,.05,8,64),'#8f7bff',[0,.05,.02]);
    k.two('paint',wing(1.6,1.1,.8,.1,0,.12),V,[.95,.05,0]);k.add('paint',wing(1.6,1.1,.8,.1,0,.12),V,[0,1,.0],[0,0,HP]);k.add('paint',wing(1.6,1.1,.8,.1,0,.12),V,[0,-.9,0],[0,0,-HP]);
    for(const a of[.8,2.34,3.94,5.48]){const x=Math.cos(a)*2.55,y=Math.sin(a)*2.55+.05;k.add('metal',cyl(.05,.1,1.3,10),'#c8c8e8',[x,y,-.4],[-HP,0,0]);k.add('glow',ball(.15,12,8),'#fff27a',[x,y,-1.1])}
    k.add('metal',cyl(.5,.42,.7,24,true),'#9a9ab8',[0,0,2.3],[-HP,0,0]);k.add('glow',cyl(.4,.4,.06,20),'#c9a4ff',[0,0,2.35],[HP,0,0]);return k},
  ink(){const k=new Kit(),P='#7b2d6b',L='#b6e62e',C='#f3e3c8';
    k.add('paint',loft([[-3.6,.05,.05,.05],[-3,.46,.42,.08],[-1.9,.74,.68,.1],[-.6,.72,.66,.08],[.7,.5,.48,0],[1.9,.36,.36,0],[2.4,.44,.44,0]],32),stripe(P,C,(x,y,z)=>(z>.55&&z<.95)||(z<-2.85)));
    k.add('glass',loft([[-2.4,.05,.05,.42],[-1.9,.36,.28,.5],[-1.1,.46,.42,.52],[-.3,.3,.26,.56],[.1,.04,.04,.6]]),'#20331a');
    for(const[a,l]of[[.55,3.4],[Math.PI-.55,3.4],[-.5,3.1],[Math.PI+.5,3.1]]){const x=Math.cos(a),y=Math.sin(a);k.add('paint',wing(l,1.7,.6,1.4,0,.13),stripe(P,L,(u,v)=>Math.hypot(u,v)>l-.15),[x*.3,y*.3,-.1],[0,0,a]);
      const tx=x*(l+.35),ty=y*(l+.35);k.add('metal',loft([[-1.3,.05,.05],[-1,.13,.13],[1,.15,.15],[1.4,.08,.08]],14),'#cdd3c0',[tx,ty,1.4]);k.add('glow',ball(.1,10,8),'#c8ff4a',[tx,ty,.1])}
    for(let i=0;i<8;i++){const a=i/8*6.283+.2;k.add('paint',loft([[0,.1,.1],[.7,.09,.09],[1.3,.05,.05],[1.6,.02,.02]],10),i%2?P:L,[Math.cos(a)*.4,Math.sin(a)*.4,2.2],[Math.sin(a)*.32,-Math.cos(a)*.32,0])}
    k.add('glow',cyl(.34,.34,.06,20),'#d2ff5a',[0,0,2.44],[HP,0,0]);k.add('metal',tor(.4,.07,8,24),'#f3e3c8',[0,0,2.42]);return k}};
M.flames={june:[[.92,-.06,3.2,.33],[-.92,-.06,3.2,.33]],brick:[[3.7,-.35,2.95,.5],[-3.7,-.35,2.95,.5],[.55,.06,3.2,.36],[-.55,.06,3.2,.36]],pip:[[0,0,2.6,.46]],ink:[[0,0,2.5,.38]]};
M.tips={june:4.2,brick:4.1,pip:2.6,ink:3.5};M.guns={june:[[1.95,0,-2],[-1.95,0,-2]],brick:[[3.7,-.35,-3.5],[-3.7,-.35,-3.5]],pip:[[1.8,1.8,-1.2],[-1.8,1.8,-1.2]],ink:[[3.2,1.9,0],[-3.2,1.9,0],[3,-1.6,0],[-3,-1.6,0]]};
/* ---------- storm creatures. All of them face +z, toward you ---------- */
const stormy=(a='#3a3f66',b='#6f6a9c',h=2)=>{const A=lin(a),B=lin(b);return(x,y,z)=>A.clone().lerp(B,clamp(y/h*.5+.5+(f3(x*.6,y*.6,z*.6)-.5)*.7,0,1))};
const puffs=(k,L,c,mat='matte')=>{for(const[x,y,z,r]of L){const g=warp(new THREE.IcosahedronGeometry(1,3),(a,b,d)=>{const n=1+(f3(a*2.2+x,b*2.2+y,d*2.2)-.5)*.35;return[a*n,b*n*.92,d*n]});{const p=g.attributes.position,q=g.attributes.normal;for(let i=0;i<p.count;i++){const l=Math.hypot(p.getX(i),p.getY(i),p.getZ(i));q.setXYZ(i,p.getX(i)/l,p.getY(i)/l,p.getZ(i)/l)}}k.add(mat,g,c,[x,y,z],[x,y,z],r)}};
const jag=(k,c,P,r=.13)=>{for(let i=1;i<P.length;i++){const a=V3(...P[i-1]),b=V3(...P[i]),d=b.clone().sub(a),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),d.clone().normalize()));const m=a.add(b).multiplyScalar(.5);k.add('glow',cyl(r,r,d.length()+r,6),c,[m.x,m.y,m.z],[e.x,e.y,e.z])}};
const angry=(k,x,y,z,r,c)=>{k.two('glow',ball(r,14,10),c,[x,y,z],[0,0,0],[1,.8,.5]);k.two('matte',box(r*2.6,r*.7,r*.8),'#1d1a35',[x,y+r*.75,z+r*.15],[0,0,.42])};
M.foes={
  /* wisp: a scrap of cloud with a temper */
drone(){const k=new Kit(),c=stormy('#34376a','#8d88c8',1.2);puffs(k,[[0,.1,0,1.05],[.95,.1,-.1,.68],[-.95,.05,-.1,.7],[.5,.7,-.2,.7],[-.45,.75,-.2,.72],[1.5,-.1,-.2,.42],[-1.5,-.1,-.2,.42]],c);for(const[x,l]of[[-.7,1.5],[0,2.1],[.7,1.5]])k.add('matte',loft([[0,.34,.3],[l*.4,.2,.18,-.25],[l*.75,.12,.1,.2],[l*1.15,.02,.02,-.1]],10),'#4a4a80',[x,-.6,-.1],[HP,0,0]);angry(k,.42,.2,.98,.28,'#ffe14a');jag(k,'#ffe14a',[[0,-.9,.5],[.25,-1.4,.5],[-.15,-1.6,.5],[.1,-2.2,.5]],.08);return k},
  /* shrike: a bird made of wind */
  dart(){const k=new Kit(),c=stormy('#33406e','#7088c0',1);k.add('matte',loft([[-2.2,.05,.05],[-1.2,.36,.3],[.2,.55,.5],[1.1,.4,.38],[1.5,.2,.2]],20),c);k.add('glow',cone(.2,.9,8),'#ffb52e',[0,-.05,1.85],[HP,0,0]);k.two('matte',wing(2.5,1.5,.35,-1.3,.95,.12),(x,y,z)=>lin(Math.abs(x)>1.7?'#e8edff':'#4a5c98'),[.3,.1,-.3]);k.two('matte',wing(.9,.9,.3,-.9,.2,.08),'#7088c0',[.12,.05,-1.8]);angry(k,.24,.24,1.05,.15,'#ffe14a');return k},
  /* thunderhead: slow, wide and grumpy */
  bagger(){const k=new Kit();puffs(k,[[0,0,0,2],[1.7,-.2,.1,1.5],[-1.7,-.25,.1,1.5],[.9,1.2,-.3,1.5],[-1,1.1,-.2,1.4],[0,1.7,-.6,1.4],[2.7,-.5,-.2,1],[-2.7,-.55,-.2,1],[0,-.5,.9,1.4]],stormy('#35355e','#8d86ba',2.6));angry(k,.72,.25,2.05,.42,'#ff7a2e');k.add('glow',box(1.3,.2,.2),'#ff7a2e',[0,-.6,2.25]);jag(k,'#ffe14a',[[1.4,-1.4,.4],[1.9,-2.3,.4],[1.3,-2.5,.4],[1.8,-3.6,.4]]);jag(k,'#ffe14a',[[-1.3,-1.4,.4],[-1.8,-2.2,.4],[-1.2,-2.5,.4],[-1.6,-3.4,.4]]);return k},
  /* a watching eye that clings to rock */
  turret(){const k=new Kit();k.add('matte',loft([[0,1.7,1.7],[.7,1.1,1.1],[1.4,.8,.8]],18),stormy('#2f3154','#5c5a8c',1),[0,0,0],[-HP,0,0]);k.add('matte',ball(1.15,24,16),stormy('#4a4a7c','#8f86c4',1),[0,1.9,0]);k.add('glow',ball(.62,18,12),'#ffe14a',[0,2,.75]);k.add('matte',ball(.28,12,8),'#1d1a35',[0,2,1.22]);for(let i=0;i<5;i++){const a=i/5*6.283;k.add('matte',cone(.22,1.1,7),'#6f66b0',[Math.cos(a)*1,2.7,Math.sin(a)*.8-.2],[Math.sin(a)*.5,0,-Math.cos(a)*.5])}return k},
  /* spark burr */
  mine(){const k=new Kit();k.add('matte',new THREE.IcosahedronGeometry(1.05,3),stormy('#3a3f66','#6f6a9c',1));for(let i=0;i<30;i++){const y=1-i/29*2,r=Math.sqrt(1-y*y),a=i*2.4;const d=V3(Math.cos(a)*r,y,Math.sin(a)*r);_q.setFromUnitVectors(V3(0,1,0),d);const e=new THREE.Euler().setFromQuaternion(_q);k.add(i%3?'matte':'glow',cone(.17,1.05,6),i%3?'#7b78b0':'#ffe14a',[d.x*1.3,d.y*1.3,d.z*1.3],[e.x,e.y,e.z])}return k}};
/* ---------- the four great storms ---------- */
M.bosses={
  ray(){const k=new Kit();k.add('matte',loft([[-9,.6,.6,0],[-6,3.4,1.8,.2],[-1,6,3,.3],[4,5.6,2.9,.2],[8,3.8,2,-.1],[9.4,2.2,1.1,-.3]],40),(x,y,z)=>{const n=f3(x*.35,y*.5,z*.35);return y<-.3?lin('#c8d4ea').lerp(lin('#8d9cc4'),n):lin('#2c3660').lerp(lin('#5668a4'),clamp(n*1.6-.3,0,1))});
    k.add('matte',loft([[0,.7,.7],[-9,.35,.35],[-18,.05,.05]],12),'#3a4676',[0,.2,-8.5]);k.two('matte',loft([[0,1,.7],[2,.7,.5],[4,.2,.15]],12),'#3a4676',[2.6,-.4,8]);angry(k,3.3,1.6,7.2,.75,'#ffe14a');jag(k,'#8ff0ff',[[0,3.3,4.5],[.8,3.4,2],[-.6,3.3,0],[.5,3.1,-2.5],[-.2,2.3,-5]],.17);k.two('glow',box(.25,.3,2.4),'#8ff0ff',[4,-.8,5.6],[0,.5,0]);return k},
  wyrm(){const k=new Kit(),c=(x,y,z)=>{const n=f3(x*.5,y*.5,z*.5);return lin('#3a2a3e').lerp(lin('#8a4a48'),clamp(n*1.7-.4+y*.05,0,1))};k.add('matte',loft([[-5,2.6,2.6,.4],[-2,4.2,3.7,.8],[2,3.8,3,1],[6,2.6,1.7,.9],[9,1.9,1.1,.7],[10,1.2,.7,.7]],34),c);k.add('matte',loft([[-3,2.6,1,-2],[2,2.7,1,-2.7],[6.5,1.8,.7,-3],[8.8,1,.4,-2.9]],28),c);
    for(let i=0;i<5;i++){k.two('matte',cone(.32,1.3,7),'#fff1d8',[1.6-i*.12,-.2-i*.02,8.4-i*1.5],[Math.PI,0,0]);k.two('matte',cone(.26,1,7),'#fff1d8',[1.5-i*.05,-1.9,7.7-i*1.5])}k.add('glow',box(2.6,.7,7),'#ff7a1e',[0,-1.1,3.6]);angry(k,2.5,2.9,4.6,.7,'#ffd23f');
    k.two('matte',loft([[0,.9,.9],[3,.7,.7,.8],[7,.12,.12,3]],14),'#f0d8b0',[2.2,3.4,-1],[0,Math.PI-.35,0]);for(let i=0;i<4;i++)k.add('matte',cone(.7,2.4,6),'#ff9a4a',[0,4.6-i*.1,1-i*1.8],[-.5,0,0]);return k},
  angler(){const k=new Kit(),c=(x,y,z)=>{const n=f3(x*.28,y*.28,z*.28);return y<-3?lin('#a8a0c8').lerp(lin('#6a5f98'),n):lin('#26284e').lerp(lin('#54508c'),clamp(n*1.7-.35,0,1))};
    k.add('matte',loft([[-13,.6,1.6,0],[-10,3,4,0],[-4,7.6,7,0],[2,9.2,8.2,0],[6,8.8,7.6,0],[8,8.2,6.8,0]],46,false),c);k.add('matte',new THREE.RingGeometry(0,8.4,44),'#1a1030',[0,0,6.2]);
    k.add('matte',tor(7.7,1.25,12,48),c,[0,0,8.2],[0,0,0],[1.05,.88,1.1]);for(let i=0;i<16;i++){const a=i/16*6.283,l=i%2?3.1:2.1;k.add('matte',cone(.55,l,8),'#f4f0e0',[Math.cos(a)*(7-l*.32),Math.sin(a)*(5.9-l*.3),8.9],[0,0,a+HP])}
    angry(k,5.2,7.2,6,1.05,'#ffe14a');k.add('matte',new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0,7.6,1),V3(0,13,3),V3(0,15,8),V3(0,12.6,12)]),30,.42,10),'#54508c');k.add('metal',cyl(1.1,1.1,.4,16),'#c8973a',[0,12.4,12]);k.add('glow',ball(1.25,18,12),'#fff2b8',[0,10.9,12]);
    k.two('matte',wing(7,6,2.4,-3,1.6,.4),c,[8,0,-2]);k.add('matte',wing(6,6,3,-4,0,.4),c,[0,6.6,-4],[0,0,HP]);k.add('matte',wing(6,1,7,-5,3.4,.4),c,[0,0,-11],[0,HP,0]);return k},
  first(){const k=new Kit(),R=seeded(77),L=[];for(let i=0;i<40;i++){const a=i/40*6.283,r=10.4+R()*2.6;L.push([Math.cos(a)*r,Math.sin(a)*r,(R()-.5)*4,2.3+R()*1.7])}for(let j=0;j<4;j++)for(let i=0;i<9;i++){const a=j*HP+i*.15,r=13+i*1.1;L.push([Math.cos(a)*r,Math.sin(a)*r,-1-i*.8,3.3-i*.28])}puffs(k,L,(x,y,z)=>lin('#5a607c').lerp(lin('#dfe3ee'),clamp(f3(x*.22,y*.22,z*.22)*1.8-.5+z*.05,0,1)));
    for(let j=0;j<5;j++){const a=j*1.2566;jag(k,'#9ff2ff',[0,1,2,3,4].map(i=>[Math.cos(a+i*.16)*(7.6+i*1.5),Math.sin(a+i*.16)*(7.6+i*1.5),3+(i%2)*.6]),.2)}return k}};
/* pieces that move on their own */
M.extra={
  raywing(){const k=new Kit(),g=wing(17,12,2.2,-5,1.2,.8);k.add('matte',g,(x,y,z,nx,ny)=>ny<-.2?lin('#aab9dc'):lin('#2c3660').lerp(lin('#5a6eb0'),clamp(f3(x*.3,y,z*.3)*1.6-.3,0,1)));jag(k,'#8ff0ff',[[1,.95,1],[4,1.1,2.2],[6,1.2,0],[9,1.35,.4],[11,1.3,-1.8],[14,1.35,-2.2]],.16);return k},
  wyrmseg(){const k=new Kit();k.add('matte',loft([[-3.2,1.9,1.9],[0,3,2.9],[3.2,2.2,2.2]],24),(x,y,z)=>lin('#3a2a3e').lerp(lin('#94504a'),clamp(f3(x*.5,y*.5,z*.5)*1.7-.35,0,1)));k.add('glow',tor(2.45,.22,8,26),'#ff8a2e',[0,0,2]);k.add('matte',cone(.7,2.3,6),'#ff9a4a',[0,3.4,0],[-.4,0,0]);return k},
  swirl(){const k=new Kit();k.add('matte',new THREE.CircleGeometry(9.6,48),'#141a30',[0,0,-2.5]);for(let i=0;i<15;i++){const r=2+i*.5;k.add('matte',tor(r,.24+i*.02,6,26,1.5+(i%3)*.5),i%3?'#4c5a86':'#a8b8dc',[0,0,-1.9+(i%2)*.2],[0,0,i*2.1])};return k}};
M.bossParts={
  heart(){const k=new Kit();k.add('glow',new THREE.IcosahedronGeometry(1.55,2),'#fff0a0');for(let i=0;i<3;i++)k.add('glow',tor(2.1,.14,8,32),'#ffb52e',[0,0,0],[i*1.05,i*.7,0]);for(let i=0;i<6;i++){const a=i/6*6.283;k.add('matte',cone(.42,2,6),'#2c2f52',[Math.cos(a)*2.1,Math.sin(a)*2.1,-.4],[0,0,a+HP])}return k},
  eye(){const k=new Kit();k.add('matte',ball(2.3,28,18),'#f6f2e4',[0,0,-.4],[0,0,0],[1,1,.6]);k.add('glow',ball(1.45,24,16),'#ffa51e',[0,0,.45],[0,0,0],[1,1,.5]);k.add('matte',ball(.75,18,12),'#120d1c',[0,0,.95],[0,0,0],[.6,1.2,.5]);k.add('glow',ball(.2,8,6),'#ffffff',[.35,.45,1.25]);k.add('matte',tor(2.35,.4,12,40),'#3a4676');return k}};
/* ---------- pickups ---------- */
M.items={
  bolt(){const k=new Kit(),s=new THREE.Shape();for(let i=0;i<48;i++){const a=i/48*6.283,r=(i%6<3)?.98:.76;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(r,0)}const h=new THREE.Path();h.absarc(0,0,.36,0,6.283,true);s.holes.push(h);k.add('glow',new THREE.ExtrudeGeometry(s,{depth:.2,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2}),'#c87400',[0,0,-.1]);k.add('glow',tor(.6,.09,8,28),'#ffe45a',[0,0,.2]);k.add('glow',tor(.6,.09,8,28),'#ffe45a',[0,0,-.2]);return k},
  ring(){const k=new Kit();k.add('glow',tor(3.1,.17,12,56),'#66f6ff');k.add('metal',tor(3.1,.3,12,56),'#dff6ff',[0,0,-.2]);for(let i=0;i<8;i++){const a=i/8*6.283;k.add('metal',cone(.32,.8,10),'#ffd23f',[Math.cos(a)*3.6,Math.sin(a)*3.6,0],[0,0,a-HP])}return k},
  heart(){const k=new Kit();k.add('glow',ball(.55,18,12),'#ff5a78',[-.38,.25,0]);k.add('glow',ball(.55,18,12),'#ff5a78',[.38,.25,0]);k.add('glow',cone(.86,1.25,22),'#ff5a78',[0,-.48,0],[Math.PI,0,0],[1,1,.62]);k.add('metal',tor(1.45,.1,10,40),'#ffffff');return k},
  power(){const k=new Kit();k.add('glow',new THREE.OctahedronGeometry(.8,0),'#ffe14a',[0,0,0],[0,0,0],[.8,1.3,.8]);k.add('metal',tor(1.4,.12,10,40),'#ffd23f',[0,0,0],[.5,0,0]);k.add('metal',tor(1.4,.12,10,40),'#ffd23f',[0,0,0],[-.5,HP,0]);return k},
jar(){const k=new Kit();k.add('glass',ball(1.35,28,18),'#bfe8ff',[0,0,0],[0,0,0],[1,1,.42]);k.add('metal',tor(1.45,.2,10,40),'#e3a83a');for(let i=0;i<4;i++){const a=i*HP+.785;k.add('metal',box(.5,.5,.5),'#e3a83a',[Math.cos(a)*1.6,Math.sin(a)*1.6,0],[0,0,a])}k.add('glow',ball(.55,16,12),'#fff6c0');k.add('glow',tor(2.05,.06,8,44),'#fff2a0');return k}};
M.get=(set,n)=>{const c=M._c=M._c||{},key=set+n;if(!c[key])c[key]=M[set][n]().proto(false,{ships:'lineInk',foes:'lineFoe',bosses:'lineInk',bossParts:'lineFoe',items:'linePick',extra:'lineInk'}[set]);return c[key]()};
