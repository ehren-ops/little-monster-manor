window.SNDCFG={"music":{"spr-1":[49.65517,0.84],"spr-2":[67.5,0.84],"spr-3":[49.65517,0.84]},"sfx":{"hop":2,"card":3,"flip":1,"turn":1,"good":3,"mega":1,"magic":2,"sprinkle":1,"munch":2,"chime":2,"honey":2,"sour":1,"back":1,"troll":2,"stomp":2,"laugh":2,"win":1,"clap":1,"pop":2,"click":1},"loops":{"birds":12.8},"pack":{"back1":[0,4850],"birds":[4850,105369],"card1":[110219,1924],"card2":[112143,5268],"card3":[117411,2133],"chime1":[119544,10910],"chime2":[130454,8821],"clap1":[139275,32017],"click1":[171292,879],"flip1":[172171,18225],"good1":[190396,11119],"good2":[201515,9657],"good3":[211172,8403],"honey1":[219575,4432],"honey2":[224007,2760],"hop1":[226767,1297],"hop2":[228064,1715],"laugh1":[229779,15508],"laugh2":[245287,18016],"magic1":[263303,9448],"magic2":[272751,13418],"mega1":[286169,6731],"munch1":[292900,5268],"munch2":[298168,5268],"pop1":[303436,1924],"pop2":[305360,2133],"sour1":[307493,2969],"sprinkle1":[310462,21359],"stomp1":[331821,4014],"stomp2":[335835,4223],"troll1":[340058,6940],"troll2":[346998,6522],"turn1":[353520,7985],"win1":[361505,8403]}};
/* Shared arcade sound: looping music with crossfades, one-shot effects with natural variation, and loops that follow the game.
   Every game keeps its own files in snd/ and its own list in SNDCFG. */
(function(){
var C=window.SNDCFG||{},B=C.base||'snd/',ac=null,bus,mus,fx,lps,raw={},buf={},cur=null,want=null,loops={},on={mute:false,music:true},ready=false,last={};
var S=window.SND={ctx:function(){return ac}};
/* all effects travel in one file, snd/sfx.mp3; C.pack says which bytes belong to which sound */
function get(n){return raw[n]||(raw[n]=fetch(B+n+'.mp3').then(function(r){if(!r.ok)throw Error(n);return r.arrayBuffer()}).catch(function(e){delete raw[n];throw e}))}
function load(n){var p=(C.pack||{})[n];return p?get('sfx').then(function(a){return a.slice(p[0],p[0]+p[1])}):get(n)}
function dec(n){return buf[n]||(buf[n]=load(n).then(function(a){return new Promise(function(k,x){var p=ac.decodeAudioData(a.slice(0),k,x);if(p&&p.catch)p.catch(x)})}).catch(function(e){delete buf[n];throw e}))}
function gain(v,to){var g=ac.createGain();g.gain.value=v;g.connect(to);return g}
/* call on any tap or key: browsers only allow sound after one */
S.wake=function(){try{
  if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();var c=ac.createDynamicsCompressor();c.threshold.value=-10;c.ratio.value=5;c.release.value=.18;c.connect(ac.destination);
    bus=gain(on.mute?0:1,c);mus=gain(on.music?1:0,bus);fx=gain(1,bus);lps=gain(1,bus);
    (C.sfx?Object.keys(C.sfx):[]).forEach(function(k){for(var i=1;i<=C.sfx[k];i++)dec(k+i).catch(function(){})});ready=true;if(want)S.music(want)}
  if(ac.state!=='running'&&!document.hidden)ac.resume()}catch(e){}};
S.mute=function(v){on.mute=v;if(ac)bus.gain.setTargetAtTime(v?0:1,ac.currentTime,.04)};
S.musicOn=function(v){on.music=v;if(ac)mus.gain.setTargetAtTime(v?1:0,ac.currentTime,.15)};
S.level=function(v){if(ac&&on.music)mus.gain.setTargetAtTime(v,ac.currentTime,.25)};
/* change tune: the old one fades under the new one */
S.music=function(n,o){want=n;o=o||{};if(!ac)return;if(cur&&cur.n===n)return;var f=o.fade||.9,old=cur;cur=n?{n:n,v:C.music[n][1]}:null;var me=cur;
  if(old&&old.g){old.g.gain.cancelScheduledValues(ac.currentTime);old.g.gain.setTargetAtTime(0,ac.currentTime,f/3);old.s.stop(ac.currentTime+f*2)}
  if(old&&old.n&&!(C.keep||[]).includes(old.n))delete buf[old.n];
  if(!n)return;dec(n).then(function(b){if(cur!==me)return;var s=ac.createBufferSource(),g=gain(0,mus),L=C.music[n][0];s.buffer=b;s.loop=true;s.loopStart=.06;s.loopEnd=.06+L;s.playbackRate.value=o.rate||1;s.connect(g);s.start(0,.0);g.gain.setTargetAtTime(me.v,ac.currentTime,f/4);me.s=s;me.g=g}).catch(function(){if(cur===me)cur=null})};
S.tempo=function(r){if(cur&&cur.s)cur.s.playbackRate.setTargetAtTime(r,ac.currentTime,.3)};
S.duck=function(t,v){if(!cur||!cur.g)return;var g=cur.g.gain,n=ac.currentTime;g.cancelScheduledValues(n);g.setTargetAtTime((v||.35)*cur.v,n,.05);g.setTargetAtTime(cur.v,n+(t||.8),.3)};
/* one-shot: v loudness, rate pitch, pan -1..1, wait seconds. Small random changes keep repeats fresh */
S.play=function(k,o){if(!ac||on.mute||!C.sfx||!C.sfx[k]||ac.state!=='running')return;o=o||{};var n=C.sfx[k],i=1+Math.floor(Math.random()*n);if(n>1&&last[k]===i)i=i%n+1;last[k]=i;var t=ac.currentTime+(o.wait||0);
  dec(k+i).then(function(b){var s=ac.createBufferSource(),g=gain((o.v===undefined?1:o.v)*(.93+Math.random()*.07),fx);s.buffer=b;s.playbackRate.value=(o.rate||1)*(o.fix?1:.97+Math.random()*.06);if(o.pan&&ac.createStereoPanner){var p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,o.pan));s.connect(p);p.connect(g)}else s.connect(g);s.start(Math.max(t,ac.currentTime))}).catch(function(){})};
/* a sound that keeps going, such as an engine or crickets. Call as often as you like with a new volume and rate */
S.loop=function(k,v,rate,glide){if(!ac)return;var L=loops[k],n=ac.currentTime;if(!L){if(v<=0)return;L=loops[k]={g:gain(0,lps)};dec(k).then(function(b){var s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.06;s.loopEnd=.06+C.loops[k];s.connect(L.g);s.start();L.s=s;if(L.r)s.playbackRate.value=L.r}).catch(function(){})}
  if(L.v!==v){L.v=v;L.g.gain.setTargetAtTime(v,n,glide||.08)}if(rate&&L.r!==rate){L.r=rate;if(L.s)L.s.playbackRate.setTargetAtTime(rate,n,glide||.08)}};
S.hush=function(){for(var k in loops)S.loop(k,0)};
S.state=function(){return{ctx:ac&&ac.state,music:cur&&cur.n,playing:!!(cur&&cur.s),loops:Object.keys(loops).map(function(k){return k+':'+(loops[k].v||0).toFixed(2)}),files:Object.keys(buf).length}};
document.addEventListener('visibilitychange',function(){if(!ac)return;document.hidden?ac.suspend():ac.resume()});
['pointerdown','touchend','keydown','click'].forEach(function(n){addEventListener(n,S.wake,{capture:true,passive:true})});
})();
