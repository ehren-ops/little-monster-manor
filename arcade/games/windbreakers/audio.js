/* The Last Lightkeepers sound: every note and boom is made here, no files */
'use strict';
const A={on:true,ctx:null};
A.start=()=>{try{if(!A.ctx){const C=window.AudioContext||window.webkitAudioContext;A.ctx=new C();const c=A.ctx;A.comp=c.createDynamicsCompressor();A.comp.threshold.value=-16;A.out=c.createGain();A.out.gain.value=A.on?.8:0;A.comp.connect(A.out);A.out.connect(c.destination);
  A.mus=c.createGain();A.mus.gain.value=.34;A.mus.connect(A.comp);A.sfx=c.createGain();A.sfx.gain.value=.62;A.sfx.connect(A.comp);
  const n=c.sampleRate*1.5,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;A.nb=b;
  const e=c.createDelay(1);e.delayTime.value=.29;const f=c.createGain();f.gain.value=.32;e.connect(f);f.connect(e);const w=c.createGain();w.gain.value=.28;e.connect(w);w.connect(A.mus);A.echo=e;
  A.wind=c.createBufferSource();A.wind.buffer=b;A.wind.loop=true;A.wf=c.createBiquadFilter();A.wf.type='bandpass';A.wf.frequency.value=420;A.wf.Q.value=.6;A.wg=c.createGain();A.wg.gain.value=0;A.wind.connect(A.wf);A.wf.connect(A.wg);A.wg.connect(A.sfx);A.wind.start();
  A.next=c.currentTime+.1;A.step=0;setInterval(A.tick,60)}if(A.ctx.state==='suspended')A.ctx.resume()}catch(e){}};
A.mute=v=>{A.on=!v;if(A.out)A.out.gain.value=A.on?.8:0};
const hz=n=>440*Math.pow(2,(n-69)/12);
A.tone=(f,d,o={})=>{const c=A.ctx;if(!c)return;const t=o.t||c.currentTime,s=c.createOscillator(),g=c.createGain();s.type=o.w||'square';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.v||.2,t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0008,t+d);let n=s;if(o.lp){const q=c.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(o.lp,t);q.frequency.exponentialRampToValueAtTime(Math.max(80,o.lp*(o.lpt||.3)),t+d);q.Q.value=o.q||2;s.connect(q);n=q}n.connect(g);g.connect(o.b||A.sfx);if(o.e)g.connect(A.echo);s.start(t);s.stop(t+d+.02)};
A.noise=(d,o={})=>{const c=A.ctx;if(!c)return;const t=o.t||c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=A.nb;f.type=o.w||'lowpass';f.frequency.setValueAtTime(o.f||900,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+d);f.Q.value=o.q||.8;g.gain.setValueAtTime(o.v||.3,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(g);g.connect(o.b||A.sfx);s.start(t,Math.random()*.4,d+.05)};
let lastShot=0;
const SFX={
  shot:p=>{const n=performance.now();if(n-lastShot<70)return;lastShot=n;({june:()=>A.tone(1300,.09,{to:420,v:.07}),brick:()=>{A.tone(420,.12,{to:110,v:.11,w:'sawtooth',lp:1800})},pip:()=>A.tone(2200,.07,{to:900,v:.05,w:'sawtooth'}),ink:()=>A.tone(880,.1,{to:1500,v:.05,w:'triangle'})}[p]||(()=>{}))()},
  hit:()=>A.tone(320,.05,{to:180,v:.07}),tink:()=>A.tone(2600,.05,{v:.035,w:'triangle'}),
  boom:()=>{A.noise(.5,{f:1600,to:90,v:.5});A.tone(150,.35,{to:38,v:.4,w:'sine'})},big:()=>{A.noise(1.3,{f:2400,to:60,v:.8});A.tone(110,1,{to:26,v:.7,w:'sine'});A.noise(.25,{w:'highpass',f:3000,v:.25})},
  ow:()=>{A.noise(.25,{f:2600,to:300,v:.45});A.tone(220,.25,{to:70,v:.25,w:'sawtooth'})},bolt:()=>{A.tone(1175,.07,{v:.09});A.tone(1760,.14,{v:.09,t:A.ctx&&A.ctx.currentTime+.06})},
  ring:()=>[0,4,7,12].forEach((n,i)=>A.tone(hz(74+n),.22,{v:.12,w:'triangle',t:A.ctx&&A.ctx.currentTime+i*.055,e:1})),jar:()=>[0,3,7,10,14,19].forEach((n,i)=>A.tone(hz(72+n),.5,{v:.12,w:'sine',t:A.ctx&&A.ctx.currentTime+i*.08,e:1})),
  roll:()=>A.noise(.45,{w:'bandpass',f:500,to:2600,q:2,v:.4}),boost:()=>{A.noise(.8,{w:'bandpass',f:300,to:1800,q:1,v:.5})},spec:()=>{A.tone(90,.9,{to:900,v:.25,w:'sawtooth',lp:3000,lpt:1});A.noise(.9,{f:300,to:5000,v:.4})},
  ui:()=>A.tone(620,.06,{v:.1,w:'triangle'}),go:()=>{A.tone(520,.09,{v:.13});A.tone(780,.18,{v:.13,t:A.ctx&&A.ctx.currentTime+.08})},buy:()=>[0,5,9,12].forEach((n,i)=>A.tone(hz(69+n),.13,{v:.12,t:A.ctx&&A.ctx.currentTime+i*.05})),no:()=>A.tone(170,.18,{to:120,v:.14,w:'sawtooth'}),
  warn:()=>{for(let i=0;i<3;i++)A.tone(700,.16,{to:480,v:.13,w:'square',lp:1800,t:A.ctx&&A.ctx.currentTime+i*.22})},panel:()=>{A.noise(.12,{f:3000,to:700,v:.35});A.tone(190,.12,{to:90,v:.25,w:'sine'})},thunder:()=>{A.noise(2.2,{f:260,to:50,v:.5});A.noise(.5,{f:900,to:120,v:.22})},lamp:()=>{[0,4,7,11,14,19,23].forEach((n,i)=>A.tone(hz(57+n),2.4,{v:.13,w:'triangle',a:.05,t:A.ctx&&A.ctx.currentTime+i*.09,e:1}));A.noise(1.6,{w:'bandpass',f:300,to:4200,q:.7,v:.35})},warn1:()=>A.tone(880,.09,{v:.1,w:'square',lp:2400}),laser:()=>A.tone(1800,.7,{to:140,v:.17,w:'sawtooth',lp:5000}),
  talk:p=>{const c=A.ctx;if(!c)return;const v=CREW[p]?CREW[p].v:p==='tobias'?165:300;for(let i=0;i<5;i++)A.tone(v*(1+(Math.random()-.4)*.45),.06,{v:.07,w:p==='brick'||p==='tobias'?'sawtooth':'triangle',lp:2400,t:c.currentTime+i*.075+Math.random()*.02})}};
/* ---- music: chords, bass, drums, a tune ---- */
const SONGS=[{bpm:132,ch:[[62,66,69],[59,62,66],[55,59,62],[57,61,64]],ld:[74,0,78,81,0,78,76,0,74,0,71,74,0,76,0,0,71,0,74,79,0,78,74,0,76,0,73,76,0,81,0,0],w:'square'},
 {bpm:138,ch:[[57,60,64],[53,57,60],[55,59,62],[52,56,59]],ld:[69,0,72,0,76,74,72,0,69,0,65,0,72,71,69,0,67,0,71,0,74,72,71,0,68,0,71,0,76,0,75,0],w:'sawtooth'},
 {bpm:124,ch:[[54,57,61],[50,54,57],[57,61,64],[52,56,59]],ld:[73,0,0,76,0,0,78,0,76,0,0,73,0,0,69,0,73,0,0,76,0,0,81,0,80,0,0,76,0,0,71,0],w:'sawtooth'},
 {bpm:146,ch:[[50,53,57],[46,50,53],[48,52,55],[45,49,52]],ld:[74,0,77,0,81,0,77,74,70,0,74,0,77,0,74,70,72,0,76,0,79,0,76,72,73,0,76,0,81,0,79,76],w:'square'},
 {bpm:100,ch:[[62,66,69],[55,59,62],[59,62,66],[57,61,64]],ld:[0,0,78,0,0,0,76,0,0,0,74,0,0,71,0,0,0,0,74,0,0,0,78,0,0,0,76,0,0,0,0,0],w:'triangle',soft:1}];
A.song=4;A.boss=false;A.play=(i,b=false)=>{if(A.song!==i||A.boss!==b){A.song=i;A.boss=b;A.step=0}};
A.tick=()=>{const c=A.ctx;if(!c||c.state!=='running')return;if(A.next<c.currentTime-.3)A.next=c.currentTime+.05;const s=SONGS[A.song],q=60/(s.bpm*(A.boss?1.1:1))/4;
  while(A.next<c.currentTime+.18){const t=A.next,i=A.step,b=i%16,ch=s.ch[(i/16|0)%4].map(n=>n-(A.boss?2:0)),bar=i/16|0,M=A.mus;
    if(!s.soft){if(b%4===0)A.tone(140,.16,{to:42,v:.75,w:'sine',t,b:M});if(b%8===4){A.noise(.17,{f:2600,w:'bandpass',q:.6,v:.5,t,b:M});A.tone(210,.09,{to:120,v:.2,w:'triangle',t,b:M})}A.noise(b%4===2?.09:.035,{w:'highpass',f:7500,v:b%2?.10:.2,t,b:M});if(A.boss&&b%4===3)A.tone(110,.07,{to:60,v:.4,w:'sine',t,b:M})}
    const r=ch[0]-24;if(s.soft?b%8===0:[0,3,6,8,11,14].includes(b)||A.boss&&b%2===0)A.tone(hz(r+(b===11||b===6?12:0)),q*(s.soft?7:1.7),{w:'sawtooth',v:.32,lp:s.soft?500:900,lpt:.35,q:5,t,b:M});
    if(b%2===0)A.tone(hz(ch[(i/2|0)%3]+(i%8<4?12:24)),q*1.5,{w:s.soft?'triangle':'square',v:s.soft?.1:.065,lp:2600,t,b:M,e:1});if(b===0)for(const n of ch)A.tone(hz(n),q*15,{w:'sawtooth',v:.05,a:.12,lp:1300,lpt:.8,q:.5,t,b:M});
    const l=s.ld[i%32];if(l&&(s.soft||bar%8>=2))A.tone(hz(l-(A.boss?2:0)),q*2.6,{w:s.w,v:s.soft?.13:.10,lp:3400,lpt:.5,a:.012,t,b:M,e:1});A.next+=q;A.step++}};
