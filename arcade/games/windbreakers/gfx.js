/* The Last Lightkeepers graphics: shader patches, sky, clouds, post effects. three.js r128 */
'use strict';
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),lin=h=>new THREE.Color(h).convertSRGBToLinear(),raw=h=>new THREE.Color(h);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],damp=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
/* a seeded random so islands and towers are the same every time */
const seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const U={bend:{value:new THREE.Vector2()},sunScr:{value:V3(.5,.6,1)},sunFog:{value:raw('#ffd9a0')},res:{value:new THREE.Vector2(1,1)},rim:{value:raw('#88aaff')},time:{value:0},ink:{value:.003},storm:{value:0},stormDir:{value:V3(0,0,1)},bolt:{value:0}};
{
  const S=THREE.ShaderChunk;
  S.common+='\nuniform vec2 uBend;\n';
  /* the whole world curves away from the camera, so straight tracks feel like they turn and climb. Shadows (flat projection) are left alone. */
  S.project_vertex=S.project_vertex.replace('gl_Position =','mvPosition.xy += uBend * mvPosition.z * mvPosition.z * -projectionMatrix[2][3];\n\tgl_Position =');
  S.fog_pars_fragment=S.fog_pars_fragment.replace('#ifdef USE_FOG','#ifdef USE_FOG\n\tuniform vec3 uSunScr;uniform vec3 uSunFog;uniform vec2 uRes;');
  S.fog_fragment=`#ifdef USE_FOG
    float fogFactor=1.0-exp(-fogDensity*fogDensity*fogDepth*fogDepth);
    vec2 sd=(gl_FragCoord.xy/uRes-uSunScr.xy)*vec2(uRes.x/uRes.y,1.0);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,uSunFog,exp(-dot(sd,sd)*3.0)*uSunScr.z),fogFactor);
  #endif`;
  S.emissivemap_pars_fragment+='\nuniform vec3 uRim;\n';
  S.emissivemap_fragment+='\n{float rf=1.0-clamp(dot(normalize(vViewPosition),normal),0.0,1.0);totalEmissiveRadiance+=uRim*rf*rf*rf*(.35+.65*clamp(normal.y,0.,1.));}\n';
  THREE.Material.prototype.onBeforeCompile=function(s){s.uniforms.uBend=U.bend;s.uniforms.uSunScr=U.sunScr;s.uniforms.uSunFog=U.sunFog;s.uniforms.uRes=U.res;s.uniforms.uRim=U.rim};
}
const NOISE=`float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}`;
const G={};
const camera=new THREE.PerspectiveCamera(60,1,1.5,1500),scene=new THREE.Scene();
G.init=canvas=>{
  const r=G.r=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.12;r.shadowMap.enabled=false;r.shadowMap.type=THREE.PCFShadowMap;r.autoClear=true;
  G.gl2=r.capabilities.isWebGL2;G.q=1;
  G.sun=new THREE.DirectionalLight(0xffffff,3);G.sun.castShadow=false;G.sun.shadow.mapSize.set(1024,1024);
  const c=G.sun.shadow.camera;c.left=-42;c.right=42;c.top=42;c.bottom=-42;c.near=1;c.far=260;G.sun.shadow.bias=-.0012;G.sun.shadow.normalBias=.06;
  G.hemi=new THREE.HemisphereLight(0xffffff,0x444444,.5);scene.add(G.sun,G.sun.target,G.hemi);scene.fog=new THREE.FogExp2(0xffffff,.002);
  G.flash=new THREE.PointLight(0xffaa55,0,90,2);scene.add(G.flash);
  G.pm=new THREE.PMREMGenerator(r);
  G.cube=new THREE.WebGLCubeRenderTarget(768,{generateMipmaps:false});G.cube.texture.encoding=THREE.sRGBEncoding;
  G.cubeCam=new THREE.CubeCamera(.1,20,G.cube);
  G.cubeS=new THREE.WebGLCubeRenderTarget(512,{generateMipmaps:false});G.cubeS.texture.encoding=THREE.sRGBEncoding;G.cubeCamS=new THREE.CubeCamera(.1,20,G.cubeS);
  buildSky();buildPost();
  /* two skies, fair and storm. The storm front rolls across, and the lighthouse tears it open again */
  G.dome=new THREE.Mesh(new THREE.BoxGeometry(100,100,100),new THREE.ShaderMaterial({side:THREE.BackSide,depthTest:false,depthWrite:false,fog:false,uniforms:{a:{value:G.cube.texture},b:{value:G.cubeS.texture},s:U.storm,dr:U.stormDir,bt:U.bolt},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=viewMatrix*vec4(position,0.);gl_Position=projectionMatrix*vec4(p.xyz,1.);}',
    fragmentShader:'uniform samplerCube a,b;uniform float s,bt;uniform vec3 dr;varying vec3 d;void main(){vec3 n=normalize(d);vec3 A=textureCube(a,n).rgb,B=textureCube(b,n).rgb;float l=dot(B,vec3(.333));float m=clamp(s*1.9-.45*(dot(n,dr)+1.)+(l-.45)*.5*s*(1.-s),0.,1.);m=smoothstep(0.,1.,m);B+=bt*vec3(.5,.55,.7)*smoothstep(.2,.7,l);gl_FragColor=vec4(mix(A,B,m),1.);}'}));
  G.dome.frustumCulled=false;G.dome.renderOrder=-50;scene.add(G.dome);
};
/* ---------- sky: painted once per place into a cube, so it can be rich and still cost nothing while flying ---------- */
function buildSky(){
  G.skyU={top:{value:raw(0)},mid:{value:raw(0)},hor:{value:raw(0)},low:{value:raw(0)},sunc:{value:raw(0)},lit:{value:raw(0)},shd:{value:raw(0)},neb:{value:raw(0)},sun:{value:V3(0,.2,-1)},cover:{value:.5},bank:{value:1},stars:{value:0},seed:{value:0}};
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:G.skyU,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'#define OCT 7\n'+NOISE+`
  varying vec3 vD;uniform vec3 top,mid,hor,low,sunc,lit,shd,neb,sun;uniform float cover,bank,stars,seed;
  void main(){
    vec3 d=normalize(vD);float y=d.y,s=max(dot(d,sun),0.);
    vec3 c=mix(hor,mid,smoothstep(0.,.3,y));c=mix(c,top,smoothstep(.22,.9,y));c=mix(c,low,smoothstep(0.,-.35,y));
    if(stars>0.){
      vec2 p=vec2(atan(d.x,-d.z),asin(y));float n=fbm(p*2.2+seed),n2=fbm(p*4.+n*2.+9.);
      c+=neb*pow(n*n2*2.6,3.2)*stars*.7;c+=neb.brg*pow(fbm(p*3.+20.)*1.2,7.)*stars*.5;
      for(int k=0;k<3;k++){vec2 g=p*(40.+float(k)*45.);vec2 i=floor(g),f=fract(g)-.5;float h=hs(i+float(k)*7.);vec2 o=(vec2(hs(i+3.),hs(i+9.))-.5)*.7;
        c+=mix(vec3(.7,.85,1.),vec3(1.,.85,.65),hs(i+5.))*smoothstep(.11,.0,length(f-o))*step(.86,h)*(h-.8)*6.*stars*smoothstep(.12,.6,y);}
    }
    c+=sunc*(pow(s,5.)*.10+pow(s,40.)*.22+pow(s,500.)*.6);
    /* thin high cloud */
    if(y>.0){vec2 p=d.xz/(y+.16)*vec2(1.1,.7)+seed;float w=fbm(p*1.4),f=fbm(p*2.3+w*1.8);float a=smoothstep(1.02-cover,1.25-cover*.7,f+w*.35)*smoothstep(.02,.3,y);
      float l=clamp(.55+(f-fbm(p*2.3+w*1.8+sun.xz*.18))*3.,0.,1.);c=mix(c,mix(shd,lit,l)+sunc*pow(s,8.)*.2,a*.75);}
    /* towers of cloud along the horizon, three deep */
    for(int k=0;k<3;k++){float fk=float(k);float az=atan(d.x,-d.z);vec2 q=vec2(az*(2.4+fk*.9)+seed+fk*17.,y*(5.4+fk*1.6));
      float hgt=(.30-.075*fk)*bank*(.35+1.1*ns(vec2(az*(1.7+fk)+seed*2.+fk*5.,fk)));
      float n=fbm(q*1.7),edge=hgt-y+(n-.5)*.24*bank;float a=smoothstep(0.,.035,edge)*smoothstep(-.12,.0,y+.1);
      vec2 so=normalize(vec2(sun.x*1.5+.001,sun.y+.45))*.16;float l=clamp(.5+(n-fbm(q*1.7+so))*3.4+smoothstep(.12,0.,edge)*.45,0.,1.);
      vec3 cc=mix(shd,lit,l);cc+=sunc*pow(s,10.)*smoothstep(.09,0.,edge)*.45;cc=mix(cc,hor,.58-.24*fk);cc=mix(cc,hor,smoothstep(.08,-.02,y)*.7);c=mix(c,cc,a);}
    c+=sunc*smoothstep(.99915,.9996,s)*1.4;
    gl_FragColor=sRGBToLinear(vec4(clamp(c,0.,1.),1.));
    #include <encodings_fragment>
  }`});
  G.skyScene=new THREE.Scene();G.skyScene.add(new THREE.Mesh(new THREE.BoxGeometry(10,10,10),m));
}
G.setSky=k=>{
  for(const n of ['top','mid','hor','low','lit','shd'])G.skyU[n].value.set(k[n]);
  G.skyU.sunc.value.set(k.sunc);G.skyU.neb.value.set(k.neb||'#000');G.skyU.sun.value.set(...k.sun).normalize();G.skyU.cover.value=k.cover;G.skyU.bank.value=k.bank;G.skyU.stars.value=k.stars||0;G.skyU.seed.value=k.seed||0;
  const tm=G.r.toneMapping;G.r.toneMapping=THREE.NoToneMapping;G.cubeCam.update(G.r,G.skyScene);G.r.toneMapping=tm;scene.background=null;
  const st={...k,sunc:'#000000',stars:0,cover:.75,bank:1.25,...k.storm};{const tm2=G.r.toneMapping;G.r.toneMapping=THREE.NoToneMapping;for(const n of ['top','mid','hor','low','lit','shd'])G.skyU[n].value.set(st[n]);G.skyU.sunc.value.set('#000');G.skyU.cover.value=st.cover;G.skyU.bank.value=st.bank;G.skyU.stars.value=0;G.cubeCamS.update(G.r,G.skyScene);G.r.toneMapping=tm2}
  G.k=k;G.st=st;
  if(G.env)G.env.dispose();G.env=G.pm.fromCubemap(G.cube.texture);scene.environment=G.env.texture;
  scene.fog.color.set(k.fog||k.hor);scene.fog.density=k.dens;U.sunFog.value.set(k.sunFog);U.rim.value.set(k.rim).multiplyScalar(k.rimI||.5);
  G.sunDir=V3(...k.sun).normalize();G.sun.color.copy(lin(k.sunLight));G.sun.intensity=k.sunI;G.hemi.color.copy(lin(k.mid));G.hemi.groundColor.copy(lin(k.ground||k.low));G.hemi.intensity=k.hemi;
  G.lightDir=k.light?V3(...k.light).normalize():G.sunDir;G.grade=k.grade||[1,1,1];G.rays=k.rays||0;G.bloom=k.bloom||.7;
};
/* v: 0 fair, 1 full storm */
const cA=new THREE.Color(),cB=new THREE.Color();
const lerpHex=(o,a,b,t)=>o.copy(cA.set(a)).lerp(cB.set(b),t);
G.weather=(v,clear)=>{
  const k=G.k,s=G.st;U.storm.value=v;U.stormDir.value.set(clear?.25:0,clear?.1:0,clear?-1:1).normalize();const f=v*v*(3-2*v),fl=U.bolt.value;
  lerpHex(scene.fog.color,k.fog||k.hor,s.fog||s.hor,f);lerpHex(U.sunFog.value,k.sunFog,s.fog||s.hor,f);scene.fog.density=k.dens*(1+f*.25);
  G.sun.intensity=k.sunI*(1-f*.5)+fl*.8;G.hemi.intensity=k.hemi*(1+f*.35)+fl*.5;G.hemi.color.copy(cA.set(k.mid).lerp(cB.set(s.lit),f)).convertSRGBToLinear();
  for(const n in ENV)MAT[n].envMapIntensity=ENV[n]*(1-f*.4);
  for(const q of W.seas||[]){lerpHex(q.u.a.value,q.a,s.seaLit||s.lit,f);lerpHex(q.u.b.value,q.b,s.seaShd||s.shd,f)}
  if(W.clouds){lerpHex(W.clouds.u.lit.value,k.lit,s.lit,f);lerpHex(W.clouds.u.shd.value,k.shd,s.shd,f);lerpHex(W.clouds.u.sunc.value,k.sunFog,s.hor,f)}
};
const ENV={paint:.95,metal:1.25,matte:.55,rock:.5,glass:1.9,window:.9};
/* ---------- post: glow, light shafts, grade ---------- */
function buildPost(){
  const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
  const mk=(f,u)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,fog:false,toneMapped:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position,1.);}',fragmentShader:'varying vec2 v;'+f});
  const T=()=>({value:null}),P=G.p={
    bright:mk('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i/2)*2.-1.,mod(float(i),2.)*2.-1.);c+=texture2D(t,v+o*px).rgb;}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.955,1.,l)*smoothstep(.72,.98,dot(c,vec3(.3,.5,.2))+(l-min(c.r,min(c.g,c.b)))*.6),1.);}',{t:T(),px:{value:new THREE.Vector2()}}),
    blur:mk('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:T(),d:{value:new THREE.Vector2()}}),
    rays:mk('uniform sampler2D t;uniform vec2 s;void main(){vec2 d=(s-v)/18.;vec2 p=v;vec3 c=vec3(0.);float w=1.;for(int i=0;i<18;i++){p+=d;c+=texture2D(t,p).rgb*w;w*=.92;}gl_FragColor=vec4(c*.03,1.);}',{t:T(),s:{value:new THREE.Vector2()}}),
    out:mk(`uniform sampler2D t,b1,b2,ry;uniform float bl,rs,tm,sp,hurt,asp,wht;uniform vec3 gr;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      void main(){vec2 q=v-.5;float r2=dot(q,q);vec2 ca=q*r2*(sp*.008);
        vec3 c=vec3(texture2D(t,v+ca).r,texture2D(t,v).g,texture2D(t,v-ca).b);
        c+=(texture2D(b1,v).rgb*.38+texture2D(b2,v).rgb*.42)*bl;c+=texture2D(ry,v).rgb*rs;
        float an=atan(q.y,q.x*asp)*40.;float ln=h(vec2(floor(an),floor(tm*22.)));float f=fract(an)-.5;
        c+=vec3(1.)*step(.86,ln)*smoothstep(.5,.0,abs(f))*smoothstep(.10,.42,r2*1.6)*sp*.2;
        c*=gr;vec3 ov=max(c-.72,0.);c=min(c,vec3(.72))+.28*(1.-exp(-ov*6.));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.2);c=mix(c,c*c*(3.-2.*c),.32);
        c*=1.02-r2*.3;c=mix(c,vec3(.95,.12,.1),hurt*smoothstep(.08,.5,r2));c=mix(c,vec3(1.),wht);
        c+=(h(v*913.+fract(tm))-.5)*.008;gl_FragColor=vec4(c,1.);}`,{t:T(),b1:T(),b2:T(),ry:T(),bl:{value:.7},rs:{value:0},tm:U.time,sp:{value:0},hurt:{value:0},asp:{value:1},wht:{value:0},gr:{value:V3(1,1,1)}})};
  G.pScene=new THREE.Scene();G.pMesh=new THREE.Mesh(tri,P.out);G.pMesh.frustumCulled=false;G.pScene.add(G.pMesh);G.pCam=new THREE.Camera();
}
/* The picture is drawn into a hidden buffer and stretched onto the page. The page canvas keeps one size,
   so easing quality down never makes it blink. A pixel budget keeps tablets and big laptops from drowning */
const TOUCH=matchMedia('(pointer:coarse)').matches,QL=[1,.84,.7,.58];
G.lv=0;
G.size=(w,h)=>{
  G.w=w;G.h=h;let pr=Math.min(window.devicePixelRatio||1,2);const cap=TOUCH?1.1e6:1.9e6;pr*=Math.min(1,Math.sqrt(cap/(w*h*pr*pr)));
  G.cw=Math.max(2,Math.round(w*pr));G.ch=Math.max(2,Math.round(h*pr));G.r.setPixelRatio(1);G.r.setSize(G.cw,G.ch,false);
  U.ink.value=2*Math.tan((w<h?74:56)*Math.PI/360)/h;camera.aspect=w/h;G.baseFov=w<h?74:56;G.targets();
};
G.targets=()=>{
  G.q=QL[G.lv];const W=Math.max(2,Math.round(G.cw*G.q)),H=Math.max(2,Math.round(G.ch*G.q));if(G.rt&&G.rt.width===W&&G.rt.height===H)return;
  for(const k of ['rt','a','b','c','d','e'])G[k]&&G[k].dispose();
  const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false},ms=G.gl2&&G.lv<3;
  G.rt=new(ms?THREE.WebGLMultisampleRenderTarget:THREE.WebGLRenderTarget)(W,H,{...o,depthBuffer:true,stencilBuffer:false});if(ms)G.rt.samples=G.lv||W*H>1.3e6?2:4;
  G.rt.texture.encoding=THREE.sRGBEncoding;const t=n=>new THREE.WebGLRenderTarget(Math.max(1,W/n|0),Math.max(1,H/n|0),o);
  G.a=t(4);G.b=t(4);G.c=t(12);G.d=t(12);G.e=t(8);U.res.value.set(W,H);if(G.onLevel)G.onLevel(G.lv);
};
const pass=(m,to)=>{G.pMesh.material=m;G.r.setRenderTarget(to);G.r.render(G.pScene,G.pCam)};
const _s=V3();
G.render=()=>{
  const r=G.r,P=G.p;
  _s.copy(G.sunDir).multiplyScalar(500).add(camera.position).project(camera);const vis=_s.z<1&&G.sunDir.dot(camera.getWorldDirection(V3()))>0;
  U.sunScr.value.set(_s.x*.5+.5,_s.y*.5+.5,vis?1:0);
  r.setRenderTarget(G.rt);r.render(scene,camera);
  P.bright.uniforms.t.value=G.rt.texture;P.bright.uniforms.px.value.set(1/G.rt.width,1/G.rt.height);pass(P.bright,G.a);
  const bl=(s,d,x,y)=>{P.blur.uniforms.t.value=s.texture;P.blur.uniforms.d.value.set(x,y);pass(P.blur,d)};
  bl(G.a,G.b,1/G.a.width,0);bl(G.b,G.a,0,1/G.a.height);bl(G.a,G.c,1.6/G.c.width,0);bl(G.c,G.d,0,1.6/G.c.height);
  const o=P.out.uniforms,ry=vis&&G.rays?G.rays:0;if(ry){P.rays.uniforms.t.value=G.a.texture;P.rays.uniforms.s.value.set(U.sunScr.value.x,U.sunScr.value.y);pass(P.rays,G.e)}
  o.t.value=G.rt.texture;o.b1.value=G.a.texture;o.b2.value=G.d.texture;o.ry.value=G.e.texture;o.rs.value=ry;o.bl.value=G.bloom;o.asp.value=G.w/G.h;o.gr.value.set(...G.grade);pass(P.out,null);
};
/* ---------- textures drawn in code ---------- */
const tex=(w,h,f,o={})=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=o.lin?THREE.LinearEncoding:THREE.sRGBEncoding;if(o.rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...o.rep)}t.anisotropy=4;return t};
/* ---------- soft cloud puffs ---------- */
class Clouds{
  constructor(n){
    this.n=n;const R=seeded(7);
    const t=tex(1024,1024,(x,w)=>{for(let v=0;v<4;v++){const ox=(v%2)*512,oy=(v>>1)*512;x.save();x.beginPath();x.rect(ox,oy,512,512);x.clip();
      const blobs=[];for(let i=0;i<46;i++){const a=R()*6.28,d=Math.sqrt(R())*118;blobs.push([ox+256+Math.cos(a)*d*1.35,oy+282+Math.sin(a)*d*.62-(1-Math.abs(Math.cos(a)*d)/140)*34,34+R()*50])}
      blobs.sort((a,b)=>a[1]-b[1]);
      for(const[a,b,r]of blobs){const g=x.createRadialGradient(a,b,0,a,b,r);const lum=clamp(255-(b-oy-190)*.72,96,255)|0;g.addColorStop(0,`rgba(${lum},${lum},${lum},.5)`);g.addColorStop(.6,`rgba(${lum},${lum},${lum},.24)`);g.addColorStop(1,`rgba(${lum},${lum},${lum},0)`);x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}
      x.restore()}},{lin:1});
    const g=new THREE.InstancedBufferGeometry();g.index=new THREE.PlaneGeometry(1,1).index;g.setAttribute('position',new THREE.PlaneGeometry(1,1).attributes.position);g.setAttribute('uv',new THREE.PlaneGeometry(1,1).attributes.uv);
    this.off=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);this.dat=new THREE.InstancedBufferAttribute(new Float32Array(n*2),2);this.off.setUsage(THREE.DynamicDrawUsage);this.dat.setUsage(THREE.DynamicDrawUsage);g.setAttribute('off',this.off);g.setAttribute('dat',this.dat);g.instanceCount=n;
    this.u={t:{value:t},lit:{value:raw('#fff')},shd:{value:raw('#99a')},fogC:{value:scene.fog.color},den:{value:.002},sunc:{value:raw('#fff')},al:{value:.85},uBend:U.bend,uSunScr:U.sunScr,uRes:U.res};
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:this.u,vertexShader:`attribute vec4 off;attribute vec2 dat;uniform vec2 uBend;varying vec2 u;varying float dz;
      void main(){vec4 p=modelViewMatrix*vec4(off.xyz,1.);float c=cos(dat.y),s=sin(dat.y);p.xy+=mat2(c,s,-s,c)*(position.xy*vec2(1.5,1.))*off.w;p.xy+=uBend*p.z*p.z;dz=-p.z;
      u=(uv+vec2(mod(dat.x,2.),floor(dat.x*.5)))*.5;gl_Position=projectionMatrix*p;}`,
      fragmentShader:`uniform sampler2D t;uniform vec3 lit,shd,fogC,sunc,uSunScr;uniform vec2 uRes;uniform float den,al;varying vec2 u;varying float dz;
      void main(){vec4 c=texture2D(t,u);float l=c.a>0.?c.r:0.;vec2 sd=(gl_FragCoord.xy/uRes-uSunScr.xy)*vec2(uRes.x/uRes.y,1.);float g=exp(-dot(sd,sd)*3.)*uSunScr.z;
      vec3 k=mix(shd,lit,smoothstep(.35,.95,l))+sunc*g*(1.-c.a)*.22;float f=1.-exp(-den*den*dz*dz);k=mix(k,mix(fogC,sunc,g*.8),f);
      float a=smoothstep(.02,.75,c.a)*al*smoothstep(4.,60.,dz)*(1.-smoothstep(500.,900.,dz)*.4);gl_FragColor=vec4(k,a);}`});
    this.m=new THREE.Mesh(g,m);this.m.frustumCulled=false;this.m.renderOrder=5;this.p=[];scene.add(this.m);
  }
  set(k,place){this.place=place;this.u.lit.value.set(k.lit);this.u.shd.value.set(k.shd);this.u.sunc.value.set(k.sunFog);this.u.den.value=k.dens;this.u.al.value=k.puff??.85;this.m.visible=(k.puff??.85)>0;this.p=[];for(let i=0;i<this.n;i++){const c=place(i/this.n);c.z=-900*i/this.n+20;c.v=i%4;c.k=(i*37)%this.n;c.r=rnd(-.25,.25);this.p.push(c)}this.f=0}
  thin(l){this.lim=this.n*[1,.8,.6,.45][l]|0;this.f=0}
  update(D){
    const camZ=-D+20;for(const c of this.p)if(c.z>camZ){const q=this.place(Math.random());c.x=q.x;c.y=q.y;c.s=q.s;c.z-=920;this.f=0}
    if(this.f++%12)return;this.p.sort((a,b)=>a.z-b.z);let i=0;for(const c of this.p){if(c.k>=(this.lim||this.n))continue;this.off.setXYZW(i,c.x,c.y,c.z,c.s);this.dat.setXY(i++,c.v,c.r)}this.m.geometry.instanceCount=i;this.off.needsUpdate=this.dat.needsUpdate=true;
  }
}
/* ---------- sea of cloud (or fog, or dust) far below ---------- */
let seaT=null;
function seaTex(){
  if(seaT)return seaT;const n=256,P=8,R=seeded(5),lat=[],H=new Float32Array(n*n);
  for(let o=0;o<5;o++){const p=P<<o,a=new Float32Array(p*p);for(let i=0;i<p*p;i++)a[i]=R();lat.push([p,a])}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0,a=.5;for(let o=0;o<5;o++){const[p,L]=lat[o],u=x/n*p,v=y/n*p,i=u|0,j=v|0;let f=u-i,g=v-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const i1=(i+1)%p,j1=(j+1)%p,q=mix(mix(L[j*p+i],L[j*p+i1],f),mix(L[j1*p+i],L[j1*p+i1],f),g)*2-1;s+=a*(1-q*q);a*=.5}H[y*n+x]=s}
  const D=new Uint8Array(n*n*4),k=.4;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const h=H[y*n+x],dx=h-H[y*n+(x+2)%n],dz=h-H[((y+2)%n)*n+x],o=(y*n+x)*4;D[o]=clamp(127.5+dx/k*127.5,0,255);D[o+1]=clamp(127.5+dz/k*127.5,0,255);D[o+2]=clamp(h*255,0,255);D[o+3]=255}
  seaT=new THREE.DataTexture(D,n,n,THREE.RGBAFormat);seaT.wrapS=seaT.wrapT=THREE.RepeatWrapping;seaT.magFilter=THREE.LinearFilter;seaT.minFilter=THREE.LinearMipmapLinearFilter;seaT.generateMipmaps=true;seaT.anisotropy=4;seaT.needsUpdate=true;return seaT;
}
function cloudSea(k,y,amp=9,seg=64){
  const g=new THREE.PlaneGeometry(1500,1100,seg,seg);g.rotateX(-Math.PI/2);g.translate(0,0,-440);
  const u={h:{value:seaTex()},a:{value:raw(k.lit)},b:{value:raw(k.shd)},fogC:{value:scene.fog.color},den:{value:k.dens*.85},sunc:{value:raw(k.sunFog)},ld:{value:G.lightDir},ampl:{value:amp},gl:{value:raw(k.seaGlow||'#000')},tm:U.time,uBend:U.bend,uSunScr:U.sunScr,uRes:U.res};
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:u,vertexShader:`uniform sampler2D h;uniform vec2 uBend;uniform float ampl,tm;varying vec3 w;varying float dz;
    void main(){vec4 q=modelMatrix*vec4(position,1.);q.y+=(texture2D(h,(q.xz*.012+tm*.01)*.125).b-.5)*ampl*2.6;w=q.xyz;vec4 p=viewMatrix*q;p.xy+=uBend*p.z*p.z;dz=-p.z;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`uniform sampler2D h;uniform vec3 a,b,fogC,sunc,ld,uSunScr,gl;uniform vec2 uRes;uniform float den,tm;varying vec3 w;varying float dz;
    void main(){vec2 p=(w.xz*.012+tm*.01)*.125;vec3 t=texture2D(h,p).rgb,t2=texture2D(h,p.yx*2.7+.37).rgb;float e=mix(t.b,t2.b,.25);vec2 d=(t.rg-.5)*.8+(t2.rg-.5)*.3;vec3 n=normalize(vec3(d.x,.085,d.y));
      float l=clamp(dot(n,normalize(ld+vec3(0.,.25,0.)))*.8+.25,0.,1.);l=mix(l,e,.4);vec3 c=mix(b,a,smoothstep(.2,1.,l));c+=gl*smoothstep(.55,.2,e);
      vec2 sd=(gl_FragCoord.xy/uRes-uSunScr.xy)*vec2(uRes.x/uRes.y,1.);float g=exp(-dot(sd,sd)*3.)*uSunScr.z;c+=sunc*g*pow(l,3.)*.14;
      float f=1.-exp(-den*den*dz*dz);gl_FragColor=vec4(mix(c,mix(fogC,sunc,g),f),1.);}`}));
  m.position.y=y;m.frustumCulled=false;m.userData.follow=true;(W.seas=W.seas||[]).push({u,a:k.lit,b:k.shd});return m;
}
