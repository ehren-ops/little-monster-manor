/* The Last Lightkeepers effects: bursts, shots, trails, comic words */
'use strict';
const FX={};
FX.init=()=>{
  const N=FX.N=640,g=new THREE.InstancedBufferGeometry(),p=new THREE.PlaneGeometry(1,1);g.index=p.index;g.setAttribute('position',p.attributes.position);
  const at=(n,s)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(N*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a};FX.a={o:at('o',3),v:at('v',3),d:at('d',4),c:at('c',3)};for(let i=0;i<N;i++)FX.a.d.setXYZW(i,-99,.1,0,0);g.instanceCount=N;FX.i=0;FX.t={value:0};
  FX.mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{tm:FX.t,uBend:U.bend},
    vertexShader:`attribute vec3 o,v,c;attribute vec4 d;uniform float tm;uniform vec2 uBend;varying vec2 u;varying vec4 k;varying float ty,sd;
    void main(){float t=(tm-d.x)/d.y;ty=d.w;u=position.xy*2.;sd=fract(d.x*7.31+o.x);if(t<0.||t>1.){gl_Position=vec4(9.,9.,9.,1.);return;}
      float T=tm-d.x,dr=ty<.5?1.4:2.4;vec3 w=o+v*(1.-exp(-dr*T))/dr;if(ty>.5&&ty<1.5)w.y+=T*T*1.5;if(ty<.5)w.y-=T*T*5.;
      vec4 p=viewMatrix*vec4(w,1.);float s=d.z;vec2 q=position.xy;
      if(ty<.5){vec3 vv=(viewMatrix*vec4(v,0.)).xyz;vec2 dd=normalize(vv.xy+.0001);float L=min(length(vv.xy)*.05*(1.-t),2.4)+.6;q=dd*q.x*s*L*2.+vec2(-dd.y,dd.x)*q.y*s*.5;p.xy+=q;}
      else{if(ty<1.5)s*=.45+t*1.5;else if(ty<2.5)s*=pow(t,.45);else s*=1.-t*.4;float a=sd*6.28+T*(sd-.5)*1.6;p.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*q*s;}
      p.xy+=uBend*p.z*p.z;k=vec4(c,t);gl_Position=projectionMatrix*p;}`,
    fragmentShader:'#define OCT 2\n'+NOISE+`varying vec2 u;varying vec4 k;varying float ty,sd;void main(){float r=length(u),t=k.w;
      if(ty<.5){float a=smoothstep(1.,.0,abs(u.x))*smoothstep(1.,.1,abs(u.y))*(1.-t);gl_FragColor=vec4(mix(k.rgb,vec3(1.),a*.6)*a*1.5,a*.2);}
      else if(ty<1.5){float n=fbm(u*1.7+sd*20.+t*.7);float b=smoothstep(1.,.25,r+n*.75-.18+t*.35);float h=clamp(1.5-t*3.2-r*.5+n*.5,0.,1.);vec3 f=mix(k.rgb*.9,vec3(1.,.93,.65),smoothstep(.45,1.,h));vec3 sm=mix(vec3(.16,.13,.2),vec3(.55,.5,.58),n+u.y*.25);vec3 c=mix(sm,f*1.25,smoothstep(.02,.35,h));float a=b*(1.-smoothstep(.55,1.,t));gl_FragColor=vec4(c*a,a*mix(.75,.35,h));}
      else if(ty<2.5){float a=smoothstep(.62,.93,r)*smoothstep(1.,.95,r)*(1.-t)*(1.-t);gl_FragColor=vec4(k.rgb*a*1.5,a*.3);}
      else{float a=pow(max(0.,1.-r),2.)*(1.-t);gl_FragColor=vec4(mix(k.rgb,vec3(1.),a*.5)*a,a*.5);}}`}));
  FX.mesh.frustumCulled=false;FX.mesh.renderOrder=8;scene.add(FX.mesh);
  /* shots */
  const sg=new THREE.SphereGeometry(1,8,6);const im=(geo,n,col)=>{const m=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color:col,toneMapped:false,fog:false,side:col==='#17102b'?THREE.BackSide:THREE.FrontSide}),n);m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.renderOrder=7;scene.add(m);return m};
  FX.ps=im(sg,90,'#fff6c8');FX.pg=im(sg,90,'#17102b');FX.es=im(sg,160,'#ff2f6d');FX.eg=im(sg,160,'#17102b');FX.ec=im(sg,160,'#fff');FX.ec.renderOrder=8;
  /* bolts */
  const bg=M.items.bolt().geos();FX.bolts=Object.keys(bg).map(k=>{const m=new THREE.InstancedMesh(bg[k],MAT[k],110);m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);return m});
  /* comic words */
  FX.words=['POW!','KABOOM!','ZAP!','BONK!','FWOOSH!','CRUNCH!','SPLAT!','WHAM!'].map((w,i)=>{const col=['#ffd23f','#ff5a3c','#5ff0ff','#ff8ad0','#b6f03c','#ffb14d','#c9a4ff','#ffd23f'][i];const t=tex(512,256,(x,W,H)=>{x.translate(W/2,H/2);x.beginPath();for(let k=0;k<28;k++){const a=k/28*6.283,r=k%2?1:.74+((k*37)%10)*.012;x.lineTo(Math.cos(a)*236*r,Math.sin(a)*112*r)}x.closePath();x.fillStyle='#fff';x.strokeStyle=INK;x.lineWidth=14;x.lineJoin='round';x.stroke();x.fill();x.rotate(-.09);x.font='400 104px Bangers, Impact, sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=22;x.strokeText(w,0,8,380);x.fillStyle=col;x.fillText(w,0,8,380)});
    return new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false})});
  FX.wp=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(2,1),FX.words[0]);m.visible=false;m.renderOrder=20;scene.add(m);FX.wp.push({m,t:9})}FX.wi=0;
  /* lights that ripple out */
  FX.shield=new THREE.Mesh(new THREE.SphereGeometry(1,36,24),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{a:{value:0},c:{value:raw('#7fe9ff')},tm:U.time,uBend:U.bend},vertexShader:'uniform vec2 uBend;varying vec3 n,e,p0;void main(){p0=position;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);e=normalize(-p.xyz);p.xy+=uBend*p.z*p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float a,tm;uniform vec3 c;varying vec3 n,e,p0;void main(){float f=pow(1.-abs(dot(n,e)),2.2);float h=.5+.5*sin(p0.y*26.-tm*14.);gl_FragColor=vec4(c*(f*1.3+h*.12)*a,1.);}'}));FX.shield.renderOrder=9;scene.add(FX.shield);
};
FX.add=(x,y,z,vx,vy,vz,life,size,type,col)=>{const i=FX.i=(FX.i+1)%FX.N,a=FX.a;a.o.setXYZ(i,x,y,z);a.v.setXYZ(i,vx,vy,vz);a.d.setXYZW(i,FX.t.value,life,size,type);const c=typeof col==='string'?(FX._c=FX._c||{})[col]||(FX._c[col]=raw(col)):col;a.c.setXYZ(i,c.r,c.g,c.b);FX.dirty=true};
/* smoke is the costly part of a blast. When many things pop at once, each one makes a little less of it */
FX.puff=1;
FX.burst=(x,y,z,s=1,col='#ff8a2a',vz=0)=>{if(FX.calm)s=Math.min(s,1.6)*.5;const nS=Math.min(16,5+s*4)*FX.puff*(G.lv>1?.6:1);FX.puff=Math.max(.3,FX.puff-.16*Math.min(s,2.5));for(let i=0;i<nS;i++)FX.add(x+rnd(-.6,.6)*s,y+rnd(-.6,.6)*s,z+rnd(-.6,.6)*s,rnd(-7,7)*s,rnd(-5,8)*s,vz+rnd(-6,6)*s,rnd(.55,1.1)*(1+s*.12),rnd(2,3.6)*s,1,col);for(let i=0;i<Math.min(30,8+s*7);i++){const a=rnd(6.28),q=rnd(10,34)*Math.sqrt(s);FX.add(x,y,z,Math.cos(a)*q,Math.sin(a)*q,vz+rnd(-12,12),rnd(.35,.9),rnd(.3,.62)*Math.sqrt(s),0,i%3?col:'#fff2b0')}FX.add(x,y,z,0,0,vz,.22,4.5*s,3,col);FX.add(x,y,z,0,0,vz,.45,8*s,2,col)};
FX.spark=(x,y,z,col,n=5,vz=0)=>{if(FX.calm)n=Math.min(n,2);for(let i=0;i<n;i++){const a=rnd(6.28),q=rnd(5,18);FX.add(x,y,z,Math.cos(a)*q,Math.sin(a)*q,vz+rnd(4,18),rnd(.15,.4),rnd(.2,.42),0,col)}FX.add(x,y,z,0,0,vz,.12,1.5,3,col)};
FX.word=(i,x,y,z,s=5)=>{if(FX.calm){if(Math.random()<.6)return;s*=.7}const w=FX.wp[FX.wi=(FX.wi+1)%FX.wp.length];w.m.material=FX.words[i];w.x=x;w.y=y;w.z=z;w.s=s;w.t=0;w.r=rnd(-.22,.22);w.m.visible=true};
/* wing trails */
class Trail{constructor(col,n=22,w=.1){this.n=n;this.w=w;this.p=[];const g=this.g=new THREE.BufferGeometry();this.pos=new THREE.BufferAttribute(new Float32Array(n*6),3);this.al=new THREE.BufferAttribute(new Float32Array(n*2),1);g.setAttribute('position',this.pos);g.setAttribute('al',this.al);const I=[];for(let i=0;i<n-1;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(I);this.u={c:{value:raw(col)},a:{value:0},uBend:U.bend};this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:this.u,vertexShader:'attribute float al;uniform vec2 uBend;varying float k;void main(){k=al;vec4 p=viewMatrix*vec4(position,1.);p.xy+=uBend*p.z*p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 c;uniform float a;varying float k;void main(){gl_FragColor=vec4(c*k*k*a,1.);}'}));this.m.frustumCulled=false;this.m.renderOrder=6;scene.add(this.m)}
  push(x,y,z,a){this.p.unshift([x,y,z]);if(this.p.length>this.n)this.p.pop();this.u.a.value=a;const L=this.p.length-1;for(let i=0;i<this.n;i++){const q=this.p[Math.min(i,L)],k=1-i/this.n,w=this.w*k;this.pos.setXYZ(i*2,q[0]-w,q[1],q[2]);this.pos.setXYZ(i*2+1,q[0]+w,q[1],q[2]);this.al.setX(i*2,k);this.al.setX(i*2+1,k)}this.pos.needsUpdate=this.al.needsUpdate=true}
  clear(){this.p=[];this.u.a.value=0}kill(){scene.remove(this.m);this.g.dispose()}}
FX.update=dt=>{FX.t.value+=dt;FX.puff=Math.min(1,FX.puff+dt*.9);if(FX.dirty){for(const k in FX.a)FX.a[k].needsUpdate=true;FX.dirty=false}
  for(const w of FX.wp)if(w.m.visible){w.t+=dt;const k=w.t/.75;if(k>1){w.m.visible=false;continue}const s=w.s*(k<.18?k/.18*1.25:k<.3?1.25-(k-.18)*2:1)*(k>.75?(1-k)*4:1);w.m.position.set(w.x,w.y+k*2.4,w.z-FX.D);w.m.quaternion.copy(camera.quaternion);w.m.rotateZ(w.r);w.m.scale.setScalar(Math.max(.01,s))}};
const _mm=new THREE.Matrix4(),_qq=new THREE.Quaternion(),_p=V3(),_v=V3(),_z=V3(0,0,1);
FX.shots=(pl,en,D)=>{const put=(m,i,b,sx,sz)=>{_p.set(b.x,b.y,b.z-D);_v.set(b.vx,b.vy,b.vz).normalize();_qq.setFromUnitVectors(_z,_v);_mm.compose(_p,_qq,_s.set(sx,sx,sz));m.setMatrixAt(i,_mm)};
  pl.forEach((b,i)=>{put(FX.ps,i,b,.24*b.s,1.7*b.s);put(FX.pg,i,b,.4*b.s,1.95*b.s)});en.forEach((b,i)=>{const w=1+Math.sin(U.time.value*20+i)*.12;const k=1.05*b.s*w;put(FX.es,i,b,k,k);put(FX.eg,i,b,k*1.3,k*1.3);{const z=b.z;b.z+=k*.8;put(FX.ec,i,b,k*.4,k*.25);b.z=z}});FX.ps.count=FX.pg.count=pl.length;FX.es.count=FX.eg.count=FX.ec.count=en.length;for(const m of[FX.ps,FX.pg,FX.es,FX.eg,FX.ec])if(m.count)m.instanceMatrix.needsUpdate=true};
