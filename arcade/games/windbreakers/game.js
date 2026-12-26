/* The Last Lightkeepers flight: ship, foes, bosses, camera */
'use strict';
const $=i=>document.getElementById(i);
const SAVE='windbreakers-1'/* kept so progress carries over */;
const sv=Object.assign({pilot:'june',bolts:0,up:{guns:0,hull:0,jets:0,spec:0,mag:0},xp:{june:0,brick:0,pip:0,ink:0},perks:{june:[],brick:[],pip:[],ink:[]},open:0,stars:{},best:{},diff:1,auto:true,snd:true,seen:{},calm:false,inv:false},(()=>{try{return JSON.parse(localStorage.getItem(SAVE))||{}}catch(e){return{}}})());
const store=()=>{try{localStorage.setItem(SAVE,JSON.stringify(sv))}catch(e){}};
const DIFF=[{n:'Fair winds',dmg:.5,hp:.75,fire:.65,help:9},{n:'Rough air',dmg:1,hp:1,fire:1,help:6},{n:'Full gale',dmg:1.6,hp:1.35,fire:1.45,help:3.5}];
/* Calm skies: slower, softer and impossible to fail. For younger pilots, or anyone who wants a quiet flight */
const setCalm=v=>{sv.calm=v;FX.calm=v;document.body.classList.toggle('calm',v);store();if(A.sfx)A.sfx.gain.value=v?.3:.62};
const lvl=id=>{let l=1;while(l<8&&sv.xp[id]>=XPAT[l])l++;return l};
let mode='title',P=null,ship=null,friend=null,mi=0,D=0,V=62,foes=[],pl=[],en=[],items=[],bolts=[],boss=null,beats=[],talkI=0,shake=0,slow=1,slowT=0,flashT=0,T=0,endT=0,run=null,beams=[],lastTalk=-9,saucy=0;
const inp={x:0,y:0,fire:false,boost:false,brake:false,dx:0,dy:0};
const perk=n=>sv.perks[sv.pilot].includes(n);
const BX=()=>G.w<G.h?10.5:15.5,BY=[1.5,19.5];
/* ---------- ship ---------- */
const flameGeo=()=>{const g=new THREE.CylinderGeometry(1,.02,1,16,8,true);g.rotateX(-HP);g.translate(0,0,.5);return g};
function makeShip(id){
  const g=new THREE.Group(),body=M.get('ships',id);g.add(body);g.body=body;g.fl=[];const c={june:'#4fe8ff',brick:'#ff9a3a',pip:'#b48aff',ink:'#c2ff4a'}[id];
  g.fm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{c:{value:raw(c)},tm:U.time,p:{value:1},uBend:U.bend},vertexShader:'uniform vec2 uBend;varying vec2 u;varying float f;void main(){u=uv;vec3 n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);f=abs(dot(n,normalize(-p.xyz)));p.xy+=uBend*p.z*p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'#define OCT 2\n'+NOISE+'uniform vec3 c;uniform float tm,p;varying vec2 u;varying float f;void main(){float z=u.y,n=fbm(vec2(u.x*8.,(1.-z)*5.-tm*16.));float a=pow(z,1.6)*(.55+n*.8)*f;gl_FragColor=vec4(mix(c,vec3(1.),pow(z,5.)*.8)*a*1.7*p,1.);}'});
  for(const[x,y,z,r]of M.flames[id]){const m=new THREE.Mesh(flameGeo(),g.fm);m.position.set(x,y,z-.1);m.r=r;m.renderOrder=6;body.add(m);g.fl.push(m)}
  g.tr=[new Trail(c),new Trail(c)];g.pid=id;g.c=c;scene.add(g);return g;
}
const killShip=s=>{if(!s)return;scene.remove(s);s.tr.forEach(t=>t.kill())};
function flames(s,k){for(const m of s.fl)m.scale.set(m.r,m.r,(1.6+k*2.6)*(m.r*1.7+.25)*(1+Math.sin(T*50+m.position.x)*.09))}
/* ---------- start and stop ---------- */
function clearAll(){for(const f of foes)scene.remove(f.m);for(const i of items)scene.remove(i.m);if(boss)scene.remove(boss.m);for(const b of beams)scene.remove(b.m);foes=[];items=[];bolts=[];pl=[];en=[];beams=[];boss=null;G.flash.intensity=0}
function begin(i){
  clearAll();mi=i;if(W.cur!==PLACES[i])W.load(i);else{W.obs.forEach(o=>W.root.remove(o.m));W.obs=[];if(W.light){W.root.remove(W.light.g);W.light=null}W.storm=W.stormTo=0;W.clearing=false}
  D=0;T=0;endT=0;killShip(ship);killShip(friend);ship=makeShip(sv.pilot);ship.scale.setScalar(.78);friend=makeShip(FRIENDS[sv.pilot]);friend.life=7;friend.x=-13;friend.y=12;friend.z=-24;friend.body.scale.setScalar(.92);
  const st=CREW[sv.pilot].st,hp=(100+sv.up.hull*22)*(.7+st[1]*.1);
  P={x:0,y:9,tx:0,ty:9,vx:0,vy:0,hp,max:hp,sp:perk('charged')?100:25,roll:0,rollD:1,rollCd:0,inv:2,fire:0,boost:100,bst:0,z:0,pw:0,combo:0,comboT:0,life2:perk('wind2'),bank:0,pitch:0,yaw:0,ax:0,ay:9,ink:0,dmg:(.72+st[0]*.09)*(1+sv.up.guns*.22),spd:(.72+st[2]*.09)*(1+sv.up.jets*.1)};
  run={kills:0,total:0,bolts:0,jars:0,rings:0,hits:0,xp:0};beats=plan(i);talkI=0;lastTalk=-9;slow=1;mode='fly';shake=0;camera.position.set(0,14,18);A.play(sv.calm?4:i,false);hud(true);radioClear();
}
/* ---------- the four things worth grabbing. Each has one color, used on the model, its glow and its marker ---------- */
const AURA={ring:'#3fe6ff',heart:'#25f07c',power:'#ff3fd4',jar:'#fff0a0'};
const PICK={ring:{n:'WIND RING',d:'Mends shields and charges your Special'},heart:{n:'REPAIR',d:'A big shield fix'},power:{n:'DOUBLE BLASTERS',d:'14 seconds of extra fire'},jar:{n:'LAMP LENS',d:'Find all 3 for a star'}};
/* ---------- what happens when ---------- */
const PLANS=[
 'bolts vee:drone:3 ring bolts swirl:drone:4 arch+ring dive:dart:3 bolts vee:drone:5 pillars+jar heart line:drone:4 arch bagger:1 bolts dive:dart:4 ring mines+jar swirl:drone:5 arch+bolts vee:dart:3 pillars power bagger:2+jar line:dart:5 heart',
 'bolts vee:drone:5 pillars+ring dive:dart:4 arch+bolts turrets bagger:1 pillars+jar swirl:dart:4 heart arch+ring mines line:drone:6 pillars+bolts bagger:2 power dive:dart:5 arch+jar turrets vee:dart:5 ring mines+bolts pillars swirl:drone:6 arch+jar bagger:2 heart',
 'bolts swirl:drone:5 arch+ring pillars dive:dart:5 bolts vee:dart:5 mines+jar arch bagger:2 heart turrets line:dart:6 pillars+ring power swirl:dart:6 arch+bolts dive:dart:6 pillars+jar mines bagger:3 arch+ring vee:dart:7 pillars+bolts swirl:drone:7 jar+line:drone:6 heart',
 'bolts dive:dart:5 arch+ring turrets pillars vee:dart:7 mines arch+bolts bagger:2 power swirl:dart:6 pillars+jar turrets+ring dive:dart:7 arch bagger:3 heart pillars+mines line:dart:7 arch+jar vee:drone:8 turrets+bolts swirl:dart:8 arch+pillars bagger:3 ring+jar dive:dart:8 heart'];
const CALM='bolts vee:drone:2 ring bolts swirl:drone:3 arch+ring bolts line:drone:3 bolts+jar heart bagger:1 bolts ring vee:drone:3 bolts+jar pillars+ring swirl:drone:3 bolts line:drone:3 bolts+jar heart bolts';
function plan(i){const L=(sv.calm?CALM:PLANS[i]).split(' '),n=L.length,len=MISSIONS[i].len;return L.map((s,k)=>({d:260+(len-520)*k/(n-1),s,far:0,near:0}))}
function item(type,x,y,d){const m=M.get('items',type);m.scale.setScalar(type==='ring'?1.1:1.45);m.add(M.aura(AURA[type],type==='ring'?5.6:4.2));m.position.set(x,y,-d);scene.add(m);items.push({type,x,y,d,m,t:rnd(6)})}
function boltLine(d,x,y,n=9){const s=rnd(-1,1),c=rnd(-1,1);for(let i=0;i<n;i++)bolts.push({x:clamp(x+Math.sin(i*.5)*4*s,-BX(),BX()),y:clamp(y+Math.sin(i*.42+1)*3*c,2,18),d:d+i*7,t:i*.3})}
function far(b){ /* fixed things, placed long before you reach them */
  for(const p of b.s.split('+')){const[k,a,n]=p.split(':');const d=b.d,rx=()=>rnd(-BX()*.7,BX()*.7),ry=()=>rnd(4,16);
    if(k==='bolts')boltLine(d,rx(),ry(),10);else if(k==='ring'||k==='heart'||k==='power')item(k,b.s.includes('arch')?0:rx(),b.s.includes('arch')?9.5:ry(),d+(b.s.includes('arch')?0:20));else if(k==='jar')item('jar',pick([-1,1])*BX()*.86,pick([3,17]),d+34);
    else if(k==='arch'){const ph=mi===1?-1:1;W.obstacle('arch',rnd(-3,3),mi===3?9.5:mi===2?0:ph>0?5:3,d);boltLine(d-24,0,9,7)}
    else if(k==='pillars'){const s=pick([-1,1]);for(let i=0;i<(sv.calm?2:4);i++)W.obstacle('pillar',s*(i%2?-1:1)*(sv.calm?rnd(9,12):rnd(3,10)),mi===0?rnd(4,12):mi===3?9:0,d+i*44,{slide:PLACES[mi].slide&&i%2?7:0})}
    else if(k==='mines')for(let i=0;i<8;i++)foe('mine',rnd(-BX(),BX()),rnd(3,17),0,{ai:'still',d:d+i*14});
    else if(k==='turrets')for(let i=0;i<4;i++)foe('turret',(i%2?1:-1)*rnd(9,14),mi===1?rnd(-4,0):-3+rnd(3),0,{ai:'still',d:d+i*26,gun:1.7});
  }}
function near(b){for(const p of b.s.split('+')){const[k,a,q]=p.split(':'),n=+q;if(k==='bagger'){for(let i=0;i<+a;i++)foe('bagger',(i-(a-1)/2)*11,rnd(6,14),-240,{ai:'hover',hx:(i-(a-1)/2)*11,gun:1.5,hold:9})}
  else if(['vee','line','swirl','dive'].includes(k)){const cx=rnd(-5,5),cy=rnd(7,13),s=pick([-1,1]);for(let i=0;i<n;i++){const j=i-(n-1)/2;
    if(k==='vee')foe(a,cx+j*14,cy-20-Math.abs(j)*4,-220,{ai:'hover',hx:cx+j*4.2,hy:cy+Math.abs(j)*1.7,delay:Math.abs(j)*.22,gun:2.6,hold:6.5});
    else if(k==='line')foe(a,s*55,cy,-120,{ai:'hover',hx:j*4.4,hy:cy+Math.sin(i)*2,delay:i*.28,gun:2.8,hold:6});
    else if(k==='swirl')foe(a,0,40,-230,{ai:'swirl',ph:i/n*6.283,delay:i*.12,dir:s,gun:3,hold:9});
    else foe(a,rnd(-24,24),rnd(4,24),-260-i*26,{ai:'dive',gun:1.9,ph:rnd(6)})}}}}
const FS={drone:1.8,dart:1.9,bagger:1.45,turret:1.25,mine:1.2};
const HPS={drone:2.2,dart:3,bagger:17,turret:5,mine:1.5,ad:5,rock:3};const RAD={drone:3,dart:3,bagger:4.4,turret:2.9,mine:1.9,ad:3,rock:2};const PAY={drone:2,dart:3,bagger:10,turret:4,mine:1,ad:3,rock:2};
function foe(type,x,y,z,o){const h=HPS[type]*MISSIONS[mi].hard*DIFF[sv.diff].hp*(sv.calm?.6:1);const m=o.mesh||M.get('foes',type);if(sv.calm&&o.gun)o={...o,gun:o.gun*2.6,hold:(o.hold||6)+5};const f={type,x,y,z,hp:h,r:RAD[type],t:-(o.delay||0),m,fl:0,vx:0,vy:0,g:rnd(.8,2),...o};if(f.d!==undefined)f.z=D-f.d;m.position.set(x,y,z-D);if(FS[type])m.scale.setScalar(FS[type]);m.traverse(c=>c.castShadow=false);scene.add(m);foes.push(f);if(type!=='rock'&&type!=='ad'&&type!=='mine')run.total++;return f}
/* the same little sound many times in one moment turns to crackle, so each kind waits its turn */
for(const[k,ms]of[['hit',55],['boom',75],['bolt',60],['tink',60]]){const f=SFX[k];let t=0;SFX[k]=(...a)=>{const n=performance.now();if(n-t<ms)return;t=n;f(...a)}}
/* ---------- shooting ---------- */
function shoot(x,y,z,sp=46,off=0,s=1){const dx=P.x+P.vx*.25+off-x,dy=P.y+P.vy*.25-y,dz=-z,l=Math.hypot(dx,dy,dz)||1;if(z>-14)return;sp*=sv.calm?.5:[.85,1,1.15][sv.diff];if(sv.calm)s*=.8;en.push({x,y,z,vx:dx/l*sp,vy:dy/l*sp,vz:dz/l*sp,s,t:0})}
function volley(){
  const gs=M.guns[sv.pilot].slice();if(perk('extra'))gs.push([0,.3,-3]);if(P.pw>0)gs.push([1,.8,-2],[-1,.8,-2]);const dm=P.dmg*(P.ink>0?1.3:1)*(sv.calm?1.9:1);
  for(const[a,b,c]of gs){const q=_v.set(a,b,c).applyEuler(ship.rotation);const x=P.x+q.x,y=P.y+q.y,z=q.z,dx=P.ax-x,dy=P.ay-y,dz=-75-z,l=Math.hypot(dx,dy,dz);if(pl.length<88)pl.push({x,y,z,vx:dx/l*210,vy:dy/l*210,vz:dz/l*210,s:P.pw>0?1.35:1,d:dm*(P.pw>0?1.4:1)*(2/Math.max(2,M.guns[sv.pilot].length)),t:0})}
  SFX.shot(sv.pilot);
}
function special(){
  if(mode!=='fly'||P.sp<100||P.dead)return;P.sp=0;SFX.spec();shake=1;const pw=(8+sv.up.spec*3)*P.dmg,id=sv.pilot;say(id,'happy',CREW[id].sp+'!',1);
  if(id==='june'){P.gust={r:0,d:pw};for(let i=0;i<2;i++)FX.add(P.x,P.y,-D-10,0,0,-V-60-i*40,.8,52,2,'#3fb8d8');en=[];FX.word(4,P.x,P.y+4,-26,9)}
  else if(id==='brick'){for(let i=0;i<10;i++)pl.push({x:P.x+(i%2?1:-1)*3.7,y:P.y,z:0,vx:(i%2?1:-1)*rnd(12,34),vy:rnd(6,30),vz:-40,s:2.4,d:pw*.55,t:0,home:1,rock:1})}
  else if(id==='pip'){let x=P.x,y=P.y,z=-3;const L=targets().filter(t=>t.z>-170&&t.z<0).sort((a,b)=>b.z-a.z).slice(0,7+sv.up.spec);for(const t of L){for(let k=0;k<11;k++){const q=k/10;FX.add(mix(x,t.x,q)+rnd(-.9,.9),mix(y,t.y,q)+rnd(-.9,.9),mix(z,t.z,q)-D,0,0,-V,rnd(.25,.6),rnd(2,4),3,'#c9a4ff')}hurt(t,pw);x=t.x;y=t.y;z=t.z}flashT=.35;en=en.filter(()=>Math.random()<.3)}
  else{P.ink=6+sv.up.spec*.6;for(let i=0;i<26;i++)FX.add(P.x+rnd(-14,14),P.y+rnd(-9,9),-D-rnd(10,70),0,0,-V,rnd(1.4,2.4),rnd(8,17),1,'#5a1f66')}
}
/* laser paint is made once and reused, so firing one never stops the game */
const BM=[];let bmI=0;const beamMat=()=>{if(!BM.length)for(let i=0;i<6;i++)BM.push(new THREE.MeshBasicMaterial({color:'#ffc02e',transparent:true,opacity:.35,depthWrite:false,toneMapped:false}));return BM[bmI++%6]};
const BEAM=new THREE.CylinderGeometry(1,1,1,12).rotateX(HP);
const targets=()=>{const L=foes.filter(f=>f.z<-4&&f.t>=0);if(boss&&boss.on){for(const p of boss.parts)if(p.hp>0)L.push(p);if(boss.open)L.push(boss.core)}return L};
function roll(dir){if(mode!=='fly'||P.rollCd>0||P.dead)return;P.roll=.62;P.rollCd=.8;P.rollD=dir||(P.vx<-.5?1:P.vx>.5?-1:pick([-1,1]));P.vx-=P.rollD*16;SFX.roll()}
function hurt(f,d){
  if(f.part){partHurt(f,d);return}
  f.hp-=d;if(!(f.nf>T)){f.fl=.045;f.nf=T+.16}SFX.hit();if(f.hp<=0)kill(f)}
function kill(f){
  const i=foes.indexOf(f);if(i<0)return;foes.splice(i,1);scene.remove(f.m);const big=f.type==='bagger',s=big?2.2:1;FX.burst(f.x,f.y,f.z-D,s,big?'#ffb14d':f.type==='mine'?'#c9a4ff':'#ff7a2a',-V*.55);big?SFX.big():SFX.boom();shake=Math.max(shake,big?.7:.22);G.flash.position.set(f.x,f.y,f.z-D);G.flash.intensity=big?9:4;
  if(big||Math.random()<.14)FX.word(big?1:pick([0,3,5,6,7]),f.x,f.y+4,f.z,big?7:4);
  if(f.type!=='mine'&&f.type!=='rock'&&f.type!=='ad')run.kills++;P.combo++;P.comboT=3;P.sp=Math.min(100,P.sp+(big?16:5)*(1+sv.up.spec*.2));run.xp+=big?30:10;
  for(let k=0;k<PAY[f.type];k++)bolts.push({x:clamp(f.x+rnd(-3,3),-BX()-2,BX()+2),y:clamp(f.y+rnd(-3,3),1,20),d:D-f.z+rnd(-3,8),t:rnd(6),pull:1});
  if(P.combo%10===0)say(sv.pilot,'happy',pick(CREW[sv.pilot].q.kill),0);combo();
}
/* ---------- bosses ---------- */
/* parts: where the storm orbs sit on the painting, as fractions of the picture. core: the gem */
const BP={ray:{z:-58,parts:[[.225,.475],[.775,.475],[.5,.33]],core:[.499,.541],cr:2.6,hull:[9,5],atk:['fan','suck','drones','fan','laser']},
  wyrm:{z:-54,parts:[[.2,.76],[.8,.735],[.527,.86]],core:[.5,.384],cr:2.3,hull:[8,8],atk:['fan','rocks','charge','fan','rocks','drones']},
  angler:{z:-58,parts:[[.235,.55],[.765,.55],[.5,.88],[.535,.13]],core:[.499,.37],cr:4.6,hull:[9,8],atk:['suck','ring','drones','laser','fan','darts']},
  first:{z:-64,parts:[[.21,0],[-.21,0],[0,.21],[0,-.21]],spin:1,core:[.499,.34],cr:2.5,hull:[9,9],atk:['fan','suck','laser','ring','charge','darts','rocks','laser']}};
const BS=1.5;
function bossStart(){
  const o=MISSIONS[mi].boss,b=BP[o.id],m=new THREE.Group(),pm=M.painted(o.id),w=pm.q.w,hp=o.hp*DIFF[sv.diff].hp*(sv.calm?.5:1);m.scale.setScalar(BS);m.add(pm);
  boss={id:o.id,n:o.n,m,pm,x:0,y:42,z:-260,on:false,open:false,parts:[],t:0,a:2.5,ai:0,max:hp,rx:0,ry:0,rz:0,fl:0,b,q:[]};const per=hp*.6/b.parts.length;
  if(b.spin){boss.sw=new THREE.Group();m.add(boss.sw)}
  for(const[u,v]of b.parts){const q=M.orb(),x=b.spin?u*w:(u-.5)*w,y=b.spin?v*w:(.5-v)*w*.5625;q.position.set(x,y,1.6);(b.spin?boss.sw:m).add(q);boss.parts.push({part:1,m:q,ox:x,oy:y,fx:b.spin?0:u-.5,x,y,z:0,hp:per,max:per,r:2.9*BS,fl:0,k:'heart'})}
  const c=M.halo(b.cr);c.position.set((b.core[0]-.5)*w,(.5-b.core[1])*w*.5625,1.4);c.visible=false;m.add(c);boss.core={part:1,core:1,m:c,x:0,y:0,z:0,hp:hp*.4,max:hp*.4,r:4.6*BS,fl:0};
  scene.add(m);if(!sv.calm)A.play(mi,true);sv.calm?SFX.panel():SFX.warn();bossCard(o.n,o.id);say(...o.hi,1);W.lighthouse(mi);if(mi===3)setTimeout(()=>{if(mode==='fly')say('brick','ok','I would like to say something. I am not sorry.',1)},9000);
}
function partHurt(p,d){
  if(p.hp<=0)return;p.hp-=d;if(!(p.nf>T)){p.fl=.035;p.nf=T+.22;boss.fl=1}SFX.hit();P.sp=Math.min(100,P.sp+d*.45*(1+sv.up.spec*.2));
  if(p.hp<=0){if(p.core){bossDown();return}FX.burst(p.x,p.y,p.z-D,2.8,'#ff9a3a',-V);FX.word(1,p.x,p.y+2,p.z+4,10);SFX.big();shake=1;p.m.visible=false;run.xp+=60;for(let i=0;i<10;i++)bolts.push({x:clamp(p.x+rnd(-5,5),-BX(),BX()),y:clamp(p.y+rnd(-5,5),2,18),d:D-p.z*.6+rnd(-8,8),t:rnd(6),pull:1});
    if(Math.random()<.6)item(pick(['heart','ring']),clamp(p.x,-10,10),clamp(p.y,5,15),D+70);
    if(boss.parts.every(q=>q.hp<=0)){boss.open=true;boss.core.m.visible=true;boss.a=2.2;SFX.warn();say(FRIENDS[sv.pilot],'happy','The gem is showing! Aim for the gem!',1);}}}
function bossDown(){boss.on=false;boss.dead=0;en=[];for(const b of beams)scene.remove(b.m);beams=[];slowT=1.3;run.xp+=300;P.inv=99;radioClear();say(...MISSIONS[mi].boss.bye,1);foes.slice().forEach(kill)}
function attack(k){
  const B=boss;if(k==='puff'){for(let i=0;i<2;i++)B.q.push([i*1.2,()=>shoot(B.x,B.y,B.z+14,48,i*3-1.5)])}
  else if(k==='fan'){const n=3+mi+(B.open?1:0);for(let v=0;v<3;v++)B.q.push([.35*v,()=>{for(let i=0;i<n;i++)shoot(B.x+rnd(-1,1),B.y+rnd(-1,1),B.z+14,48,(i-(n-1)/2)*4.2+(v%2)*2)}])}
  else if(k==='ring'){for(let v=0;v<3;v++)B.q.push([.7*v,()=>{for(let i=0;i<12;i++){const a=i/12*6.283+v*.26;en.push({x:B.x,y:B.y,z:B.z+12,vx:Math.cos(a)*(9-v)+(P.x-B.x)*.7,vy:Math.sin(a)*(7-v)+(P.y-B.y)*.7,vz:44,s:1.1,t:0})}SFX.laser()}])}
  else if(k==='drones'||k==='darts'){const n=sv.calm?2:3+(mi>1?1:0);for(let i=0;i<n;i++){const j=i-(n-1)/2;foe(k==='darts'?'dart':'drone',B.x+j*3,B.y,B.z+10,{ai:'hover',hx:j*6.4,hy:rnd(5,15),gun:2.8,hold:7,delay:i*.15})}}
  else if(k==='rocks'){for(let i=0;i<6;i++)B.q.push([i*.36,()=>{const m=M.get('foes','mine'),x=P.x+rnd(-6,6),y=P.y+rnd(-4,4);const f=foe('rock',B.x,B.y+4,B.z+12,{ai:'lob',mesh:m,ex:x,ey:y,sx:B.x,sy:B.y+4,sz:B.z+12});m.scale.setScalar(1)}])}
  else if(k==='laser'){const n=1+(mi>1?1:0)+(B.open?1:0);for(let i=0;i<n;i++)B.q.push([i*.55,()=>{const h=Math.random()<.45,p=h?clamp(P.y+rnd(-2,2),3,17):clamp(P.x+rnd(-3,3),-BX(),BX());const m=new THREE.Group(),mt=m.material=beamMat(),n2=h?7:5;for(let j=0;j<n2;j++){const r=new THREE.Mesh(BEAM,mt);h?r.position.x=(j-3)*5.4:r.position.y=(j-2)*5;m.add(r)}scene.add(m);beams.push({h,p,t:0,m,v:rnd(-1,1)*2});SFX.warn()}])}
  else if(k==='charge'){B.ch={t:0,x:clamp(P.x,-9,9),y:clamp(P.y,5,14)};SFX.warn();alertMsg('DODGE!')}
  else if(k==='suck'){B.suck=2.6;SFX.boost();alertMsg('BOOST AWAY!')}
}
function bossTick(dt){
  const B=boss,b=B.b;B.t+=dt;
  if(B.dead!==undefined){B.dead+=dt;
    if(sv.calm){B.y+=dt*(1+B.dead*4);B.z-=dt*16;B.pm.u.op.value=clamp(1.4-B.dead*.5,0,1);if(Math.random()<dt*8)FX.add(B.x+rnd(-14,14),B.y+rnd(-8,8),B.z-D,0,0,-V,1.4,2.4,3,'#fff0c0')}
    else{B.y-=dt*(3+B.dead*5);B.rz=Math.sin(B.dead*9)*.12;B.sc=Math.max(.55,1-B.dead*.15);if(Math.random()<dt*11)FX.burst(B.x+rnd(-14,14),B.y+rnd(-8,8),B.z+rnd(2,8)-D,rnd(1.2,2.4),pick(['#ff9a3a','#ffd23f','#cfe0ff']),-V);if(Math.random()<dt*4)SFX.boom();shake=Math.max(shake,.4)}
    if(B.dead>2.7&&!B.gone){B.gone=1;if(!sv.calm){FX.burst(B.x,B.y,B.z-D,7,'#ffd98a',-V);for(let i=0;i<3;i++)FX.add(B.x,B.y,B.z-D,0,0,-V,1.2,120+i*50,2,'#fff0c0');FX.word(1,B.x,B.y+4,B.z+16,20);flashT=1;SFX.big();shake=2}else SFX.jar();B.m.visible=false;endT=.01}}
  else{
    const s=B.open?1.35:1;let tx=Math.sin(B.t*.42*s)*7,ty=12.5+Math.sin(B.t*.63*s)*2.5,tz=b.z;
    if(B.ch){const c=B.ch;c.t+=dt;if(c.t<1.1){tx=c.x;ty=c.y;tz=b.z-12}else if(c.t<1.75){tx=c.x;ty=c.y;tz=2}else if(c.t>2.2)B.ch=null;else tz=b.z;const k=c.t>1.1&&c.t<1.75?5.5:3;B.x=damp(B.x,tx,k,dt);B.y=damp(B.y,ty,k,dt);B.z=damp(B.z,tz,k,dt);if(B.z>-24&&Math.abs(P.x-B.x)<b.hull[0]*.78&&Math.abs(P.y-B.y)<b.hull[1]*.8)ouch(26,1)}
    else{B.x=damp(B.x,tx,1.6,dt);B.y=damp(B.y,ty,1.6,dt);B.z=damp(B.z,tz,1.4,dt)}
    if(!B.on&&B.z>b.z-14){B.on=true;bossBar(true)}
    if(B.on&&!P.dead){B.a-=dt*DIFF[sv.diff].fire;if(B.a<=0&&!B.ch){if(sv.calm){attack(B.ai++%3===2?'drones':'puff');B.a=3.4}else{attack(b.atk[B.ai++%b.atk.length]);B.a=(B.open?2.5:3.2)-mi*.12}}
      for(let i=B.q.length-1;i>=0;i--)if((B.q[i][0]-=dt)<=0){const f=B.q[i][1];B.q.splice(i,1);f()}
      if(B.suck>0){B.suck-=dt;const k=P.bst>0?.2:1;P.tx=mix(P.tx,B.x,dt*1.5*k);P.ty=mix(P.ty,B.y,dt*1.5*k);P.z=Math.max(-14,P.z-dt*7*k);if(Math.random()<dt*50){const a=rnd(6.28),r=rnd(10,24);FX.add(P.x+Math.cos(a)*r,P.y+Math.sin(a)*r,-D-2,(B.x-P.x-Math.cos(a)*r)*1.7,(B.y-P.y-Math.sin(a)*r)*1.7,-V-90,.8,.5,0,'#cfe8ff')}if(P.z<-13&&k===1)ouch(12)}}
    B.ry=Math.sin(B.t*.42)*.14;B.rx=Math.sin(B.t*.5)*.05;
  }
  const pu=B.pm.u;pu.t.value=B.t;pu.mx.value=damp(pu.mx.value,B.open||B.dead!==undefined?1:0,6,dt);B.fl=Math.max(0,B.fl-dt*7);pu.fl.value=B.fl*(sv.calm?.12:.3);
  if(B.sw)B.sw.rotation.z+=dt*(sv.calm?.16:.3);
  B.m.scale.setScalar(BS*(B.sc||1));B.m.position.set(B.x,B.y,B.z-D);B.m.rotation.set(B.rx,B.ry,Math.sin(B.t*.7)*.05+(B.rz||0));
  for(const p of B.parts){if(!B.sw)p.m.position.y=p.oy+paintDy(B.pm.q.k,p.fx,B.t)*B.pm.q.w;p.m.rotation.z=(B.sw?-B.sw.rotation.z:0)+Math.sin(B.t*1.6+p.ox)*.22;p.m.scale.setScalar(1+Math.sin(B.t*5+p.ox)*.06+(p.nf>T?.16:0));if(B.dead!==undefined)p.m.visible=false}
  B.core.m.scale.setScalar(1+Math.sin(B.t*6)*.1);if(B.dead!==undefined)B.core.m.visible=false;B.m.updateMatrixWorld();
  for(const p of[...B.parts,B.core]){p.m.getWorldPosition(_v);p.x=_v.x;p.y=_v.y;p.z=_v.z+D}
  bossBar();
}
const tint=(f,dt)=>{const on=f.fl>0;f.fl-=dt;if(on!==!!f.lit){f.lit=on;f.m.traverse(c=>{if(c.isMesh&&c.userData.mat)c.material=on?MAT.flash:c.userData.mat})}};
function lamp(dt){
  const L=W.light;if(!L)return;if(!L.fix){L.g.position.set([46,-23,25,27][mi],[-19,-27,-40,-30][mi],-D-L.d);L.g.scale.setScalar([1,.72,.9,.85][mi]);if(boss&&boss.dead!==undefined&&!boss.fz)boss.fz=1}
  if(endT>0&&!L.fix){L.fix=1;L.z=-D-L.d}if(L.fix)L.g.position.z=L.z;
  if(endT>.45&&!L.on){$('bossbar').hidden=true;L.on=.01;W.clearing=true;SFX.lamp();flashT=.45;radioClear();say(...MISSIONS[mi].lit,1);A.play(4)}
}
/* ---------- getting hit ---------- */
function ouch(d,force){
  if(P.inv>0||P.dead||P.roll>0&&!force)return false;d*=DIFF[sv.diff].dmg*(perk('thick')?.8:1);if(sv.calm){P.hp=Math.max(P.max*.35,P.hp-d*.4);P.inv=1.6;run.hits++;SFX.tink();FX.spark(P.x,P.y,-D-2,'#cfe8ff',4,-V);hurtT=.35;return true}P.hp-=d;P.inv=.9;P.combo=0;combo();run.hits++;shake=1;SFX.ow();FX.spark(P.x,P.y,-D-2,'#ff8a5a',14,-V);hurtT=1;
  if(P.hp<=0){if(P.life2){P.life2=false;P.hp=P.max*.45;P.inv=3;say(sv.pilot,'angry','Not yet.',1);SFX.ring();return true}
    P.dead=.01;P.hp=0;slowT=.8;SFX.big();FX.burst(P.x,P.y,-D,2.6,'#ff7a2a',-V);FX.word(5,P.x,P.y+3,-6,7)}
  else if(P.hp<P.max*.3&&!P.warned){P.warned=1;say(sv.pilot,'shock',CREW[sv.pilot].q.low[0],1)}else if(Math.random()<.4)say(sv.pilot,'shock',pick(CREW[sv.pilot].q.hit),0);return true}
let hurtT=0;
/* ---------- one step of flight ---------- */
function step(dt){
  T+=dt;const ed=dt*(P.ink>0?.42:1);
  P.ink=Math.max(0,P.ink-dt);P.inv-=dt;P.roll-=dt;P.rollCd-=dt;P.pw-=dt;P.comboT-=dt;if(P.comboT<0&&P.combo){P.combo=0;combo()}hurtT=Math.max(0,hurtT-dt*2.4);
  /* speed */
  const wantB=inp.boost&&P.boost>0&&!P.dead,wantS=inp.brake&&P.boost>0&&!P.dead;if(wantB&&P.bst<=0)SFX.boost();P.bst=wantB?1:0;P.brk=wantS?1:0;P.boost=clamp(P.boost+(wantB||wantS?-34:22)*dt,0,100);if(P.boost<=0){inp.boost=inp.brake=false}
  if(sv.calm&&!P.dead)P.hp=Math.min(P.max,P.hp+dt*4);V=damp(V,(sv.calm?boss?38:44:boss?54:62)*(wantB?sv.calm?1.3:1.65:wantS?.55:1),4,dt);if(!P.dead)D+=V*dt;
  if(!(boss&&boss.suck>0))P.z=damp(P.z,wantB?-3.5:wantS?2:0,3,dt);
  /* steering: finger drags add to dx, dy. Sticks and keys push the target along */
  const bx=BX(),k=P.spd;if(!P.dead&&endT<=0){P.tx=clamp(P.tx+inp.x*30*k*dt+inp.dx,-bx,bx);P.ty=clamp(P.ty+(inp.y*25*k*dt+inp.dy)*(sv.inv?-1:1),BY[0],BY[1])}inp.dx=inp.dy=0;
  const px=P.x,py=P.y,ex=P.tx-P.x,ey=P.ty-P.y,mx=36*k;P.vx=damp(P.vx,clamp(ex*7.5,-mx,mx),13,dt);P.vy=damp(P.vy,clamp(ey*7.5,-mx,mx),13,dt);P.x=clamp(P.x+P.vx*dt,-bx-1,bx+1);P.y=clamp(P.y+P.vy*dt,BY[0]-.5,BY[1]+.5);
  if(P.dead){P.dead+=dt;P.y-=P.dead*9*dt;P.bank+=dt*7;if(Math.random()<dt*20)FX.burst(P.x+rnd(-1,1),P.y+rnd(-1,1),-D,.7,'#ff7a2a',0)}
  else P.bank=damp(P.bank,clamp(-P.vx*.034,-.95,.95),9,dt);
  P.pitch=damp(P.pitch,clamp(P.vy*.017,-.5,.5),9,dt);P.yaw=damp(P.yaw,clamp(-P.vx*.014,-.4,.4),9,dt);
  const rr=P.roll>0?(1-P.roll/.62)*Math.PI*2*P.rollD:0,bob=Math.sin(T*2.1)*.12;
  ship.position.set(P.x,P.y+bob,-D+P.z);ship.rotation.set(P.pitch,P.yaw,P.bank*.55);ship.body.rotation.z=P.bank*.55+rr;ship.body.visible=!(P.inv>0&&P.inv<90&&!P.dead&&T>2&&Math.floor(T*9)%2)&&!(P.dead>1.1);flames(ship,wantB?1.5:wantS?-.35:.25+Math.sin(T*7)*.04);
  const tp=M.tips[ship.pid],ta=clamp(Math.abs(P.vx)*.03+Math.abs(P.vy)*.02+(wantB?.8:0)+(P.roll>0?.9:0),0,1);ship.updateMatrixWorld();ship.tr.forEach((t,i)=>{_v.set(i?-tp:tp,.3,.4).applyMatrix4(ship.body.matrixWorld);t.push(_v.x,_v.y,_v.z,ta)});
  FX.shield.position.copy(ship.position);FX.shield.scale.setScalar(P.roll>0?5.4:4.9);const su=FX.shield.material.uniforms;su.a.value=P.roll>0?.85:hurtT*.9;su.c.value.set(P.roll>0?'#7fe9ff':'#ff6a5a');FX.shield.visible=su.a.value>.02;
  /* aim: where the nose points, nudged toward whatever is close to that line */
  let ax=P.x+P.vx*.42,ay=P.y+P.vy*.42;let bd=(sv.calm?16:DIFF[sv.diff].help)+(perk('seek')?3:0),bt=null;for(const t of targets()){if(t.z>-12||t.z<-150)continue;const q=t.z/-75;const dd=Math.hypot(t.x-mix(P.x,ax,q),t.y-mix(P.y,ay,q))-t.r*.4;if(dd<bd){bd=dd;bt=t}}
  if(bt){const l=-bt.z/(210),lx=bt.x+(bt.vx||0)*l,ly=bt.y+(bt.vy||0)*l;ax=P.x+(lx-P.x)*75/-bt.z;ay=P.y+(ly-P.y)*75/-bt.z}P.ax=damp(P.ax,ax,16,dt);P.ay=damp(P.ay,ay,16,dt);P.lock=bt;
  P.fire-=dt;if((sv.auto||inp.fire)&&P.fire<=0&&!P.dead&&endT<=0&&T>1.2){P.fire=sv.calm?.26:P.pw>0?.105:.145;volley()}
  /* friend flies along for a while */
  if(friend){friend.life-=dt;const out=friend.life<0;friend.x=damp(friend.x,out?-70:-13+Math.sin(T*.9)*3,out?.8:2,dt);friend.y=damp(friend.y,out?40:12+Math.sin(T*1.3)*2,out?.8:2,dt);friend.position.set(friend.x,friend.y,-D+friend.z);friend.rotation.z=(out?.9:.1)+Math.cos(T*.9)*.2;flames(friend,out?1.3:.4);if(!out&&Math.floor(T*5)!==Math.floor((T-dt)*5)&&foes.length)for(const s of[1,-1])pl.push({x:friend.x+s*2,y:friend.y,z:friend.z-3,vx:rnd(-3,3)+6,vy:rnd(-3,3)-2,vz:-210,s:.8,d:.3,t:0});if(friend.life<-4){killShip(friend);friend=null}}
  /* script */
  const ms=MISSIONS[mi];for(const b of beats){if(!b.far&&D>b.d-620){b.far=1;far(b)}if(!b.near&&D>b.d-60){b.near=1;near(b)}}
  while(talkI<ms.talk.length&&D>ms.talk[talkI][0]){let[,w,m,t]=ms.talk[talkI++];w=w==='FRIEND'?FRIENDS[sv.pilot]:w;if(w===sv.pilot)w=FRIENDS[sv.pilot];if(sv.calm&&t.includes('ROLL'))continue;const dv=device();if(t.includes('Tap ROLL')&&dv!=='touch')t='Press '+key('roll')+' to roll and bounce their shots.';if(t.startsWith('Drag to fly')&&dv!=='touch')t=t.replace('Drag',dv==='pad'?'Use the left stick':'Use the arrow keys');say(w,m,t,1)}
  W.stormTo=(sv.calm?.45:1)*(endT>0?0:D>ms.len*.60?clamp((D-ms.len*.60)/(ms.len*.24),0,1):0);if(!boss&&D>ms.len&&!P.dead)bossStart();lamp(dt);if(boss)bossTick(ed);
  /* foes */
  for(let i=foes.length-1;i>=0;i--){const f=foes[i];if(!f)continue;f.t+=ed;if(f.ai==='still'){f.z=D-f.d>40?99:D-f.d;}
    if(f.t<0&&f.ai!=='still'){f.m.visible=false;continue}f.m.visible=true;const ox=f.x,oy=f.y;
    if(f.ai==='hover'){const lv=f.t>f.hold;f.x=damp(f.x,(f.hx||0)+Math.sin(f.t*1.3+i)*2.6+(lv?(f.hx>0?60:-60):0),lv?1:2.6,ed);f.y=damp(f.y,(f.hy??f.y)+Math.sin(f.t*1.7+i*2)*1.6+(lv?30:0),lv?1:2.6,ed);f.z=damp(f.z,f.type==='bagger'?-40:-42,2.1,ed);if(f.t>f.hold+3)f.z=99}
    else if(f.ai==='swirl'){const a=f.ph+f.t*1.25*f.dir,lv=f.t>f.hold;f.x=damp(f.x,Math.cos(a)*10,lv?0:4,ed);f.y=damp(f.y,10+Math.sin(a)*6.5,lv?0:4,ed);f.z=lv?f.z+ed*85:damp(f.z,-44+Math.sin(a)*7,2.4,ed)}
    else if(f.ai==='dive'){f.z+=ed*(f.z<-90?120:62);f.x+=((P.x-f.x)*.55+Math.sin(f.t*3+f.ph)*9)*ed;f.y+=((P.y-f.y)*.55+Math.cos(f.t*2.6+f.ph)*6)*ed}
    else if(f.ai==='lob'){const k=f.t/1.7;f.x=mix(f.sx,f.ex,k);f.y=mix(f.sy,f.ey,k)+Math.sin(Math.min(1,k)*3.14)*13;f.z=mix(f.sz,0,k);f.m.rotation.set(f.t*4,f.t*3,0);if(Math.random()<.5)FX.add(f.x,f.y,f.z-D,0,0,-V*.6,.5,3.4,1,mi===1?'#ff6a1a':'#8ff0ff')}
    else if(f.ai==='ad'){f.x=damp(f.x,f.hx,1.5,ed);f.y=damp(f.y,f.hy,1.5,ed);f.z+=ed*31;f.m.rotation.z=Math.sin(f.t*5)*.12}
    f.vx=damp(f.vx,(f.x-ox)/Math.max(ed,.001),8,dt);f.vy=damp(f.vy,(f.y-oy)/Math.max(ed,.001),8,dt);
    if(f.z>3.5){foes.splice(i,1);scene.remove(f.m);continue}
    f.m.position.set(f.x,f.y,f.z-D);if(f.type==='dart')f.m.scale.y=(FS.dart)*(1+Math.sin(f.t*13)*.55);const kS=f.ai==='still'?Math.min(1,f.t*1.6):1;if(f.ai==='still')f.m.scale.setScalar(kS*(FS[f.type]||1));
    if(f.type==='mine'&&f.ai==='still')f.m.rotation.set(T*.6+i,T*.4,0);else if(f.type==='turret')f.m.lookAt(P.x,f.y,-D);else if(f.ai!=='lob'&&f.type!=='ad')f.m.rotation.set(-f.vy*.02,(P.x-f.x)*.01,-f.vx*.035);
    tint(f,dt);if(f.gun&&f.z>-150&&f.z<-16&&!P.dead){f.g-=ed*DIFF[sv.diff].fire;if(f.g<0){f.g=f.gun*rnd(.8,1.3);if(f.type==='bagger')for(const o of sv.calm?[0]:[-5,0,5])shoot(f.x,f.y,f.z+3,40,o,1.35);else shoot(f.x,f.y,f.z+1.5,f.type==='dart'?54:44)}}
    if(!P.dead&&Math.abs(f.z-P.z)<2.6&&Math.hypot(f.x-P.x,f.y-P.y)<f.r+1.3){if(P.bst&&perk('crash')){f.hp=0;kill(f)}else if(ouch(16)){f.hp-=6;if(f.hp<=0)kill(f)}}}
  /* our shots */
  for(let i=pl.length-1;i>=0;i--){const b=pl[i];b.t+=dt;if(b.home){const L=targets();let t=null,bd=1e9;for(const q of L){const d2=Math.hypot(q.x-b.x,q.y-b.y,(q.z-b.z)*.6);if(d2<bd){bd=d2;t=q}}if(t&&b.t>.25){const l=Math.hypot(t.x-b.x,t.y-b.y,t.z-b.z)||1;b.vx=damp(b.vx,(t.x-b.x)/l*130,7,dt);b.vy=damp(b.vy,(t.y-b.y)/l*130,7,dt);b.vz=damp(b.vz,(t.z-b.z)/l*130,7,dt)}if(Math.random()<.7)FX.add(b.x,b.y,b.z-D,0,0,-V,.4,2.2,1,'#ff8a2a')}
    const oz=b.z;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;let dead=b.z<-190||b.t>3||b.z>12;
    if(!dead)for(const f of foes){if(f.t<0||f.z>oz+3||f.z<b.z-3)continue;const w=clamp((oz-f.z)/(oz-b.z||1),0,1);if(Math.hypot(b.x-b.vx*dt*(1-w)-f.x,b.y-b.vy*dt*(1-w)-f.y)<f.r+.55*b.s){FX.spark(b.x,b.y,f.z-D+1,ship.c,4,-V);hurt(f,b.d);dead=true;break}}
    if(!dead&&boss&&boss.on){const L=boss.parts.filter(p=>p.hp>0);if(boss.open)L.push(boss.core);for(const p of L)if(b.z<p.z+p.r&&oz>p.z-p.r-2&&Math.hypot(b.x-p.x,b.y-p.y)<p.r+.5){FX.spark(b.x,b.y,p.z+p.r-D,ship.c,4,-V);partHurt(p,b.d);dead=true;break}
      if(!dead&&boss&&b.z<boss.z+8&&oz>boss.z&&Math.abs(b.x-boss.x)<boss.b.hull[0]*.85*BS&&Math.abs(b.y-boss.y)<boss.b.hull[1]*.85*BS&&b.z<boss.z+4){SFX.tink();FX.spark(b.x,b.y,boss.z+10-D,'#c8d0ff',2,-V);dead=true}}
    if(!dead)for(const o of W.obs){const oz2=D-o.D;if(b.z>oz2+4||oz<oz2-4)continue;for(const q of o.boxes)if(Math.abs(b.x-o.m.position.x-q[0])<q[3]&&Math.abs(b.y-o.y-q[1])<q[4]&&Math.abs((b.z+oz)/2-oz2-q[2])<q[5]+3){FX.spark(b.x,b.y,oz2+q[5]-D,'#ffe0b0',3);dead=true;break}if(dead)break}
    if(dead)pl.splice(i,1)}
  if(P.gust){P.gust.r+=dt*150;for(const t of targets())if(!t.gz&&-t.z<P.gust.r){t.gz=1;hurt(t,P.gust.d*(t.part?1.6:1))}if(P.gust.r>190){P.gust=null;for(const t of targets())t.gz=0}}
  /* their shots */
  for(let i=en.length-1;i>=0;i--){const b=en[i];b.t+=ed;b.x+=b.vx*ed;b.y+=b.vy*ed;b.z+=b.vz*ed;let dead=b.z>4||b.t>8;
    if(!dead&&!P.dead&&Math.abs(b.z-P.z)<2.2){const d2=Math.hypot(b.x-P.x,b.y-P.y);if(P.roll>0&&d2<4.6){dead=true;SFX.tink();FX.spark(b.x,b.y,b.z-D,'#7fe9ff',5);P.sp=Math.min(100,P.sp+2);if(perk('mirror')&&pl.length<80)pl.push({x:b.x,y:b.y,z:b.z-3,vx:0,vy:0,vz:-160,s:1.6,d:3*P.dmg,t:.3,home:1})}else if(d2<1.35+.4*b.s&&ouch(9*b.s))dead=true}if(dead)en.splice(i,1)}
  for(let i=beams.length-1;i>=0;i--){const b=beams[i];b.t+=ed;const live=b.t>1&&b.t<1.75;b.p+=b.v*ed;const w=live?1.9:b.t<1?.12+Math.sin(b.t*40)*.05:.3;const z0=boss?boss.z+8:-60,z1=14;b.m.position.set(b.h?0:b.p,b.h?b.p:10,(z0+z1)/2-D);b.m.scale.z=z1-z0;for(const r of b.m.children)r.scale.set(w*.34,w*.34,1);b.m.material.color.set(live?'#fff4b0':'#ffc02e');b.m.material.opacity=live?.95:.55;if(live&&!b.s){b.s=1;SFX.laser();shake=.5}if(live&&Math.abs((b.h?P.y:P.x)-b.p)<1.9)ouch(20,1);if(b.t>1.9){scene.remove(b.m);beams.splice(i,1)}}
  /* rock, steel and other bad ideas */
  if(!P.dead&&endT<=0)for(const o of W.obs){const oz=D-o.D-P.z;if(Math.abs(oz)>9)continue;for(const q of o.boxes){const dx=P.x-o.m.position.x-q[0],dy=P.y-o.y-q[1];if(Math.abs(oz+q[2])<q[5]+1.4&&Math.abs(dx)<q[3]+1.2&&Math.abs(dy)<q[4]+.8){if(ouch(18,1)){FX.word(3,P.x,P.y+7,-12,4);run.bonk=(run.bonk||0)+1;if(BONK[run.bonk])say(FRIENDS[sv.pilot],'ok',BONK[run.bonk],1)}const px=q[3]+1.2-Math.abs(dx),py=q[4]+.8-Math.abs(dy);if(px<py)P.tx=clamp(P.x+Math.sign(dx||1)*(px+3),-bx,bx);else P.ty=clamp(P.y+Math.sign(dy||1)*(py+3),BY[0],BY[1])}else if(!o.nr&&Math.abs(oz)<2&&Math.abs(dx)<q[3]+2.8&&Math.abs(dy)<q[4]){o.nr=1;P.sp=Math.min(100,P.sp+6);if(Math.random()<.3)say(sv.pilot,'shock',CREW[sv.pilot].q.near[0],0)}}}
  /* pickups */
  const mag=2.6+sv.up.mag*2.2+(sv.calm?4:0);let nb=0;for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];b.t+=dt;let z=D-b.d;if(z>5){bolts.splice(i,1);continue}const dz=z-P.z,dd=Math.hypot(b.x-P.x,b.y-P.y);if(!P.dead&&(dz>-26-sv.up.mag*5)&&dd<mag+4&&(dd<mag||b.pull)){b.x=damp(b.x,P.x,7,dt);b.y=damp(b.y,P.y,7,dt)}if(!P.dead&&Math.abs(dz)<3&&dd<2.6){bolts.splice(i,1);run.bolts+=perk('lucky')?1.5:1;SFX.bolt();FX.add(P.x,P.y,-D-1,0,0,-V,.25,3,3,'#ffd23f');P.sp=Math.min(100,P.sp+.6);continue}
    if(nb<110&&z>-560){_mm.compose(_p.set(b.x,b.y+Math.sin(b.t*2)*.2,-b.d),_qq.setFromEuler(_e.set(0,b.t*3.2,0)),_s.setScalar(.92));for(const m of FX.bolts)m.setMatrixAt(nb,_mm);nb++}}for(const m of FX.bolts){m.count=nb;if(nb)m.instanceMatrix.needsUpdate=true}
  for(let i=items.length-1;i>=0;i--){const q=items[i];q.t+=dt;const z=D-q.d;if(z>6){scene.remove(q.m);items.splice(i,1);continue}
    /* pickups lean toward you once you are close, so a near miss still counts */
    if(!P.dead&&z>-75&&z<4){const dx=P.x-q.x,dy=P.y-q.y,rch=(sv.calm?16:q.type==='jar'?8:11)+sv.up.mag;if(Math.hypot(dx,dy)<rch){q.x=damp(q.x,P.x,3.2,dt);q.y=damp(q.y,P.y,3.2,dt);q.m.position.x=q.x}}
    if(z>-210&&!sv.seen['i_'+q.type]&&!P.dead){sv.seen['i_'+q.type]=1;store();tip(q.type);slowT=1.1}q.m.rotation.y=q.type==='ring'?0:q.t*1.6;if(q.type==='ring')q.m.rotation.z=q.t*.8;q.m.position.y=q.y+Math.sin(q.t*2)*.25;
    if(!P.dead&&Math.abs(z-P.z)<2.4&&Math.hypot(q.x-P.x,q.y-P.y)<(q.type==='ring'?4.4:3.8)){scene.remove(q.m);items.splice(i,1);FX.add(P.x,P.y,-D,0,0,-V,.45,9,2,'#4fd0e8');for(let k=0;k<14;k++)FX.add(P.x,P.y,-D,rnd(-16,16),rnd(-16,16),-V,rnd(.3,.8),.6,0,q.type==='heart'?'#ff8aa0':'#aef6ff');
      if(q.type==='ring'){run.rings++;P.hp=Math.min(P.max,P.hp+P.max*(perk('snack')?.2:.1));P.sp=Math.min(100,P.sp+14);SFX.ring();if(Math.random()<.35)say(sv.pilot,'happy',CREW[sv.pilot].q.ring[0],0)}else if(q.type==='heart'){P.hp=Math.min(P.max,P.hp+P.max*.4);SFX.ring();P.warned=0;alertMsg('SHIELDS MENDED!')}else if(q.type==='power'){P.pw=14;SFX.jar();alertMsg('DOUBLE BLASTERS!')}else{run.jars++;SFX.jar();run.xp+=50;alertMsg('LAMP LENS '+run.jars+' OF 3')}}}
  FX.shots(pl,en,D);warnTick(dt);
  if(P.dead>2.3&&mode==='fly'){mode='lost';lost()}
  if(endT>0){endT+=dt;P.tx=0;P.ty=10;if(endT>3.2)inp.boost=true,P.boost=100;if(endT>6.4&&mode==='fly'){mode='won';inp.boost=false;won()}}
}
/* ---------- rock ahead: a big arrow says which way to go ---------- */
let wT=0,wOn='';
function warnTick(dt){
  let hit=null,near=-1e9;if(!P.dead&&endT<=0)for(const o of W.obs){const oz=D-o.D;if(oz>-4||oz<-V*1.35||oz<near)continue;for(const q of o.boxes){const dx=P.x-o.m.position.x-q[0],dy=P.y-o.y-q[1];if(Math.abs(dx)<q[3]+1.7&&Math.abs(dy)<q[4]+1.2){hit={o,q,dx,dy};near=oz}}}
  let w='';if(hit){const{o,q,dx,dy}=hit,bx=BX();if(o.boxes.length>1&&Math.abs(q[0])<1)w=q[1]>0?'down':'up';else if(o.boxes.length>1)w=q[0]>0?'left':'right';else{w=dx>=0?'right':'left';const ex=o.m.position.x+q[0]+(w==='right'?1:-1)*(q[3]+2);if(Math.abs(ex)>bx)w=w==='right'?'left':'right'}}
  if(w&&w!==wOn&&wT<=0){if(!sv.calm)SFX.warn1();wT=.5}wT-=dt;if(w!==wOn){wOn=w;$('dodge').className=w}}
/* ---------- camera ---------- */
const look=V3(0,10,-30);let camR=0;
function flyCam(dt){
  const t=G.w<G.h,b=P.bst;const cx=P.x*(t?.8:.66),cy=P.y*.66+(t?6.2:5.7),cz=-D+(t?19.5:15.5)+b*1.6;
  camera.position.x=damp(camera.position.x,cx,7,dt);camera.position.y=damp(camera.position.y,cy,7,dt);camera.position.z=cz;shake=sv.calm?0:Math.max(0,shake-dt*2.1);const s=shake*shake*.3;
  look.x=damp(look.x,P.x*.86+P.vx*.05,7,dt);look.y=damp(look.y,P.y*.84+(t?3.2:4),7,dt);camera.position.x+=rnd(-s,s);camera.position.y+=rnd(-s,s);
  camera.up.set(0,1,0);camera.lookAt(look.x,look.y,-D-26);camR=damp(camR,sv.calm?0:clamp(-P.vx*.0042,-.16,.16),5,dt);camera.rotateZ(camR);
  const f=G.baseFov+b*(sv.calm?3:13)-(P.brk||0)*6;camera.fov=damp(camera.fov,f,4,dt);camera.updateProjectionMatrix();
  /* the route bends and climbs */
  const q=D*.0011,w=boss?.25:sv.calm?.45:1;U.bend.value.x=damp(U.bend.value.x,(Math.sin(q*2.1)*.00034+Math.sin(q*.9+1)*.00022)*w,1,dt);U.bend.value.y=damp(U.bend.value.y,(Math.sin(q*1.4+2)*.00020-.00004)*w*(mi===1||mi===3?.6:1),1,dt);
}
