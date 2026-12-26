/* The Last Lightkeepers: four skies, their lighthouses and their weather */
'use strict';
const h3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
const n3=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const q=(a,b,c)=>h3(i+a,j+b,k+c);return mix(mix(mix(q(0,0,0),q(1,0,0),u),mix(q(0,1,0),q(1,1,0),u),v),mix(mix(q(0,0,1),q(1,0,1),u),mix(q(0,1,1),q(1,1,1),u),v),w)};
const f3=(x,y,z,o=4)=>{let a=.5,s=0;for(let i=0;i<o;i++){s+=a*n3(x,y,z);x=x*2.03+5;y=y*2.03+3;z=z*2.03+7;a*=.5}return s};
const W={items:[]};
const warp=(g,f)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const v=f(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,v[0],v[1],v[2])}g.computeVertexNormals();return g};
/* scenery that passes by gets reused far ahead */
function field(list,len){W.fields.push({list,len})}
function put(mk,x,y,z,ry=0,s=1){const m=mk();m.position.set(x,y,z);m.rotation.y=ry;m.scale.setScalar(s);m.userData.base={x,y,s};W.root.add(m);return m}
const C3=(...h)=>h.map(lin);
/* ---- floating island ---- */
function islandKit(seed,r,dep,o={}){
  const R=seeded(seed),k=new Kit(),sq=.75+R()*.5,g=new THREE.SphereGeometry(1,44,26),[g1,g2,rk,rk2,snd]=C3(...(o.pal||['#4fae4a','#9fd05a','#9a7a5c','#6b5347','#e8d59c']));
  const top=(x,z)=>{const d=Math.hypot(x,z*1/sq)/r;return(f3(x*.09+seed,3,z*.09)*7-2)*clamp(1.2-d,0,1)};
  warp(g,(x,y,z)=>{const a=Math.atan2(z,x),e=.72+.5*n3(Math.cos(a)*1.6+seed,Math.sin(a)*1.6,1),h=Math.hypot(x,z);if(y>=0){const X=x*r*e,Z=z*r*e*sq;return[X,top(X,Z)+y*.6,Z]}
    const t=-y,tap=Math.pow(1-t*.94,.62),n=f3(x*3+seed,y*4,z*3);const q=r*e*mix(1,tap,.9)*(1+(n-.5)*.5*t*1.6)*(h>0?1:0);return[x/Math.max(h,.0001)*q*Math.min(1,h*3+.05)*1,-Math.pow(t,1.15)*dep*(.6+n*.9)-(t>.02?1:0),z/Math.max(h,.0001)*q*sq*Math.min(1,h*3+.05)]});
  k.add('rock',g,(x,y,z,nx,ny)=>{const n=f3(x*.22,y*.22,z*.22);if(ny>.55&&y>-1.6)return g1.clone().lerp(g2,clamp(n*1.8-.35,0,1));if(y>-2.4)return snd.clone().lerp(rk,.4);const s=Math.sin(y*1.15+n*7)*.5+.5;return rk.clone().lerp(rk2,s*.8+n*.3).multiplyScalar(.75+.35*clamp(1+y/dep,0,1))});
  const tree=(x,z,s)=>{const y=top(x,z)+.3;if(o.pine){k.add('matte',cyl(.12*s,.2*s,1.2*s,7),'#5e4432',[x,y+.6*s,z]);for(let i=0;i<4;i++)k.add('matte',cone((1.35-i*.27)*s,1.5*s,9),(a,b)=>lin('#2f6b46').lerp(lin('#6fae5e'),clamp((b-y)/(4.4*s),0,1)),[x,y+(1.3+i*.8)*s,z],[0,i,0])}
    else{k.add('matte',cyl(.13*s,.24*s,2*s,7),'#7a5438',[x,y+1*s,z]);const cs=[[0,2.7,0,1.25],[.8,2.3,.3,.85],[-.7,2.4,-.3,.9],[.1,3.3,.2,.85]];const hue=R()<.18?['#ff9f5a','#ffd58a']:['#3f9a4e','#a6db66'];for(const c of cs)k.add('matte',new THREE.IcosahedronGeometry(c[3]*s,1),(a,b)=>lin(hue[0]).lerp(lin(hue[1]),clamp((b-y-1.4*s)/(2.9*s),0,1)),[x+c[0]*s,y+c[1]*s,z+c[2]*s],[R()*3,R()*3,0],[1,.86,1])}};
  for(let i=0;i<(o.trees??r*1.6);i++){const a=R()*6.28,d=Math.sqrt(R())*r*.62;tree(Math.cos(a)*d,Math.sin(a)*d*sq,.7+R()*.7)}
  if(o.mill){const y=top(0,0);k.add('matte',loft([[0,2.1,2.1],[5,1.5,1.5],[6,1.4,1.4]],26),(a,b)=>lin('#fff6e4').lerp(lin('#d9b48f'),clamp(1-(b-y)/5,0,.6)),[0,y-.4,0],[-HP,0,0]);k.add('paint',cone(1.9,2,26),'#e0523a',[0,y+6.5,0]);for(let i=0;i<4;i++){const a=i*HP+.4;k.add('matte',box(.16,5.4,.1),'#6b4a34',[Math.sin(a)*2.7,y+5.2+Math.cos(a)*2.7,1.9],[0,0,-a]);k.add('matte',box(.95,4.1,.05),'#fff3dc',[Math.sin(a)*3+Math.cos(a)*.5,y+5.2+Math.cos(a)*3-Math.sin(a)*.5,1.92],[0,0,-a])}k.add('matte',box(.9,1.5,.2),'#6b4a34',[0,y+.7,2]);k.add('glow',box(.5,.5,.1),'#ffd48a',[0,y+3,1.72])}
  if(o.ruin)for(let i=0;i<3;i++){const x=(i-1)*4.4,y=top(x,0);k.add('rock',cyl(.55,.7,5+i,14),'#e9dcc6',[x,y+2.4+i*.5,0]);k.add('rock',box(1.7,.5,1.7),'#d8c8ae',[x,y+5+i,0]);if(i<2)k.add('rock',box(5,.6,1.3),'#e9dcc6',[x+2.2,y+5.8+i*.5,0],[0,0,.12])}
  return k;
}
/* falling water, thinning to mist */
const fallMat=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{tm:U.time,uBend:U.bend},vertexShader:'uniform vec2 uBend;varying vec2 u;varying float dz;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);p.xy+=uBend*p.z*p.z;dz=-p.z;gl_Position=projectionMatrix*p;}',
  fragmentShader:'#define OCT 3\n'+NOISE+'uniform float tm;varying vec2 u;varying float dz;void main(){float n=fbm(vec2(u.x*9.,u.y*5.+tm*1.7)),m=fbm(vec2(u.x*22.,u.y*7.+tm*2.6));float a=smoothstep(0.,.18,u.x)*smoothstep(1.,.82,u.x)*smoothstep(0.,.55,u.y)*(.45+.6*n);gl_FragColor=vec4(mix(vec3(.62,.86,.95),vec3(1.),smoothstep(.35,.7,n*.6+m*.5)),a*exp(-dz*.0016));}'});
/* ---------- places ---------- */
const PLACES=[
 {id:'isles',sky:{top:'#0d47a8',mid:'#2f86d6',hor:'#8ccbee',low:'#3f86c8',lit:'#eaf5fb',shd:'#5f9bd4',sunc:'#5a4a20',sun:[-.62,.5,-1],cover:-.1,bank:.62,seed:3,dens:.00135,fog:'#86c2e8',sunFog:'#a8d6ee',rim:'#ffffff',rimI:.16,sunLight:'#fff0d0',sunI:2.5,light:[-.6,.8,.5],hemi:.5,ground:'#4a7ab0',rays:0,bloom:.35,grade:[1,1,1],puff:.3,seaLit:'#a9d3ee',seaShd:'#2f74b8',foe:'#e0103a',storm:{top:'#22324e',mid:'#48607e',hor:'#8fa5b8',low:'#3a4f68',lit:'#9fb0c2',shd:'#3c4c64',seaLit:'#7f95ab',seaShd:'#33465f'}},
  build(k){
    W.root.add(cloudSea({...k,lit:k.seaLit,shd:k.seaShd},-36,11));const A=[islandKit(1,15,20,{mill:1,trees:14}),islandKit(2,11,17,{ruin:1,trees:8}),islandKit(5,20,24,{trees:30}),islandKit(9,8,13,{trees:9}),islandKit(12,13,18,{pine:1,trees:16})].map(q=>q.proto(false)),fm=fallMat(),L=[],R=seeded(11);
    for(let i=0;i<20;i++){const s=i%2?1:-1,near=i%3===0;const m=put(A[i%5],s*(near?rnd(36,46):rnd(58,150)),near?rnd(-20,-6):rnd(-26,34),-i*46,R()*6.28,near?.8+R()*.4:1.1+R()*1.3);
      if(i%4===2||i%5===0){const f=new THREE.Mesh(new THREE.PlaneGeometry(5,34,6,14),fm);f.geometry.translate(0,-17,0);warp(f.geometry,(x,y,z)=>[x*(1+y*-.012),y,Math.sin(-y*.09)*2.4]);f.position.set(0,-.6,11);f.rotation.y=0;m.rotation.y=rnd(-.6,.6);f.renderOrder=4;m.add(f)}L.push(m)}
    field(L,920);
    const birds=new Kit();for(let i=0;i<7;i++){const x=(i-3)*2.2,z=Math.abs(i-3)*1.8;birds.two('matte',wing(1.1,.5,.12,.35,.35,.04),'#fff',[x+.05,0,z])}
    const bp=birds.proto(false);field([put(bp,-24,24,-300),put(bp,30,30,-640)],700)},
  puff:t=>{const s=Math.random()<.5?-1:1;return{x:s*rnd(60,300),y:rnd(-34,26),s:rnd(30,84)}},
  arch(){const k=new Kit(),g=new THREE.TorusGeometry(13,3.4,22,60,Math.PI*1.16);warp(g,(x,y,z)=>{const n=f3(x*.22+3,y*.22,z*.22+1)-.5,l=1+n*.26;return[x*l,y*l,z*(1+n)*1.35]});const[a,b,c]=C3('#a5866a','#6b5347','#67b04f');k.add('rock',g,(x,y,z,nx,ny)=>ny>.6?c:a.clone().lerp(b,Math.sin(y*1.1+f3(x*.2,y*.2,z*.2)*6)*.5+.5),[0,0,0],[0,0,-.25]);return{k,boxes:[[-13,1,0,3.6,9,4.4],[13,1,0,3.6,9,4.4],[0,13.4,0,10,3,4.4]]}},
  pillar(){const k=new Kit(),g=new THREE.SphereGeometry(1,26,36);warp(g,(x,y,z)=>{const n=f3(x*2+4,y*5,z*2);const q=3.6*(.55+n)*(1-Math.abs(y)*.25);return[x*q*1.2,y*22,z*q*1.2]});const[a,b]=C3('#b08f70','#6b5347');k.add('rock',g,(x,y,z)=>a.clone().lerp(b,Math.sin(y*.9+f3(x*.3,y*.3,z*.3)*6)*.5+.5));return{k,boxes:[[0,0,0,3.1,21,3.1]]}}},
 {id:'canyon',sky:{top:'#2c6cc0',mid:'#7fb8e0',hor:'#ffdcae',low:'#c98a68',lit:'#fff0d8',shd:'#b08a9c',sunc:'#6a4820',sun:[.4,.3,-1],cover:-.05,bank:.45,seed:21,dens:.0017,fog:'#f0c49a',sunFog:'#ffe0b0',rim:'#ffe0b8',rimI:.16,sunLight:'#ffe2b4',sunI:2.35,light:[.6,.7,.5],hemi:.62,ground:'#a8644c',rays:0,bloom:.35,grade:[1,1,1],puff:.25,foe:'#d4103c',storm:{top:'#2c2c44',mid:'#5a5068',hor:'#b0968e',low:'#4a3c44',lit:'#b4a4a4',shd:'#4c4250'}},
  build(k){
    const LEN=320,g=new THREE.PlaneGeometry(340,LEN,104,64);g.rotateX(-HP);const pz=z=>z/LEN*Math.PI*2;
    const hgt=(x,z)=>{const a=pz(z),cx=Math.cos(a)*1.6,cz=Math.sin(a)*1.6,n=f3(x*.03+cx,cz,2),w=30+n*22,d=Math.abs(x)-w;let h=d<0?-26+Math.pow(Math.abs(x)/w,2.6)*9:-17+Math.min(1,d/11)*(34+n*50)+d*.1;if(d>0){const st=9;h=mix(h,Math.floor(h/st)*st+Math.pow((h/st)%1<0?1+(h/st)%1:(h/st)%1,3)*st,.72)}return h+f3(x*.12+cx*3,cz*3,5)*4};
    warp(g,(x,y,z)=>[x+(f3(x*.05,Math.cos(pz(z))*2,Math.sin(pz(z))*2)-.5)*7,hgt(x,z),z]);
    /* the joins between copies must match */
    const N=g.attributes.normal,sx=105;for(let i=0;i<sx;i++){const a=i,b=64*sx+i,v=V3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}
    const q=new Kit(),pal=C3('#9c5a4e','#7c4048','#b07860','#5a3048','#8c4c4a');q.add('rock',g,(x,y,z,nx,ny)=>{if(y<-19)return lin('#4a2226').lerp(lin('#2a1418'),f3(x*.2,1,z*.2));const s=(y+40+f3(x*.05,y*.05,z*.05)*7)/4.6,i=Math.floor(s);const c=pal[((i*7)%5+5)%5].clone().lerp(pal[(((i+1)*7)%5+5)%5],Math.pow(s-i,4));return ny>.8?c.lerp(lin('#f3b27a'),.5):c});
    const uv=q.b.rock[0];for(let i=0;i<uv.uv.length/2;i++){const st=Math.abs(uv.normal[i*3+1])<.72;uv.uv[i*2]=(st?uv.position[i*3+2]:uv.position[i*3])*.07;uv.uv[i*2+1]=(st?uv.position[i*3+1]:uv.position[i*3+2])*.09}
    const p=q.proto(false),L=[];for(let i=0;i<5;i++)L.push(put(p,0,0,-i*LEN+LEN/2));L.forEach(m=>m.userData.fix=1);field(L,LEN*5);
    const lava=new THREE.Mesh(new THREE.PlaneGeometry(90,1400,4,60),new THREE.ShaderMaterial({uniforms:{tm:U.time,uBend:U.bend,fogC:{value:scene.fog.color},den:{value:k.dens}},vertexShader:'uniform vec2 uBend;varying vec3 w;varying float dz;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;vec4 p=viewMatrix*q;p.xy+=uBend*p.z*p.z;dz=-p.z;gl_Position=projectionMatrix*p;}',
      fragmentShader:'#define OCT 3\n'+NOISE+'uniform float tm,den;uniform vec3 fogC;varying vec3 w;varying float dz;void main(){vec2 p=w.xz*.06;float a=fbm(p+vec2(0.,tm*.25)),b=fbm(p*2.+a*2.2+vec2(tm*.1,tm*.4));float c=smoothstep(.35,.62,b);vec3 k=mix(vec3(1.,.82,.32),vec3(1.,.34,.05),smoothstep(.28,.45,b));k=mix(k,vec3(.16,.04,.05),c);k+=vec3(1.,.5,.1)*pow(1.-abs(b-.42)*5.,3.)*step(abs(b-.42),.2)*.5;gl_FragColor=vec4(mix(k,fogC,1.-exp(-den*den*dz*dz)),1.);}'}));
    lava.rotation.x=-HP;lava.position.y=-22.6;lava.userData.follow=true;lava.frustumCulled=false;W.root.add(lava);
    const sp=[];for(let v=0;v<3;v++){const o=PLACES[1].pillar(v,1);sp.push(o.k.proto(false))}const S=[];for(let i=0;i<14;i++)S.push(put(sp[i%3],(i%2?1:-1)*rnd(27,33),-4,-i*75,rnd(6),rnd(.8,1.3)));field(S,1050)},
  puff:t=>({x:rnd(-1,1)*rnd(60,260),y:rnd(60,120),s:rnd(50,110)}),
  arch(){const k=new Kit(),g=new THREE.TorusGeometry(15,3.6,22,64,Math.PI);warp(g,(x,y,z)=>{const n=f3(x*.2+9,y*.2,z*.2+1)-.5,l=1+n*.24;return[x*l*.98,y*l*1.05,z*(1+n)*1.4]});const pal=C3('#6a6f96','#474a72','#8a90b4');const c=(x,y,z)=>{const s=(y+40+f3(x*.1,y*.1,z*.1)*5)/3.4,i=Math.floor(s);return pal[i%3].clone().lerp(pal[(i+1)%3],Math.pow(s-i,3))};k.add('rock',g,c);for(const s of[1,-1])k.add('rock',warp(new THREE.CylinderGeometry(3.4,6,34,24,18),(x,y,z)=>{const n=1+(f3(x*.2+s,y*.2,z*.2)-.5)*.7;return[x*n,y,z*n]}),c,[15*s,-16.5,0]);return{k,boxes:[[-15,-8,0,3.8,18,4.4],[15,-8,0,3.8,18,4.4],[0,15.4,0,11,3,4.4]]}},
  pillar(v=0,wm){const k=new Kit(),g=new THREE.CylinderGeometry(1,1,1,24,28);warp(g,(x,y,z)=>{const t=y+.5,n=f3(x*1.6+v*5,t*6,z*1.6);const q=(mix(6.4,2.4,t)+Math.pow(t,6)*2.4)*(.62+n*.8);return[x*q,y*44,z*q]});const pal=C3(...(wm?['#9c5a4e','#7c4048','#b07860','#5a3048']:['#6a6f96','#474a72','#8a90b4','#565a84']));k.add('rock',g,(x,y,z)=>{const s=(y+60+f3(x*.1,y*.1,z*.1)*5)/3.2,i=Math.floor(s);return pal[i%4].clone().lerp(pal[(i+1)%4],Math.pow(s-i,3))});return{k,boxes:[[0,-4,0,3.4,26,3.4]]}}},
 {id:'city',sky:{top:'#31468f',mid:'#b8709c',hor:'#ffc07a',low:'#c8788c',lit:'#ffe0c0',shd:'#8a5a94',sunc:'#704020',sun:[-.3,.12,-1],cover:.15,bank:.6,seed:40,dens:.0021,fog:'#eaa48c',sunFog:'#ffd09a',rim:'#ffd0b0',rimI:.25,sunLight:'#ffd8a8',sunI:2,light:[-.6,.55,.55],hemi:.75,ground:'#8a5a90',rays:0,bloom:.5,grade:[1,1,1],puff:.35,seaGlow:'#000',foe:'#c4ff2e',storm:{top:'#1f2948',mid:'#465078',hor:'#98849c',low:'#3a3c5c',lit:'#9a96b4',shd:'#3a3e60'}},
  build(k){
    W.root.add(cloudSea({...k,lit:'#f0b4a4',shd:'#8a5a94'},-52,7));const R=seeded(8),pr=[];
    for(let v=0;v<6;v++){const q=new Kit(),n=2+v%3;let w=9+R()*5,d=9+R()*5,y=0;const base=pick(['#5a5488','#6e5a86','#4c5a8c']);for(let i=0;i<=n;i++){const h=i?14+R()*18:90;const g=box(w,h,d),u=g.attributes.uv,N=g.attributes.normal;for(let j=0;j<u.count;j++){const s=Math.abs(N.getX(j))>.5?d:w;Math.abs(N.getY(j))>.5?u.setXY(j,0,0):u.setXY(j,u.getX(j)*s/16+v*.13,u.getY(j)*h/32+i*.21)}q.add('window',g,base,[0,y+h/2,0]);q.add('metal',box(w+.8,.7,d+.8),'#c89a78',[0,y+h,0]);if(i%2===0)q.add('glow',box(w+1,.22,d+1),['#ffb13d','#ffd98a','#ff8a5a','#ffe9c0'][(v+i)%4],[0,y+h-1.2,0]);y+=h;w*=.72;d*=.72}
      q.add('metal',cyl(.2,.5,16,8),'#8088b8',[0,y+8,0]);q.add('glow',ball(.6,10,8),'#ff3b5c',[0,y+16.4,0]);if(v%2)q.two('glow',box(.24,70,.24),v===1?'#ffd98a':'#ff9a6a',[5,48,5]);pr.push(q.proto(false))}
    const L=[];for(let i=0;i<38;i++){const s=i%2?1:-1,a=i%4<2;L.push(put(pr[i%6],s*(a?rnd(31,42):rnd(56,150)),a?rnd(-118,-96):rnd(-100,-70),-i*22,rnd(-.2,.2),a?rnd(.9,1.1):rnd(1.1,1.7)))}field(L,836);
    const ads=['NOODLES|OPEN LATE','SKY TRAM|EVERY 9 MIN','HARBOR 9|ALL WELCOME','BAKERY|STILL WARM','HOTEL VEGA|ROOMS','KITES|AND REPAIRS'],S=[];
    ads.forEach((t,i)=>{const[a,b]=t.split('|'),c=['#ff4fae','#3fe6ff','#ffe14a','#ff7a3c','#9affc0','#ff5a5a'][i];const T=tex(512,256,(x,w,h)=>{x.fillStyle='#150d30';x.fillRect(0,0,w,h);x.strokeStyle=c;x.lineWidth=10;x.strokeRect(10,10,w-20,h-20);x.textAlign='center';x.fillStyle=c;x.font='400 92px Bangers, Impact, sans-serif';x.fillText(a,w/2,118,w-50);x.fillStyle='#fff';x.font='400 58px Bangers, Impact, sans-serif';x.fillText(b,w/2,200,w-50)});
      const m=new THREE.Mesh(new THREE.PlaneGeometry(22,11),new THREE.MeshBasicMaterial({map:T,toneMapped:false}));m.position.set((i%2?1:-1)*rnd(24,27),rnd(8,24),-i*150-60);m.rotation.y=(i%2?-1:1)*.62;m.userData.base={x:m.position.x,y:m.position.y};W.root.add(m);S.push(m)});field(S,900);
    const car=new Kit();car.add('paint',loft([[-2.2,.7,.4,0,4],[-.6,1,.7,.1,4],[1,1,.6,.05,4],[2.2,.8,.4,0,4]],16),'#6a7ad0');car.add('glow',box(1.4,.14,.1),'#ff3050',[0,.05,2.2]);car.add('glow',box(1.4,.14,.1),'#fff6d0',[0,.05,-2.2]);const cp=car.proto(false);W.cars=[];for(let i=0;i<26;i++){const m=put(cp,(i%2?1:-1)*(i%4<2?22:50),i%4<2?-14:rnd(-10,20),-i*32,i%2?0:Math.PI);W.cars.push(m)}field(W.cars,832)},
  tick(dt){for(const c of W.cars)c.position.z+=(c.userData.base.x>0?-26:26)*dt},
  puff:t=>({x:rnd(-1,1)*rnd(60,240),y:rnd(-44,-20),s:rnd(40,90)}),
  arch(){const k=new Kit(),c=['#ffe9a0','#ff8a3a'];for(const s of[1,-1]){const g=box(5,64,6);k.add('paint',g,'#c8503c',[15.5*s,-14,0]);k.add('glow',box(.3,60,.3),c[0],[12.9*s,-14,3.1])}k.add('paint',box(37,5,7),'#c8503c',[0,18.6,0]);k.add('glow',box(26,.4,.3),c[1],[0,16,3.4]);k.add('glow',box(34,.4,.3),c[0],[0,21,3.4]);return{k,boxes:[[-15.5,-14,0,2.7,32,3.2],[15.5,-14,0,2.7,32,3.2],[0,18.6,0,18,2.6,3.6]]}},
  pillar(){const k=new Kit(),g=box(7,90,7),u=g.attributes.uv,N=g.attributes.normal;for(let j=0;j<u.count;j++)Math.abs(N.getY(j))>.5?u.setXY(j,0,0):u.setXY(j,u.getX(j)*.45,u.getY(j)*2.8);k.add('window',g,'#8a4a5a',[0,-22,0]);k.add('metal',box(8,1,8),'#e0b080',[0,23,0]);for(const y of[-6,8,22])k.add('glow',box(7.5,.35,7.5),'#ffb13d',[0,y,0]);return{k,boxes:[[0,-22,0,3.7,45,3.7]]}}},
 {id:'edge',sky:{top:'#0c1650',mid:'#2a78d4',hor:'#8fc4ea',low:'#5c9cd4',lit:'#f0f7fc',shd:'#6ea2d8',sunc:'#705020',sun:[.45,.42,-1],cover:-.3,bank:.4,seed:60,dens:.0012,fog:'#86bce6',sunFog:'#a4cdea',rim:'#ffffff',rimI:.18,sunLight:'#ffeccc',sunI:2.1,light:[.6,.8,.45],hemi:.5,ground:'#a8c8ec',rays:0,bloom:.35,grade:[1,1,1],puff:.35,stars:.6,neb:'#403a80',foe:'#e0103a',storm:{top:'#1c2a4a',mid:'#486484',hor:'#a0b4c6',low:'#50687f',lit:'#b0c0d0',shd:'#44586f',seaLit:'#93a8bd',seaShd:'#4a6078'}},
  build(k){
    W.root.add(cloudSea({...k,lit:'#a8cef0',shd:'#3f7cc4'},-34,12));const LEN=170,R=seeded(30),pr=[],st=['#f3ead8','#e2d5be','#d8c8ac'],[w1,w2,ms]=C3('#e6c48c','#a87e54','#7fa650');
    const stone=(x,y,z,nx,ny)=>{const n=f3(x*.12,y*.2,z*.12);return ny>.7&&n>.52?ms:w1.clone().lerp(w2,clamp(n*1.5-.3,0,1))};
    for(let v=0;v<2;v++){const q=new Kit();for(const s of[1,-1]){
        /* a bridge on arches, with a broken stretch */
        for(let i=0;i<6;i++){const z=-LEN/2+(i+.5)*LEN/6;if(v&&i===3&&s>0)continue;q.add('rock',cyl(2.1,2.7,34,10),stone,[38*s,-26,z]);q.add('rock',box(5.6,1.4,5.6),stone,[38*s,-9.6,z]);const g=new THREE.TorusGeometry(LEN/12-1.6,1.7,6,14,Math.PI);q.add('rock',g,stone,[38*s,-9.4,z+LEN/12],[0,HP,0],[1,.72,1.5])}
        q.add('rock',box(9,2,v&&s>0?LEN*.42:LEN,1),stone,[38*s,2.4,v&&s>0?-LEN*.29:0]);if(v&&s>0)q.add('rock',box(9,2,LEN*.3),stone,[38*s,2.4,LEN*.35]);
        for(let i=0;i<8;i++){const z=-LEN/2+(i+.5)*LEN/8,h=9+((i+v)%3===2?-4:0);if(v&&s>0&&(i===3||i===4))continue;q.add('rock',cyl(.9,1.1,h,9),stone,[41*s,3.4+h/2,z]);q.add('rock',box(2.7,.8,2.7),stone,[41*s,3.4+h,z]);if(h>8&&i%2)q.add('rock',box(2,1.4,LEN/8),stone,[41*s,13.4,z+LEN/16]);if(i%4===1){q.add('metal',cyl(.2,.2,5,8),'#c8973a',[35*s,6,z]);q.add('glow',ball(.7,12,8),'#ffd98a',[35*s,9,z])}}}
      pr.push(q.proto(false))}
    const L=[];for(let i=0;i<7;i++)L.push(put(pr[i%2],0,0,-i*LEN+60));L.forEach(m=>m.userData.fix=1);field(L,LEN*7);
    const isl=[islandKit(41,13,16,{ruin:1,trees:6}),islandKit(47,9,13,{pine:1,trees:9})].map(q=>q.proto(false)),I=[];for(let i=0;i<10;i++)I.push(put(isl[i%2],(i%2?1:-1)*rnd(75,150),rnd(-22,22),-i*92,rnd(6),rnd(.9,1.7)));field(I,920)},
  puff:t=>{const s=Math.random()<.5?-1:1;return{x:s*rnd(50,220),y:rnd(-30,6),s:rnd(26,70)}},
  arch(){const k=new Kit(),c=(x,y,z)=>lin('#d89a5c').lerp(lin('#94603c'),f3(x*.2,y*.2,z*.2));k.add('rock',tor(15.5,2,14,64),c);k.add('metal',tor(15.5,.55,10,64),'#e8a93a',[0,0,1.9]);k.add('metal',tor(13.6,.3,8,64),'#e8a93a',[0,0,1]);for(let i=0;i<10;i++){const a=i/10*6.283;k.add('rock',box(3,2.8,5),c,[Math.cos(a)*16.6,Math.sin(a)*16.6,0],[0,0,a])}return{k,boxes:[[-15.8,0,0,2.3,9,2.6],[15.8,0,0,2.3,9,2.6],[0,15.8,0,9,2.3,2.6],[0,-15.8,0,9,2.3,2.6],[11.4,11.4,0,2.2,2.2,2.6],[-11.4,11.4,0,2.2,2.2,2.6]]}},
  pillar(){const k=new Kit(),c=(x,y,z)=>lin('#d89a5c').lerp(lin('#8c5838'),f3(x*.3,y*.15,z*.3));k.add('rock',cyl(2.2,2.7,48,20),c);for(const y of[-14,-2,10])k.add('metal',cyl(2.9,2.9,1.3,24),'#d8952a',[0,y,0]);k.add('rock',box(7,2,7),c,[0,24.6,0]);return{k,boxes:[[0,0,0,2.8,25,2.8]]}},slide:1}];
/* ---------- the lighthouse at the end of every mission ---------- */
W.lighthouse=i=>{const L=W.lh||W.buildLighthouse(i);W.lh=null;L.g.visible=true;return W.light=L};
W.buildLighthouse=i=>{
  const k=new Kit(),band=['#d8432e','#e08a2a','#2f6ea8','#c89a2e'][i],[g1,g2,r1,r2]=C3('#58b04e','#a6d868','#9a7a5c','#5f4a44');
  k.add('rock',warp(new THREE.SphereGeometry(1,56,40),(x,y,z)=>{const n=f3(x*2+i,y*3,z*2);return y>0?[x*24*(.8+n*.4),y*2.4,z*24*(.8+n*.4)]:[x*24*(.8+n*.4)*Math.pow(1+y*.94,.6),y*30*(.6+n*.8),z*24*(.8+n*.4)*Math.pow(1+y*.94,.6)]}),(x,y,z,nx,ny)=>ny>.5&&y>-1?g1.clone().lerp(g2,f3(x*.2,0,z*.2)):r1.clone().lerp(r2,Math.sin(y*.9+f3(x*.2,y*.2,z*.2)*6)*.5+.5));
  k.add('matte',loft([[0,7,7],[10,5.8,5.8],[30,4.4,4.4],[46,3.7,3.7]],36),(x,y)=>lin(Math.floor((y+2)/8)%2?band:'#fbf4e4'),[0,1,0],[-HP,0,0]);
  k.add('matte',box(9,7,8),'#fbf4e4',[-10,4,3]);k.add('matte',cone(7.4,4.6,4),band,[-10,9.8,3],[0,Math.PI/4,0]);k.add('glow',box(1.6,1.8,.2),'#ffd98a',[-10,4.4,7.1]);
  k.add('metal',cyl(5.6,5,1,32),'#3a4460',[0,47.4,0]);k.add('metal',tor(5.7,.16,8,40),'#3a4460',[0,50,0],[HP,0,0]);for(let j=0;j<12;j++){const a=j/12*6.283;k.add('metal',cyl(.1,.1,2.6,6),'#3a4460',[Math.cos(a)*5.7,48.8,Math.sin(a)*5.7])}
  for(let j=0;j<8;j++){const a=j/8*6.283;k.add('metal',cyl(.16,.16,6,6),'#3a4460',[Math.cos(a)*3.5,51,Math.sin(a)*3.5])}k.add('metal',cyl(4.3,4.3,.7,32),'#3a4460',[0,54.2,0]);k.add('paint',new THREE.SphereGeometry(4,28,14,0,6.3,0,HP),band,[0,54.4,0]);k.add('metal',cyl(.16,.24,4,8),'#d8a13a',[0,60,0]);
  for(const[x,z,s]of[[14,4,1.2],[11,-8,1],[-15,-7,1.3],[4,13,.9]])for(let j=0;j<3;j++)k.add('matte',cone((1.9-j*.45)*s,2.2*s,9),'#3f8a4e',[x,2.4+(1.4+j*1.3)*s,z]);
  const g=k.proto(false,'lineInk')(),L=new THREE.Group();L.position.y=51;
  const lamp=new THREE.Mesh(ball(2.6,24,16),new THREE.MeshBasicMaterial({color:'#4a5064',toneMapped:false,fog:false}));L.add(lamp);
  const bm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{a:{value:0},uBend:U.bend},vertexShader:'uniform vec2 uBend;varying vec2 u;varying vec3 n,e;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);e=normalize(-p.xyz);p.xy+=uBend*p.z*p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float a;varying vec2 u;varying vec3 n,e;void main(){float f=pow(abs(dot(n,e)),1.5);gl_FragColor=vec4(1.,.95,.72,a*f*pow(1.-u.y,1.3)*.85);}'});
  const bg=new THREE.CylinderGeometry(34,1.8,420,30,1,true);bg.translate(0,210,0);const beams=new THREE.Group();for(const s of[1,-1]){const b=new THREE.Mesh(bg,bm);b.rotation.z=-HP*s;b.frustumCulled=false;b.renderOrder=6;b.material=bm;/* bright at the lamp */beams.add(b)}
  L.add(beams);const halo=new THREE.Mesh(new THREE.PlaneGeometry(70,70),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:bm.uniforms.a,uBend:U.bend},vertexShader:'uniform vec2 uBend;varying vec2 u;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy;p.xy+=uBend*p.z*p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float a;varying vec2 u;void main(){float r=length(u);gl_FragColor=vec4(1.,.96,.78,a*pow(max(0.,1.-r),2.4));}'}));halo.frustumCulled=false;halo.renderOrder=7;L.add(halo);
  g.add(L);W.root.add(g);return W.lh={g,lamp,beams,a:bm.uniforms.a,on:0,d:330};
};
W.storm=0;W.stormTo=0;W.clearing=false;let boltT=4;
W.weather=dt=>{
  W.storm+=clamp(W.stormTo-W.storm,-dt*(W.clearing?.42:1),dt*.09);U.bolt.value=Math.max(0,U.bolt.value-dt*2.2);
  /* soft, far apart flashes. Never a strobe */
  if(W.storm>.6&&!sv.calm&&(boltT-=dt)<0){boltT=rnd(4.5,9);U.bolt.value=.55;SFX.thunder()}
  G.weather(W.storm,W.clearing);const r=sv.calm?0:clamp(W.storm*1.6-.6,0,1);W.sU.rn.value=r*.8;W.sU.fa.value=(W.sU.fa.value+dt*56)%60;
  const L=W.light;if(L){if(L.on){L.on=Math.min(1,L.on+dt*1.1);L.a.value=L.on*(.55+.45*U.storm.value);L.lamp.material.color.set('#4a5064').lerp(cB.set('#fff6d0'),L.on)}L.beams.rotation.y+=dt*.75}
};
/* ---------- streaks: rain, or the rush of wind ---------- */
W.initStreaks=()=>{const n=120,g=new THREE.InstancedBufferGeometry(),p=new THREE.PlaneGeometry(1,1);g.index=p.index;g.setAttribute('position',p.attributes.position);const o=new Float32Array(n*3);for(let i=0;i<n*3;i++)o[i]=Math.random();g.setAttribute('off',new THREE.InstancedBufferAttribute(o,3));g.instanceCount=n;
  W.sU={fa:{value:0},d:{value:0},rn:{value:0},sp:{value:0},tm:U.time,col:{value:raw('#fff')},c:{value:V3()}};
  W.streaks=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:W.sU,vertexShader:'attribute vec3 off;uniform float d,rn,sp,tm,fa;uniform vec3 c;varying float a;void main(){vec3 o=off*vec3(90.,60.,140.);o.z=mod(o.z+d,140.);o.y=mod(o.y-fa,60.);vec3 w=c+vec3(o.x-45.,o.y-30.,o.z-130.);float L=mix(3.+sp*13.,1.2,rn);vec3 dir=normalize(vec3(0.,-rn,mix(1.,.75,rn)));vec4 p=viewMatrix*vec4(w+dir*position.y*L*mix(1.,3.5,rn),1.);p.x+=position.x*mix(.05,.05,rn);a=(1.-abs(position.y*2.))*smoothstep(3.,22.,-p.z)*smoothstep(130.,60.,-p.z);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 col;uniform float sp,rn;varying float a;void main(){gl_FragColor=vec4(col*a*(rn*.4+(1.-rn)*(.03+sp*.3)),1.);}'}));W.streaks.frustumCulled=false;W.streaks.renderOrder=6;scene.add(W.streaks)};
W.rain=v=>{W.sU.rn.value=v};
W.load=i=>{
  if(W.root){scene.remove(W.root);W.root.traverse(o=>{if(o.isMesh&&!Object.values(MAT).includes(o.material)){o.geometry.dispose()}else if(o.isMesh)o.geometry.dispose()})}
  W.root=new THREE.Group();scene.add(W.root);W.fields=[];W.seas=[];W.light=W.lh=null;W.storm=W.stormTo=0;W.clearing=false;U.bolt.value=0;W.obs=[];W.cur=PLACES[i];W.oc={};W.sU.rn.value=0;const k=W.cur.sky;U.bend.value.set(0,0);G.setSky(k);MAT.lineFoe.uniforms.c.value.set(k.foe);MAT.lineRock.uniforms.den.value=k.dens;W.cur.build(k);W.sU.col.value.set('#ffffff');W.clouds.set(k,W.cur.puff);G.weather(0,false);
};
/* obstacles in the flight path. Shape is built once per place and kept */
W.obstacle=(kind,x,y,D,o={})=>{const c=W.oc[kind]||(W.oc[kind]=(()=>{const r=W.cur[kind]();return{mk:r.k.proto(false,'lineRock'),boxes:r.boxes}})());const m=c.mk();m.position.set(x,y,-D);W.root.add(m);const q={m,boxes:c.boxes,x,y,D,sl:o.slide||0,t:rnd(6)};W.obs.push(q);return q};
W.update=(D,dt)=>{
  const cz=-D+30;for(const f of W.fields)for(const m of f.list)if(m.position.z>cz+(m.userData.fix?f.len/f.list.length*.55:40)){m.position.z-=f.len}else if(m.position.z<cz-f.len-60)m.position.z+=f.len;
  for(const c of W.root.children)if(c.userData.follow)c.position.z=(c.geometry.type==='CylinderGeometry'?-560:0)-D-(c.geometry.type==='PlaneGeometry'&&c.rotation.x?600:0);
  for(let i=W.obs.length-1;i>=0;i--){const o=W.obs[i];if(o.sl){o.t+=dt;o.m.position.x=o.x+Math.sin(o.t*.9)*o.sl}{const p=o.m.position.z+D;o.m.visible=p<.6}if(o.m.position.z>cz){W.root.remove(o.m);W.obs.splice(i,1)}}
  W.cur.tick&&W.cur.tick(dt);W.weather(dt);W.sU.d.value=D;W.sU.c.value.copy(camera.position);W.clouds.update(D);
};
