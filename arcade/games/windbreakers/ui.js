/* The Last Lightkeepers screens, controls and main loop */
'use strict';
const ALLOC=['Trimming the wick...','Polishing the lens...','Packing scarves...','Checking the left engine...','Asking the weather nicely...','Putting the kettle on...'];
const scr=n=>{for(const s of['title','hangar','comic','over'])$(s).hidden=s!==n};
const hud=v=>{$('hud').hidden=!v;if(v){$('mug').innerHTML=face(sv.pilot);$('mug').style.background=CREW[sv.pilot].bg;$('bossbar').hidden=true;$('cb').textContent='';$('b_sp').firstElementChild.textContent=CREW[sv.pilot].sp.split(' ').pop().toUpperCase();$('spn').textContent=CREW[sv.pilot].sp.toUpperCase();hv={};tipT=0;$('tipc').hidden=true}};
/* ---------- lettering: words pop in one by one. *Stars* and CAPITALS turn into loud comic letters ---------- */
const fmt=(t,gap=.05)=>{let em=false,n=0;return t.split(' ').map(w=>{let on=em;if(w.startsWith('*')){on=em=true;w=w.slice(1)}const m=w.match(/^(.*)\*([^*]*)$/);if(m){w=m[1]+m[2];em=false}if(/^[^a-z]*[A-Z]{3,}[^a-z]*$/.test(w))on=true;return`<span class="w${on?' em':''}" style="--d:${(n++*gap).toFixed(2)}s">${w}</span>`}).join(' ')};
/* ---------- radio ---------- */
let rq=[],rT=0,rCur=0;
const radioClear=()=>{rq=[];rT=0;rCur=0;$('radio').hidden=true};
function say(w,m,t,pr=0){if(!pr&&(rT>0||T-lastTalk<5))return;lastTalk=T;if(pr&&rCur===1&&rT>.4){if(rq.length<3)rq.push([w,m,t]);return}showTalk(w,m,t,pr)}
function showTalk(w,m,t,pr){const r=$('radio');r.hidden=true;void r.offsetWidth;r.hidden=false;const q=r.firstElementChild;q.innerHTML=face(w,m);q.style.background=CREW[w]?CREW[w].bg:w==='tobias'?'#b8cbe6':'#9fd4ff';r.lastElementChild.className='say b-'+w;r.lastElementChild.innerHTML=fmt(t,.035);rT=pr?1.7+t.length*.042:1.7;rCur=pr?1:0;SFX.talk(w)}
/* ---------- which controls is this person using right now? Prompts follow whatever was touched last ---------- */
let dv=matchMedia('(pointer:coarse)').matches?'touch':'keys';
const device=()=>window.__pad&&window.__pad.on?'pad':dv;
const key=k=>device()==='pad'?window.__pad.label({special:'x',roll:'b',boost:'rt'}[k]):{special:'C',roll:'X',boost:'SHIFT'}[k];
addEventListener('pointerdown',e=>{dv=e.pointerType==='touch'?'touch':'keys'},true);addEventListener('keydown',e=>{if(e.isTrusted!==false&&!e.repeat)dv='keys'},true);
/* ---------- pickup pictures, markers and first-time cards ---------- */
const ICON={ring:'<circle cx="24" cy="24" r="13" fill="none" stroke="#1b1430" stroke-width="8"/><circle cx="24" cy="24" r="13" fill="none" stroke="#fff" stroke-width="3"/>',heart:'<path d="M24 40C2 25 9 9 18 10c4 0 6 4 6 6 0-2 2-6 6-6 9-1 16 15-6 30z" fill="#fff" stroke="#1b1430" stroke-width="3"/>',power:'<path d="M10 40V17l5-9 5 9v23zM28 40V17l5-9 5 9v23z" fill="#fff" stroke="#1b1430" stroke-width="3" stroke-linejoin="round"/>',jar:'<circle cx="24" cy="24" r="15" fill="#fff" stroke="#1b1430" stroke-width="3"/><path d="M24 12v24M12 24h24M16 16l16 16M32 16L16 32" stroke="#e3a83a" stroke-width="3"/>'};
const icon=t=>`<svg viewBox="0 0 48 48" aria-hidden="true" style="background:${AURA[t]}">${ICON[t]}</svg>`;
const legend=()=>'<div class="leg">'+Object.keys(PICK).map(t=>`<div>${icon(t)}<span><b>${PICK[t].n}</b><small>${PICK[t].d}</small></span></div>`).join('')+'</div>';
let tipT=0;const tip=t=>{$('tipc').innerHTML=icon(t)+`<span><b>${PICK[t].n}</b><small>${PICK[t].d}. Fly into it!</small></span>`;$('tipc').hidden=false;tipT=3.6};
let alT=0;const alertMsg=t=>{const a=$('alert');a.textContent=t;a.classList.remove('on');void a.offsetWidth;a.classList.add('on')};
const combo=()=>{$('cb').textContent=P&&P.combo>2&&!sv.calm?'x'+P.combo:''};
let bcT=0;const bossCard=(n,id)=>{$('bcard').querySelector('b').textContent=n;$('bmug').innerHTML=`<img src="art/foe-${id}.webp" alt="">`;$('bcard').hidden=false;bcT=3;$('bname').textContent=n};
const bossBar=on=>{if(on)$('bossbar').hidden=false;if(boss){let h=Math.max(0,boss.core.hp);for(const p of boss.parts)h+=Math.max(0,p.hp);$('bossbar').querySelector('i').style.transform=`scaleX(${h/boss.max})`}};
/* ---------- hangar ---------- */
const CALMTXT='Slow and gentle. Fewer storms, soft music, no flashing or shaking, and nobody gets grounded.';
let tab='crew',spin=0,padm=null,sel=Math.min(sv.open,3);
function hangar(t){
  mode='hangar';hud(false);radioClear();clearAll();W.obs.forEach(o=>W.root.remove(o.m));W.obs=[];if(W.cur!==PLACES[0])W.load(0);U.bend.value.set(0,0);D=300;sel=Math.min(sv.open,3);tab=t||tab;killShip(friend);friend=null;swapShip();scr('hangar');draw();A.play(4);
  if(!padm){const k=new Kit();k.add('metal',cyl(6.4,7,.7,48),'#5b6072',[0,0,0]);k.add('metal',cyl(6,6,.12,48),'#8b93a8',[0,.4,0]);k.add('glow',tor(5.6,.1,8,72),'#ffd23f',[0,.46,0],[HP,0,0]);k.add('metal',cyl(3.6,.8,5,24),'#3c4050',[0,-2.8,0]);for(let i=0;i<12;i++){const a=i/12*6.283;k.add('glow',ball(.16,8,6),i%2?'#ff5a3c':'#5ff0ff',[Math.cos(a)*6.7,.1,Math.sin(a)*6.7])}padm=k.proto(false)();scene.add(padm)}
}
function swapShip(){killShip(ship);ship=makeShip(sv.pilot);ship.scale.setScalar(1.3)}
const pips=(n,m=5)=>'<span>'+Array.from({length:m},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')+'</span>';
function draw(){
  const c=CREW[sv.pilot],p=$('panel');$('cash').textContent=Math.floor(sv.bolts)+' BOLTS';$('sn').textContent=c.ship;$('ss').textContent=c.sp+': '+c.spd;$('stand').innerHTML=stand(sv.pilot);document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));$('launch').textContent='LAUNCH: '+MISSIONS[sel].n.toUpperCase();
  if(tab==='crew'){const l=lvl(sv.pilot),x=sv.xp[sv.pilot],a=XPAT[l-1],b=XPAT[l]||x;p.innerHTML='<div class="crew">'+IDS.map(i=>`<button type="button" data-p="${i}" class="${i===sv.pilot?'on':''}" style="background:${CREW[i].bg}" aria-label="${CREW[i].n}">${face(i,i===sv.pilot?'happy':'ok')}<i>${lvl(i)}</i></button>`).join('')+`</div><h2>${c.n}</h2><div class="xp"><i style="width:${l<8?(x-a)/(b-a)*100:100}%"></i><span>Level ${l}${l<8?`: ${b-x} XP to go`:', the top!'}</span></div><p>${c.tag}</p><div class="st">Power${pips(c.st[0])}Shields${pips(c.st[1])}Speed${pips(c.st[2])}</div>`+(sv.perks[sv.pilot].length?'<div class="chips">'+sv.perks[sv.pilot].map(k=>`<span title="${PERKS[k].d}">${PERKS[k].n}</span>`).join('')+'</div>':'')}
  else if(tab==='shop')p.innerHTML=SHOP.map(s=>{const l=sv.up[s.id],m=l>=5,pr=PRICE[l];return`<button type="button" class="item ${m||sv.bolts<pr?'no':''}" data-u="${s.id}"><b>${s.n}</b><small>${s.d}. Now ${s.f(l)}</small><span class="pp">${pips(l).replace(/<\/?span>/g,'')}</span><em>${m?'MAX':pr}</em></button>`}).join('');
  else if(tab==='map')p.innerHTML=MISSIONS.map((m,i)=>`<button type="button" class="item ${i===sel?'on':''} ${i>sv.open?'lock':''}" data-m="${i}" ${i>sv.open?'disabled':''}><b>${i+1}. ${m.n}</b><small>${i>sv.open?'Locked':m.sub}</small><span class="stars">${'★'.repeat(sv.stars[i]||0)}${'☆'.repeat(3-(sv.stars[i]||0))}</span><img class="th" src="art/bg-${THUMB[i]}.webp" alt=""></button>`).join('')+'<p>Stars: light the lamp, clear 70% of the storm, find all 3 lamp lenses.</p>';
  else p.innerHTML=`<h2>Calm skies</h2><p>${CALMTXT}</p><div class="chips"><button type="button" data-c="1" class="${sv.calm?'on':''}">On</button><button type="button" data-c="0" class="${sv.calm?'':'on'}">Off</button></div><h2>How rough?</h2>${sv.calm?'<p>Resting while Calm skies is on.</p>':''}<div class="chips${sv.calm?' rest':''}">${DIFF.map((d,i)=>`<button type="button" data-d="${i}" class="${i===sv.diff?'on':''}">${d.n}</button>`).join('')}</div><h2>Firing</h2><div class="chips"><button type="button" data-a="1" class="${sv.auto?'on':''}">Automatic</button><button type="button" data-a="0" class="${sv.auto?'':'on'}">Hold to fire</button></div><h2>Sound</h2><div class="chips"><button type="button" data-s="1" class="${sv.snd?'on':''}">On</button><button type="button" data-s="0" class="${sv.snd?'':'on'}">Off</button></div><h2>Invert Y (up and down)</h2><div class="chips"><button type="button" data-i="0" class="${sv.inv?'':'on'}">Off</button><button type="button" data-i="1" class="${sv.inv?'on':''}">On</button></div><h2>Controls</h2><p>Touch: drag anywhere to fly.<br>Keys: arrows to fly, Space fire, Shift boost, Z slow, X roll, C special.</p><h2>What to grab</h2>${legend()}`;
}
$('tabs').onclick=e=>{const t=e.target.dataset.t;if(t){tab=t;SFX.ui();draw()}};
$('panel').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.p){sv.pilot=d.p;SFX.talk(d.p);swapShip();spin=2.4}else if(d.u){const l=sv.up[d.u],c=PRICE[l];if(l<5&&sv.bolts>=c){sv.bolts-=c;sv.up[d.u]++;SFX.buy();spin=4}else SFX.no()}else if(d.m){sel=+d.m;SFX.ui()}else if(d.d){sv.diff=+d.d;SFX.ui()}else if(d.c){setCalm(d.c==='1');calmBtn();SFX.ui()}else if(d.i){sv.inv=d.i==='1';SFX.ui()}else if(d.a){sv.auto=d.a==='1';SFX.ui()}else if(d.s){sv.snd=d.s==='1';A.mute(!sv.snd);SFX.ui()}store();draw()};
$('launch').onclick=()=>{A.start();SFX.go();comic(sel)};
/* ---------- comic pages ---------- */
let cp=0;
function comic(i){
  mode='comic';scr('comic');cp=0;const m=MISSIONS[i];$('page').innerHTML=m.comic.map((c,j)=>{const w=c.who==='YOU'?sv.pilot:c.who===sv.pilot&&c.who!=='gale'?c.who:c.who;const y=c.pair==='YOU'?sv.pilot:c.pair;
    return`<div class="pn${c.pair?' duo':''}" style="background:${c.bg}">${scene2d(SCENES[i][j])}<div class="line"><div class="who">${face(w,c.mood)}</div><div class="tx">${c.cap?`<div class="cap">${c.cap}</div>`:''}<div class="bub say b-${w} m-${c.mood}">${fmt(c.say)}</div>${c.sfx?`<div class="sfx">${c.sfx}</div>`:''}${c.say2?`<div class="bub two say b-${y}">${fmt(c.say2)}</div>`:''}</div>${c.pair?`<div class="who r">${face(y,c.pair==='YOU'?'shock':'ok')}</div>`:''}</div></div>`}).join('');fitText();A.play(4);panel();
}
/* make the words as big as each panel allows, and never bigger */
function fitText(){for(const p of $('page').children){const t=p.querySelector('.tx');let s=Math.min(24,Math.max(15,p.clientHeight*.15));const over=()=>{let h=9;for(const k of t.children){h+=k.offsetHeight+s*.3;for(const q of k.querySelectorAll('.w'))if(q.offsetWidth>k.clientWidth-s*1.5)return true}return h>t.clientHeight};t.style.fontSize=s+'px';while(s>10&&over()){s-=.5;t.style.fontSize=s+'px'}}}
function panel(){const L=$('page').children;if(cp<L.length){L[cp].classList.add('in');const c=MISSIONS[sel].comic[cp];SFX.panel();setTimeout(()=>SFX.talk(c.who==='YOU'?sv.pilot:c.who),180);cp++;$('next').textContent=cp<L.length?'NEXT':'FLY'}else fly()}
$('next').onclick=e=>{e.stopPropagation();panel()};$('comic').onclick=()=>{if(cp<$('page').children.length)panel()};$('skip').onclick=e=>{e.stopPropagation();fly()};
/* build and upload everything a mission needs before it starts, so nothing freezes mid flight */
function warm(){
  const g=new THREE.Group(),add=m=>{m.traverse(c=>c.frustumCulled=false);m.scale.setScalar(.01);g.add(m)};if(mode==='fly'){
    for(const n of['drone','dart','bagger','turret','mine'])add(M.get('foes',n));for(const n of['ring','heart','power','jar'])add(M.get('items',n));{const id=MISSIONS[mi].boss.id;add(M.painted(id));add(M.orb());add(M.halo(2));for(const n of[id,id+'-open','orb'])G.r.initTexture(M.art[n])}
    for(const k of['arch','pillar'])W.obstacle(k,0,-400,D+60);if(!W.lh){const L=W.buildLighthouse(mi);L.g.position.set(0,-30,-D-120)}W.lh.g.visible=true;W.lh.g.traverse(o=>o.frustumCulled=false);for(const c in AURA)add(M.aura(AURA[c],1));add(new THREE.Mesh(BEAM,beamMat()));FX.shield.visible=true;FX.shield.position.set(0,8,-D-40);FX.wp[0].m.visible=true;FX.wp[0].m.position.set(0,8,-D-40);const f=new THREE.Mesh(new THREE.PlaneGeometry(1,1),MAT.flash);add(f);for(const w of FX.words)G.r.initTexture(w.map);FX.shots([{x:0,y:-300,z:-50,vx:0,vy:0,vz:-1,s:1}],[{x:0,y:-300,z:-50,vx:0,vy:0,vz:1,s:1}],D)}
  g.position.set(0,8,-D-60);scene.add(g);if(mode==='fly')flyCam(.016);G.render();scene.remove(g);if(W.lh)W.lh.g.visible=false;FX.shield.visible=false;FX.wp[0].m.visible=false;FX.wp[0].t=9;for(const o of W.obs)W.root.remove(o.m);W.obs=[];G.r.compile(scene,camera)}
const busy=f=>{$('tip').textContent=pick(ALLOC);$('load').hidden=false;mode='load';setTimeout(()=>setTimeout(()=>{f();warm();last=0;$('load').hidden=true},30),40)};
const fly=()=>{SFX.go();busy(()=>{scr(null);if(padm)padm.visible=false;begin(sel)})};
/* ---------- endings ---------- */
function lost(){hud(false);radioClear();sv.bolts+=run.bolts;sv.xp[sv.pilot]+=Math.round(run.xp*.6);store();scr('over');$('ocard').innerHTML=`<h2>GROUNDED</h2><div class="talk"><div class="mug">${face('gale','ok')}</div><p>${pick(['You have lost a wing, dear. We have more wings.','I have seen worse. I have flown worse. Again?','Everyone got out. That is the only score I keep.'])}</p></div><p>You keep your ${Math.floor(run.bolts)} bolts. Spend them on the ship.</p><div class="row"><button class="go" type="button" id="o1">TRY AGAIN</button><button class="go alt" type="button" id="o2">HANGAR</button></div>`;$('o1').onclick=()=>perkGate(fly);$('o2').onclick=()=>perkGate(()=>busy(()=>hangar('shop')))}
function won(){
  hud(false);radioClear();const m=MISSIONS[mi],pc=run.total?run.kills/run.total:1,st=1+(pc>=.7?1:0)+(run.jars>=3?1:0),first=sv.open===mi;const bonus=60+mi*40+st*20;sv.bolts+=run.bolts+bonus;sv.xp[sv.pilot]+=run.xp+100;sv.stars[mi]=Math.max(sv.stars[mi]||0,st);if(first)sv.open=Math.min(4,mi+1);sel=Math.min(3,mi+1);store();
  scr('over');const e=m.end;if(mi===3){e.say='The storm is not fighting any more. Come up to the lamp, dear. Wick has the door.'}$('ocard').innerHTML=`<h2>${mi===3?'THE LAST LAMP':'THE LIGHT IS LIT'}</h2><div class="big">${'★'.repeat(st)}${'☆'.repeat(3-st)}</div><div class="tot"><div><b>${Math.round(pc*100)}%</b>cleared</div><div><b>${run.jars}/3</b>lenses</div><div><b>+${Math.floor(run.bolts+bonus)}</b>bolts</div><div><b>+${run.xp+100}</b>XP</div></div><div class="talk"><div class="mug">${face(e.who,e.mood)}</div><p>${e.say}</p></div><button class="go" type="button" id="o1">${'CONTINUE'}</button>`;$('o1').onclick=()=>perkGate(mi===3?choose:()=>busy(()=>hangar('shop')));A.play(4);SFX.jar()}
/* the last lamp */
function choose(){
  scr('over');$('ocard').innerHTML=`<h2>THE LAST LAMP</h2><div class="talk"><div class="mug">${face(sv.pilot,'ok')}</div><p>${CHOICE.say}</p></div><div class="pk two">${['a','b'].map(k=>`<button type="button" data-k="${k}"><b>${CHOICE[k].b}</b><small>${CHOICE[k].s}</small></button>`).join('')}</div>`;
  $('ocard').querySelector('.pk').onclick=e=>{const b=e.target.closest('button');if(!b)return;const c=CHOICE[b.dataset.k];sv.end={...(sv.end||{}),[b.dataset.k]:1};store();SFX.lamp();
    $('ocard').innerHTML=`<h2>${c.h}</h2><div class="finale">${scene2d(b.dataset.k==='a'?['isles',1,50,22]:['road',1,60,40])}<div>${stand('tobias')}${stand(sv.pilot)}${stand('gale')}</div></div><p class="fin">${c.t}</p><p>${sv.end.a&&sv.end.b?'You have seen both endings.':'There is another way this could have gone.'}</p><button class="go" type="button" id="o1">HOME</button>`;$('o1').onclick=()=>busy(()=>hangar('map'))}
}
/* a perk to choose for every level gained */
function perkGate(next){
  const id=sv.pilot,have=sv.perks[id],due=lvl(id)-1-have.length,left=Object.keys(PERKS).filter(k=>!have.includes(k));if(due<=0||!left.length){next();return}
  const o=[];while(o.length<3&&left.length)o.push(left.splice(Math.random()*left.length|0,1)[0]);scr('over');SFX.buy();$('ocard').innerHTML=`<h2>LEVEL ${have.length+2}!</h2><div class="talk"><div class="mug" style="background:${CREW[id].bg}">${face(id,'happy')}</div><p>${CREW[id].n} learned something. Pick one.</p></div><div class="pk">${o.map(k=>`<button type="button" data-k="${k}"><b>${PERKS[k].n}</b><small>${PERKS[k].d}</small></button>`).join('')}</div>`;
  $('ocard').querySelector('.pk').onclick=e=>{const b=e.target.closest('button');if(!b)return;have.push(b.dataset.k);store();SFX.jar();perkGate(next)}}
function pause(){if(mode!=='fly'||P.dead||endT>0)return;mode='pause';scr('over');$('ocard').innerHTML=`<h2>PAUSED</h2><div class="talk"><div class="mug">${face('gale','happy')}</div><p>Take your time, dear. The weather will wait. It never does, but say it firmly.</p></div><div class="row"><button class="go" type="button" id="o1">KEEP FLYING</button><button class="go alt" type="button" id="o3">SOUND ${sv.snd?'OFF':'ON'}</button><button class="go alt" type="button" id="o4">INVERT Y: ${sv.inv?'ON':'OFF'}</button><button class="go alt" type="button" id="o2">HANGAR</button></div>${legend()}`;$('o1').onclick=resume;$('o2').onclick=()=>busy(()=>hangar('map'));$('o4').onclick=()=>{sv.inv=!sv.inv;store();SFX.ui();$('o4').textContent='INVERT Y: '+(sv.inv?'ON':'OFF')};$('o3').onclick=()=>{sv.snd=!sv.snd;A.mute(!sv.snd);store();$('o3').textContent='SOUND '+(sv.snd?'OFF':'ON')}}
function resume(){scr(null);mode='fly';last=0}
const calmBtn=()=>{$('calm').innerHTML=`<b>CALM SKIES: ${sv.calm?'ON':'OFF'}</b><small>For younger pilots</small>`;$('calm').classList.toggle('on',sv.calm)};
$('calm').onclick=()=>{A.start();setCalm(!sv.calm);calmBtn();SFX.ui()};
$('pause').onclick=pause;$('play').onclick=()=>{A.start();setCalm(sv.calm);A.mute(!sv.snd);SFX.go();hangar(sv.open?'map':'crew')};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();A.ctx&&A.ctx.suspend()}else A.ctx&&A.ctx.resume()});
addEventListener('pointerdown',()=>{if(A.ctx&&A.ctx.state==='suspended')A.ctx.resume()});
/* ---------- controls ---------- */
{let id=null,lx=0,ly=0,tp=0;const t=$('touch');t.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;lx=e.clientX;ly=e.clientY;try{t.setPointerCapture(id)}catch(_){}inp.fire=true;});
  t.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const k=G.w<G.h?33/G.w:38/G.w*1.25;inp.dx+=(e.clientX-lx)*k;inp.dy-=(e.clientY-ly)*k;lx=e.clientX;ly=e.clientY});const up=e=>{if(e.pointerId===id){id=null;inp.fire=false}};for(const n of['pointerup','pointercancel'])t.addEventListener(n,up);
  const btn=(b,d,u)=>{const e=$(b);e.addEventListener('pointerdown',v=>{v.preventDefault();e.classList.add('dn');d()});for(const n of['pointerup','pointercancel','pointerleave'])e.addEventListener(n,()=>{e.classList.remove('dn');u&&u()})};btn('b_boost',()=>inp.boost=true,()=>inp.boost=false);btn('b_roll',()=>roll());btn('b_sp',()=>special());btn('spb',()=>special())}
const K={};const kx=()=>{inp.x=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0);inp.y=(K.ArrowUp||K.KeyW?1:0)-(K.ArrowDown||K.KeyS?1:0);inp.boost=!!(K.ShiftLeft||K.ShiftRight);inp.brake=!!K.KeyZ;inp.fire=!!K.Space};
addEventListener('keydown',e=>{if(mode!=='fly'){if(e.code==='Escape'&&mode==='pause'&&!e.repeat)resume();else if(mode==='comic'&&e.code==='Space'){e.preventDefault();panel()}return}if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.repeat)return;K[e.code]=1;kx();if(e.code==='KeyX')roll();if(e.code==='KeyC')special();if(e.code==='Escape'||e.code==='KeyP')pause()});
addEventListener('keyup',e=>{if(!K[e.code])return;K[e.code]=0;kx()});addEventListener('blur',()=>{for(const k in K)K[k]=0;kx()});
window.PADCFG={mode:()=>mode==='fly'?'play':mode==='load'?'off':'menu',
  play:{a:{down(){inp.fire=true},up(){inp.fire=false}},rt:{down(){inp.boost=true},up(){inp.boost=false}},lt:{down(){inp.brake=true},up(){inp.brake=false}},b:()=>roll(),lb:()=>roll(1),rb:()=>roll(-1),x:()=>special(),y:()=>special(),menu:()=>pause(),up:{down(){inp.y=1},up(){inp.y=0}},down:{down(){inp.y=-1},up(){inp.y=0}},left:{down(){inp.x=-1},up(){inp.x=0}},right:{down(){inp.x=1},up(){inp.x=0}}},
  on:{menu:m=>{if(m!=='play'&&mode==='pause')resume();else return false},lb:m=>{if(mode!=='hangar')return false;cyc(-1)},rb:m=>{if(mode!=='hangar')return false;cyc(1)}},
  hide:['#pads'],prefer:'#play,#next,#o1,.pk button,#launch',back:()=>{if(mode==='pause')resume()},
  help:[['Fly','Left stick'],['Fire','{a}'],['Special','{x}'],['Roll','{b}, {lb} or {rb}'],['Boost and slow','{rt} and {lt}'],['Pause','{menu}'],['Hangar tabs','{lb} and {rb}']]};
const cyc=d=>{const L=['crew','shop','map','opt'];tab=L[(L.indexOf(tab)+d+4)%4];SFX.ui();draw()};
/* ---------- main loop ---------- */
let last=0,sm=16,avg=16,frames=0,was=0,settled=false;
function idle(dt){
  T+=dt;const h=mode==='hangar'||mode==='comic',por=G.w<G.h;FX.shots([],[],D);for(const m of FX.bolts)m.count=0;FX.shield.visible=false;
  if(h){spin=damp(spin,.35,1.5,dt);ship.rotation.y+=spin*dt;ship.position.set(0,9.2+Math.sin(T*1.6)*.22,-D);ship.body.rotation.z=Math.sin(T*1.1)*.05;flames(ship,-.2);ship.tr.forEach(t=>t.clear());if(padm){padm.visible=true;padm.position.set(0,5.6,-D)}
    const r=por?19:14.5;camera.position.set(-3.5,13.4,-D+r);camera.lookAt(0,8.6,-D);camera.fov=por?58:50;const pw=por?0:Math.min(400,G.w*.5)+16;camera.setViewOffset(G.w,G.h,pw/2,por?G.h*.235:G.h*.03,G.w,G.h)}
  else{D+=26*dt;if(padm)padm.visible=false;camera.clearViewOffset();fleet.forEach((s,i)=>{const o=[[9.5,8.6,-3],[19,14,-16],[3,17,-34],[22,6.5,-9]][i];s.visible=true;s.position.set((por?o[0]*.5-3:o[0])+Math.sin(T*.8+i)*.7,o[1]+Math.sin(T*1.1+i*2)*.6+(por?-2:0),-D+o[2]);s.rotation.set(.04,.12,Math.sin(T*.8+i+1)*.12);flames(s,.5);s.updateMatrixWorld();s.tr.forEach((t,j)=>{_v.set(j?-M.tips[s.pid]:M.tips[s.pid],.3,.4).applyMatrix4(s.body.matrixWorld);t.push(_v.x,_v.y,_v.z,.5)})});camera.position.set(-6,6.5,-D+(por?26:19));camera.lookAt(por?1:3,por?12:10,-D-10);camera.fov=G.baseFov;U.bend.value.set(.00014,0)}
  camera.updateProjectionMatrix();
}
let fleet=[];
function frame(t){
  requestAnimationFrame(frame);let raw_=last?t-last:16;last=t;sm=mix(sm,Math.min(raw_,45),.25);const dt=sm/1000;if(mode==='load')return;
  /* keep it smooth: if this device cannot keep up, draw a slightly softer picture. If that did not help
     (a phone saving power, say), put the sharp picture back and leave it alone. Remembered for next time */
  if(mode==='fly'&&!settled){avg=mix(avg,Math.min(raw_,45),.04);if(++frames>110){
    if(was&&avg>was*.93){G.lv--;G.targets();settled=true}else if(avg>19.5&&G.lv<3){was=avg;G.lv++;G.targets()}else was=0;
    frames=0;if(sv.lv!==G.lv){sv.lv=G.lv;store()}}}
  tick(dt);const k=$('key');if(mode!=='title'||!k.naturalWidth)G.render();
}
function tick(dt){
  if(mode==='pause')return;U.time.value+=dt;slowT-=dt;slow=damp(slow,slowT>0?.32:1,7,dt);const sd=dt*slow;
  if(rT>0&&(rT-=dt)<=0){$('radio').hidden=true;rCur=0;if(rq.length)showTalk(...rq.shift(),1)}if(bcT>0&&(bcT-=dt)<=0)$('bcard').hidden=true;if(tipT>0&&(tipT-=dt)<=0)$('tipc').hidden=true;
  if(mode==='fly'||mode==='won'||mode==='lost'){
    if(camera.view)camera.clearViewOffset();fleet.forEach(s=>s.visible=false);const ps=window.PADSTICK;if(mode==='fly'&&window.__pad&&window.__pad.on&&ps){inp.x=ps.x||(K.l||0);inp.y=-ps.y}
    step(sd);flyCam(sd);paint();if(A.wg&&A.ctx){A.wg.gain.value=mode==='fly'?.05+(P.bst?.10:0):.02;A.wf.frequency.value=380+V*5}
  }else{idle(dt);if(A.wg)A.wg.gain.value=.02}
  FX.D=D;FX.update(sd);W.update(D,sd);G.flash.intensity=sv.calm?0:damp(G.flash.intensity,0,7,dt);flashT=Math.max(0,flashT-dt*1.7);
  const o=G.p.out.uniforms;o.sp.value=damp(o.sp.value,mode==='fly'&&P.bst&&!sv.calm?1:0,5,dt);o.hurt.value=mode==='fly'?hurtT*.55+(P.hp<P.max*.3&&!P.dead&&!sv.calm?.16+Math.sin(T*6)*.08:0):0;o.wht.value=flashT*(sv.calm?.15:.75);W.sU.sp.value=o.sp.value;W.sU.col.value.set('#ffffff');
  const L=G.lightDir;G.sun.target.position.set(P&&mode!=='title'?P.x*.5:0,8,-D-14);G.sun.position.copy(G.sun.target.position).addScaledVector(L,130);
}
/* flight display */
let hv={};const setv=(k,v,f)=>{if(hv[k]!==v){hv[k]=v;f(v)}};
function paint(){
  setv('hp',Math.round(P.hp/P.max*200)/200,v=>{$('hp').firstElementChild.style.transform=`scaleX(${v})`;$('hp').classList.toggle('lo',v<.3)});setv('bo',Math.round(P.boost)/100,v=>$('bo').firstElementChild.style.transform=`scaleX(${v})`);setv('nb',Math.floor(run.bolts),v=>$('nb').textContent=v);const d=device();setv('dev',d,v=>{document.body.dataset.dev=v;hv.sp=hv.pr=null;for(const[b,k]of[['b_boost','boost'],['b_roll','roll'],['b_sp','special']])$(b).dataset.k=v==='keys'?key(k):''});
  const full=P.sp>=100;setv('sp',Math.floor(P.sp),v=>{$('b_sp').style.setProperty('--p',v);$('spi').style.transform=`scaleX(${v/100})`;$('b_sp').classList.toggle('full',full);$('spb').classList.toggle('full',full)});
  setv('pr',full?d==='touch'?'TAP!':'PRESS '+key('special'):Math.floor(P.sp)+'%',v=>$('spk').textContent=v);
  setv('rdy',full,v=>{if(v&&(sv.seen.spec|0)<4){sv.seen.spec=(sv.seen.spec|0)+1;store();alertMsg(CREW[sv.pilot].sp.toUpperCase()+' READY! '+(d==='touch'?'TAP IT':'PRESS '+key('special')))}});
  /* power ups that are running, with the time left */
  const on=P.pw>0?'power':'';setv('pwn',on,v=>{$('run').hidden=!v;if(v)$('run').innerHTML=icon(v)+'<b>DOUBLE BLASTERS</b><i></i>'});if(on)setv('pwt',Math.ceil(P.pw*4),v=>$('run').lastElementChild.style.transform=`scaleX(${Math.min(1,v/56)})`);
  marks();
  const r=$('ret');_p.set(P.ax,P.ay,-D-75).applyMatrix4(camera.matrixWorldInverse);_p.x+=U.bend.value.x*_p.z*_p.z;_p.y+=U.bend.value.y*_p.z*_p.z;_p.applyMatrix4(camera.projectionMatrix);r.style.transform=`translate(${((_p.x*.5+.5)*G.w).toFixed(1)}px,${((.5-_p.y*.5)*G.h).toFixed(1)}px)`;r.classList.toggle('lock',!!P.lock);r.style.display=P.dead||endT>0?'none':'';
}
/* a labelled marker over each pickup ahead. It waits at the edge of the screen if the pickup is out of view */
const MK=[];
function marks(){
  const L=P.dead||endT>0?[]:items.filter(q=>{const z=D-q.d;return z>-330&&z<-9}).sort((a,b)=>a.d-b.d).slice(0,3);
  for(let i=0;i<3;i++){let m=MK[i];if(!m){const e=document.createElement('div');e.className='mk';$('marks').append(e);m=MK[i]={e,t:'',on:false,near:false};if(!i)e.classList.add('lead')}const q=L[i];if(!!q!==m.on){m.on=!!q;m.e.style.display=q?'':'none'}if(!q)continue;
    if(m.t!==q.type){m.t=q.type;m.e.innerHTML=icon(q.type)+`<b>${PICK[q.type].n}</b>`;m.e.style.setProperty('--c',AURA[q.type])}
    const z=D-q.d,p=_p.set(q.x,q.y+(q.type==='ring'?5:3),-q.d).applyMatrix4(camera.matrixWorldInverse);p.x+=U.bend.value.x*p.z*p.z;p.y+=U.bend.value.y*p.z*p.z;p.applyMatrix4(camera.projectionMatrix);
    const pt=G.w<G.h,x=clamp((p.x*.5+.5)*G.w,58,G.w-58),y=clamp((.5-p.y*.5)*G.h,pt?150:92,G.h-(pt?230:110)),k=clamp(1.1+z/420,.72,1.05),near=z>-120;if(near!==m.near){m.near=near;m.e.classList.toggle('near',near)}
    m.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${k.toFixed(3)})`;m.e.style.opacity=z>-26?.35:1}
}
/* ---------- begin ---------- */
const fit=()=>{if(G.w!==innerWidth||G.h!==innerHeight)G.size(innerWidth,innerHeight);if(mode==='pause'||mode==='load')return};
addEventListener('resize',()=>{clearTimeout(fit.t);fit.t=setTimeout(()=>{fit();if(mode==='comic')fitText();setTimeout(()=>{fit();if(mode==='comic')fitText()},350)},60)});
/* if the device takes the graphics away (it happens when memory runs low), stop cleanly instead of freezing */
$('gl').addEventListener('webglcontextlost',e=>{e.preventDefault();store();mode='load';A.ctx&&A.ctx.suspend();$('load').hidden=false;$('load').querySelector('b').textContent='LET US TRY THAT AGAIN';$('tip').textContent='Your device needed a breather. Tap to carry on. Everything you earned before this flight is safe.';$('load').onclick=()=>location.reload()});
setTimeout(async()=>{
  try{await Promise.race([Promise.all([document.fonts.load('40px Bangers'),document.fonts.load('800 16px Nunito'),document.fonts.load('700 16px "Comic Neue"'),document.fonts.load('16px Chewy'),$('key').decode()]),new Promise(r=>setTimeout(r,1800))])}catch(e){}
  try{
    G.lv=clamp(sv.lv|0,0,3);G.init($('gl'));buildMaterials();W.initStreaks();W.clouds=new Clouds(70);G.onLevel=l=>W.clouds.thin(l);FX.init();setCalm(sv.calm);calmBtn();G.size(innerWidth,innerHeight);W.load(0);fleet=['june','brick','ink','pip'].map(makeShip);mode='title';scr('title');$('load').hidden=true;requestAnimationFrame(frame);
  }catch(e){console.error(e);$('load').querySelector('b').textContent='NO LIGHT HERE';$('tip').textContent='This game needs 3D graphics, and this browser could not start them. Try reloading, or a newer phone or browser.'}
},30);
window.__wb={get s(){return{mode,D,hp:P&&P.hp,max:P&&P.max,foes:foes.length,boss:boss&&{on:boss.on,open:boss.open,parts:boss.parts.map(p=>p.hp|0),core:boss.core.hp|0,dead:boss.dead},run,T}},
  /* test pilot: chases targets, dodges, uses everything */
  bot(sec,dt=1/60){let n=0;const st=D;while(n<sec&&mode==='fly'){n+=dt;let tx=Math.sin(T*.7)*5,ty=10+Math.sin(T*.5)*3;const tg=targets().filter(t=>t.z>-140&&t.z<-18).sort((a,b)=>b.z-a.z)[0];if(tg){tx=tg.x;ty=tg.y}for(const q of[...items.map(i=>({x:i.x,y:i.y,z:D-i.d}))])if(q.z>-70&&q.z<0){tx=q.x;ty=q.y}
      for(const o of W.obs){const oz=D-o.D;if(oz>-75&&oz<6)for(const q of o.boxes){if(Math.abs(tx-o.m.position.x-q[0])<q[3]+2.4&&Math.abs(ty-o.y-q[1])<q[4]+2)tx=o.m.position.x+q[0]+(o.boxes.length>1?-Math.sign(q[0])*(q[3]+4):(tx>o.m.position.x?1:-1)*(q[3]+3.4))}}
      for(const b of en)if(b.z>-22&&b.z<0&&Math.hypot(b.x-P.x,b.y-P.y)<4&&P.rollCd<=0){roll();break}for(const b of beams)if(b.t<1.8){if(b.h&&Math.abs(P.y-b.p)<4)ty=b.p+(b.p>10?-5:5);if(!b.h&&Math.abs(P.x-b.p)<4)tx=b.p+(b.p>0?-6:6)}
      if(boss&&boss.ch)tx=boss.ch.x>0?-14:14;if(boss&&boss.suck>0){inp.boost=true}else inp.boost=false;
      P.tx=clamp(tx,-BX(),BX());P.ty=clamp(ty,2,19);if(P.sp>=100&&tg)special();tick(dt)}inp.boost=false;return{sec:+n.toFixed(1),from:st|0,D:D|0,mode,hp:P.hp|0,run:{...run}}}};
