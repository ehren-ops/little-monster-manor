window.SNDCFG={"music":{"spr-1":[49.65517,0.84],"spr-2":[67.5,0.84],"spr-3":[49.65517,0.84]},"sfx":{"hop":2,"card":3,"flip":1,"turn":1,"good":3,"mega":1,"magic":2,"sprinkle":1,"munch":2,"chime":2,"honey":2,"sour":1,"back":1,"troll":2,"stomp":2,"laugh":2,"win":1,"clap":1,"pop":2,"click":1},"loops":{"birds":12.8},"pack":{"back1":[0,4850],"birds":[4850,105369],"card1":[110219,1924],"card2":[112143,5268],"card3":[117411,2133],"chime1":[119544,10910],"chime2":[130454,8821],"clap1":[139275,32017],"click1":[171292,879],"flip1":[172171,18225],"good1":[190396,11119],"good2":[201515,9657],"good3":[211172,8403],"honey1":[219575,4432],"honey2":[224007,2760],"hop1":[226767,1297],"hop2":[228064,1715],"laugh1":[229779,15508],"laugh2":[245287,18016],"magic1":[263303,9448],"magic2":[272751,13418],"mega1":[286169,6731],"munch1":[292900,5268],"munch2":[298168,5268],"pop1":[303436,1924],"pop2":[305360,2133],"sour1":[307493,2969],"sprinkle1":[310462,21359],"stomp1":[331821,4014],"stomp2":[335835,4223],"troll1":[340058,6940],"troll2":[346998,6522],"turn1":[353520,7985],"win1":[361505,8403]},"voice":{"one":[0,2997],"two":[2997,3117],"three":[6114,3477],"four":[9591,3357],"five":[12948,3597],"six":[16545,3477],"seven":[20022,3357],"eight":[23379,3237],"nine":[26616,3597],"ten":[30213,3117],"eleven":[33330,3597],"twelve":[36927,3597],"thirteen":[40524,4077],"fourteen":[44601,4317],"fifteen":[48918,4077],"sixteen":[52995,4317],"seventeen":[57312,4797],"eighteen":[62109,3957],"nineteen":[66066,4437],"twenty":[70503,3957],"go to pink":[74460,4677],"go to the second pink":[79137,7077],"go to purple":[86214,5037],"go to the second purple":[91251,7317],"go to mint":[98568,4797],"go to the second mint":[103365,6717],"go to sunny":[110082,4797],"go to the second sunny":[114879,6957],"go to sky":[121836,4917],"go to the second sky":[126753,7317],"go to peach":[134070,4797],"go to the second peach":[138867,7077],"count one hop":[145944,5157],"count two hops":[151101,5517],"count three hops":[156618,5517],"count four hops":[162135,5757],"count five hops":[167892,5997],"count six hops":[173889,5877],"count seven hops":[179766,6357],"count eight hops":[186123,5757],"count nine hops":[191880,5997],"count ten hops":[197877,5877],"count eleven hops":[203754,6477],"count twelve hops":[210231,6117],"count thirteen hops":[216348,6717],"count fourteen hops":[223065,6597],"count fifteen hops":[229662,6837],"count sixteen hops":[236499,6717],"count seventeen hops":[243216,6957],"count eighteen hops":[250173,6477],"count nineteen hops":[256650,6837],"count twenty hops":[263487,6237],"go forward":[269724,4797],"go back":[274521,4317],"follow the arrows to the crossroads":[278838,10077],"count the treats how many do you see":[288915,10077],"great counting yum yum":[298992,9117],"mega treat card":[308109,6117],"you pay the toll and leap across":[314226,9477],"the troll laughs so hard he lets you through":[323703,11397],"the troll groans thud you get tossed back":[335100,14037],"wow the giant strawberries":[349137,8757],"off to the giant strawberries":[357894,8517],"wow the marshmallow tower":[366411,8157],"off to the marshmallow tower":[374568,7917],"wow the chocolate fountain":[382485,8037],"off to the chocolate fountain":[390522,7797],"wow the mountain sundae":[398319,7557],"off to the mountain sundae":[405876,7677],"wow the queen cupcake":[413553,7677],"off to the queen cupcake":[421230,7557],"ho ho who is crossing my bridge":[428787,17517],"peppermint forest":[446304,6000],"lollipop forest":[452304,6720],"chocolate falls":[459024,6000],"cotton candy hills":[465024,6480],"taffy sand traps":[471504,6480],"gumdrop mountain":[477984,6360],"gingerbread village":[484344,6600],"ice cream kingdom":[490944,6360],"you are stuck in the taffy":[497304,7320]}};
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
    bus=gain(on.mute?0:1,c);mus=gain(on.music?lvl:0,bus);fx=gain(1,bus);lps=gain(1,bus);
    ready=true;for(var ek in early)S.loop.apply(S,early[ek]);var q=[];(C.sfx?Object.keys(C.sfx):[]).forEach(function(k){for(var i=1;i<=C.sfx[k];i++)q.push(k+i)});var nx=function(){var n=q.shift();if(n)dec(n).catch(function(){}).then(function(){setTimeout(nx,30)})};setTimeout(function(){if(want)S.music(want)},250);setTimeout(nx,500)}
  if(ac.state!=='running'&&!document.hidden)ac.resume()}catch(e){}};
S.mute=function(v){on.mute=v;if(ac)bus.gain.setTargetAtTime(v?0:1,ac.currentTime,.04)};
var lvl=1,early={};
S.musicOn=function(v){on.music=v;if(ac)mus.gain.setTargetAtTime(v?lvl:0,ac.currentTime,.15)};
S.level=function(v){if(lvl===v)return;lvl=v;if(ac&&on.music)mus.gain.setTargetAtTime(v,ac.currentTime,.25)};
/* change tune: the old one fades under the new one */
S.music=function(n,o){want=n;o=o||{};if(!ac)return;if((cur?cur.n:null)===(n||null)&&!(next&&next.n!==n))return;if(next&&next.n===n)return;
  if(cur&&cur.n===n){next=null;return}
  if(!n){next=null;swap(null,.9);return}
  if(Date.now()<rest)return;
  var me=next={n:n,v:C.music[n][1]};dec(n).then(function(b){if(next!==me)return;next=null;var f=o.fade||.9,s=ac.createBufferSource(),g=gain(0,mus),L=C.music[n][0];s.buffer=b;s.loop=true;s.loopStart=.06;s.loopEnd=.06+L;s.playbackRate.value=me.r=o.rate||1;s.connect(g);s.start(0,.0);g.gain.setTargetAtTime(me.v,ac.currentTime,f/4);me.s=s;me.g=g;swap(me,f)}).catch(function(){if(next===me){next=null;rest=Date.now()+1500;setTimeout(function(){if(want===n&&!next)S.music(n,o)},4000)}})};
var next=null,rest=0;
function swap(me,f){var old=cur;cur=me;if(!old)return;var t=ac.currentTime;old.g.gain.cancelScheduledValues(t);old.g.gain.setTargetAtTime(0,t,f/3);old.s.stop(t+f*2);if(!(C.keep||[]).includes(old.n))delete buf[old.n]}
/* fetch a tune or two ahead of time */
S.ahead=function(){[].forEach.call(arguments,function(n){if(C.music[n])get(n).catch(function(){})})};
S.tempo=function(r){if(cur&&cur.s&&cur.r!==r&&(cur.r=r))cur.s.playbackRate.setTargetAtTime(r,ac.currentTime,.3)};
S.duck=function(t,v){if(!cur||!cur.g)return;var g=cur.g.gain,n=ac.currentTime;g.cancelScheduledValues(n);g.setTargetAtTime((v||.35)*cur.v,n,.05);g.setTargetAtTime(cur.v,n+(t||.8),.3)};
/* one-shot: v loudness, rate pitch, pan -1..1, wait seconds. Small random changes keep repeats fresh */
S.play=function(k,o){if(!ac||on.mute||!C.sfx||!C.sfx[k]||ac.state!=='running')return;o=o||{};var n=C.sfx[k],i=1+Math.floor(Math.random()*n);if(n>1&&last[k]===i)i=i%n+1;last[k]=i;var t=ac.currentTime+(o.wait||0);
  dec(k+i).then(function(b){if(ac.currentTime>t+.12)return;var s=ac.createBufferSource(),g=gain((o.v===undefined?1:o.v)*(.93+Math.random()*.07),fx);s.buffer=b;s.playbackRate.value=(o.rate||1)*(o.fix?1:.97+Math.random()*.06);if(o.pan&&ac.createStereoPanner){var p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,o.pan));s.connect(p);p.connect(g)}else s.connect(g);s.start(Math.max(t,ac.currentTime))}).catch(function(){})};
/* a sound that keeps going, such as an engine or crickets. Call as often as you like with a new volume and rate */
S.loop=function(k,v,rate,glide){if(!ac){early[k]=[k,v,rate,glide];return}var L=loops[k],n=ac.currentTime;if(!L){if(v<=0)return;L=loops[k]={g:gain(0,lps)};dec(k).then(function(b){var s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.06;s.loopEnd=.06+C.loops[k];s.connect(L.g);s.start();L.s=s;if(L.r)s.playbackRate.value=L.r}).catch(function(){setTimeout(function(){delete loops[k]},1500)})}
  if(L.v!==v&&(!v||!L.v||Math.abs(L.v-v)>.012)){L.v=v;L.g.gain.setTargetAtTime(v,n,glide||.08)}if(rate&&(!L.r||Math.abs(L.r/rate-1)>.02)){L.r=rate;if(L.s)L.s.playbackRate.setTargetAtTime(rate,n,glide||.08)}};
S.hush=function(){for(var k in loops)S.loop(k,0)};
/* recorded voice: a sentence is put together from the longest recorded pieces. Resolves when it has been said, or returns null when a piece is missing */
var NUM='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' '),vcur=[],vtok=0,vend=0,vbuf={},vkeys=[],vg=null;
S.clips=function(text){var V=C.voice;if(!V)return null;var parts=[],w=[],t=String(text).toLowerCase().replace(/\d+/g,function(m){return ' '+(NUM[+m]||m)+' '});
  t.split(/([.,!?:;])/).forEach(function(x){if(/^[.,!?:;]$/.test(x)){if(w.length)w[w.length-1].p=x===','?.1:.2;return}x.replace(/[^a-z0-9]+/g,' ').trim().split(' ').forEach(function(y){if(y)w.push({w:y,p:0})})});
  var n=w.length,best=[];best[n]=[];if(!n)return null;
  for(var i=n-1;i>=0;i--){best[i]=null;for(var j=Math.min(n,i+24);j>i;j--){if(!best[j])continue;var k=w.slice(i,j).map(function(x){return x.w}).join(' ');if(V[k]&&(!best[i]||best[j].length+1<best[i].length))best[i]=[[k,w[j-1].p]].concat(best[j])}}
  return best[0]};
/* a game can carry several recorded voices and swap between them */
function vname(){return C.vn?'voice-'+C.vn:'voice'}
S.voiceSet=function(n){if(!C.voices||!C.voices[n]||C.vn===n)return;S.stopVoice();C.vn=n;C.voice=C.voices[n];vbuf={};vkeys=[];if(ac)get(vname()).catch(function(){})};
function vdec(k){if(vbuf[k])return vbuf[k];vkeys.push(k);if(vkeys.length>70)delete vbuf[vkeys.shift()];var p=C.voice[k];return vbuf[k]=get(vname()).then(function(a){return new Promise(function(y,x){var q=ac.decodeAudioData(a.slice(p[0],p[0]+p[1]),y,x);if(q&&q.catch)q.catch(x)})}).catch(function(e){delete vbuf[k];throw e})}
S.stopVoice=function(){vtok++;var n=ac?ac.currentTime:0;vcur.forEach(function(c){try{c.g.gain.cancelScheduledValues(n);c.g.gain.setTargetAtTime(0,n,.02);c.s.stop(n+.1)}catch(e){}});vcur=[];vend=0};
S.say=function(text,o){o=o||{};if(!ac||on.mute||ac.state!=='running')return null;var ks=S.clips(text);if(!ks)return null;if(!o.queue)S.stopVoice();var me=vtok;
  return Promise.all(ks.map(function(k){return vdec(k[0])})).then(function(bs){if(me!==vtok)return;if(!vg)vg=gain(1.15,bus);var t=Math.max(ac.currentTime+.02,vend),t0=t;
    bs.forEach(function(b,i){var s=ac.createBufferSource(),g=gain(1,vg);s.buffer=b;s.connect(g);s.start(t);vcur.push({s:s,g:g});t+=Math.max(.05,b.duration-.05)+ks[i][1]});vend=t;if(vcur.length>12)vcur.splice(0,vcur.length-12);
    S.duck(t-ac.currentTime,.4);return new Promise(function(r){setTimeout(r,Math.max(0,t-ac.currentTime)*1000)})}).catch(function(){})};
/* fetch quietly while the title screen is up, so nothing has to load at the first tap */
S.early=function(){get('sfx').catch(function(){}).then(function(){if(C.voice)return get(vname())}).catch(function(){}).then(function(){if(want)return get(want)}).catch(function(){})};
if(document.readyState==='complete')setTimeout(S.early,300);else addEventListener('load',function(){setTimeout(S.early,300)});
S.state=function(){return{ctx:ac&&ac.state,music:cur&&cur.n,playing:!!(cur&&cur.s),next:next&&next.n,loops:Object.keys(loops).map(function(k){return k+':'+(loops[k].v||0).toFixed(2)}),files:Object.keys(buf).length}};
document.addEventListener('visibilitychange',function(){if(!ac)return;document.hidden?ac.suspend():ac.resume()});
['pointerdown','touchend','keydown','click'].forEach(function(n){addEventListener(n,S.wake,{capture:true,passive:true})});
})();
