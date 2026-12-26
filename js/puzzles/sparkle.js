// Ported from Sparkle Candy Kingdom (puzzle contract: GAMES[id] = {w, make(L, tok)}).
// The game bodies below are copied from Sparkle's index.html. The small shim section
// supplies what they expect (cur, stage, setPrompt, win, slip, say, sfx, burst).
import { ART, E2A, nz } from './art.js';
import { say as sayAudio, sfx } from '../audio.js';

const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};

/* ---------- shim: the runner (js/puzzles/core.js) fills this in ---------- */
let RUN=null;
export function setRunner(r){RUN=r;}
export const cur={tok:0,key:null,idx:0,miss:0,locked:false,restarting:false,last:null,q:{wrong:0},say:''};
export const S={seen:{}};
const $=s=>RUN.root.querySelector(s);
const stage=()=>RUN.stage;
let W=innerWidth,H=innerHeight;addEventListener('resize',()=>{W=innerWidth;H=innerHeight;});
const say=(t,o)=>{sayAudio(t,o);return sleep(Math.min((o&&o.max)||700,700));};
const burst=(x,y,n,p)=>RUN&&RUN.burst&&RUN.burst(x,y,n,p);
function setPrompt(text,spoken,opts){RUN.promptEl.textContent=text;cur.say=spoken||text;RUN.setSay(cur.say);if(!opts||!opts.silent)return say(cur.say);return Promise.resolve();}
function slip(node,o){RUN.onWrong(node,o);}
async function win(node,phrase){if(cur.locked)return;cur.locked=true;await RUN.onRight(node,phrase);}
/* castle theme: what Sparkle read from T() and D() */
const T=()=>({castP:'Tap the magic wand to cast the spell!',castS:'Abracadabra! '});
const OBJL=()=>[document.body.classList.contains('sunny')?'flower':'bat','star','gem','crown','heart','flower'].map(n=>ART[n]).filter(Boolean);
const WANDI=()=>ART.wand;
const drawn=()=>true;
const hasArt=p=>p.startsWith('svg:')||!!E2A[nz(p)];
const P=p=>{if(p.startsWith('svg:'))return ART[p.slice(4)];if(E2A[nz(p)])return ART[E2A[nz(p)]];return p;};
const IC=n=>ART[n]||'';
const tokHTML=t=>t.map(x=>'<b class="'+tokCls(x)+'">'+x+'</b>').join('');
const chunk=(n,k)=>{const r=[];while(n>0){r.push(Math.min(k,n));n-=k;}return r;};
const words=()=>WORDS.filter(w=>hasArt(w.pic));
const pics=()=>PICS.filter(p=>hasArt(p[1]));
const SND={a:'ay',b:'bee',c:'see',d:'dee',e:'ee',f:'eff',g:'gee',h:'aitch',i:'eye',j:'jay',k:'kay',l:'el',m:'em',n:'en',o:'oh',p:'pee',q:'cue',r:'are',s:'ess',t:'tee',u:'you',v:'vee',w:'double you',x:'ex',y:'why',z:'zee',sh:'sh as in ship',ch:'ch as in chip',th:'th as in thumb',ck:'kay',ll:'el',oo:'oo as in moon',ee:'ee as in bee',ai:'ay as in rain',ar:'are as in car',ou:'ow as in cloud',ng:'ing',nk:'ink',oa:'oh as in boat',or:'or as in fork',ir:'er as in bird',er:'er as in tiger',ur:'er as in surf',igh:'eye as in light',ea:'ee as in leaf',oy:'oy as in toy',oi:'oy as in oil',ow:'ow as in cow',ay:'ay as in day'};
const VT=['a','e','i','o','u','ee','ea','oa','ai','ay','oo','ow','oy','oi','ar','or','er','ir','ur','igh','ou'];
const snd=t=>SND[t]||t;
const base3='atpnmcisodgbhuefljrwzkv'.split('');
const DIST5=['sh','ch','th','ck','ng','oo','ee','ai','oa','ar','or','ow','ou'];
const LET={1:'atpnmcis'.split(''),2:'atpnmcisodgbh'.split(''),3:base3,4:base3,5:[...base3,'sh','ch','th']};
const PICS0=[['a','🍎','apple'],['a','🐜','ant'],['t','🐯','tiger'],['t','🐢','turtle'],['p','🐷','pig'],['p','🍕','pizza'],['n','svg:nest','nest'],['n','👃','nose'],['m','🌙','moon'],['m','🐭','mouse'],['c','🐱','cat'],['c','🐮','cow'],['i','🦎','iguana'],['s','☀️','sun'],['s','⭐','star'],['s','🐍','snake'],
['o','🐙','octopus'],['o','🍊','orange'],['d','🐶','dog'],['d','🦆','duck'],['g','🐐','goat'],['g','🍇','grapes'],['b','🍌','banana'],['b','🐻','bear'],['h','🐴','horse'],['h','🏠','house'],
['u','☂️','umbrella'],['e','🥚','egg'],['e','🐘','elephant'],['f','🐟','fish'],['f','🐸','frog'],['l','🦁','lion'],['l','🍃','leaf'],['r','🐰','rabbit'],['r','🌈','rainbow'],['w','🐳','whale'],['w','🍉','watermelon'],['z','🦓','zebra'],['k','🪁','kite'],['j','svg:jam','jam'],['j','🕹️','joystick'],
['sh','🚢','ship'],['sh','🐑','sheep'],['sh','🐚','shell'],['ch','🐤','chick'],['ch','🧀','cheese'],['ch','🪑','chair'],['th','👍','thumb'],['th','🧵','thread'],
['t','⛺','tent'],['h','👒','hat'],['b','🚌','bus'],['b','🐛','bug'],['d','🥁','drum'],['f','🚩','flag'],['l','svg:lamp','lamp'],['s','🧦','sock'],['n','🥜','nut'],['i','svg:igloo','igloo'],['w','🕸️','web'],['j','svg:jug','jug'],['r','svg:rug','rug'],['m','svg:mop','mop'],['c','🧢','cap'],['c','🥤','cup'],['p','🍳','pan'],['b','🔔','bell'],
['v','🚐','van'],['v','🎻','violin'],['v','🌋','volcano'],['k','🔑','key'],['k','🥝','kiwi'],['k','🦘','kangaroo'],['z','⚡','zap'],['z','🤐','zipper'],['u','⬆️','up']];
const WORDLIST=[
[1,'c.a.t','🐱'],[1,'m.a.p','🗺️'],[1,'c.a.p','🧢'],[1,'p.a.n','🍳'],[1,'p.i.n','📌'],[1,'m.a.n','👨'],[1,'c.a.n','🥫'],[1,'t.a.p','🚰'],[1,'n.a.p','😴'],[1,'a.n.t','🐜'],[1,'m.a.t','svg:mat'],[1,'t.i.n','svg:tin'],[1,'s.i.t','svg:sit'],[1,'s.i.p','svg:sip'],
[2,'d.o.g','🐶'],[2,'p.i.g','🐷'],[2,'b.a.t','🦇'],[2,'h.a.t','👒'],[2,'b.a.g','👜'],[2,'p.o.t','svg:pot'],[2,'m.o.p','svg:mop'],[2,'h.a.m','🍖'],[2,'b.i.n','🗑️'],[2,'h.o.t','🔥'],[2,'g.a.s','⛽'],[2,'s.a.d','😢'],[2,'m.a.d','😡'],[2,'c.a.b','🚕'],[2,'p.a.d','📝'],[2,'t.a.g','🏷️'],[2,'b.i.b','svg:bib'],[2,'c.o.g','⚙️'],[2,'d.i.g','svg:dig'],[2,'p.o.d','svg:pod'],
[3,'s.u.n','☀️'],[3,'b.u.s','🚌'],[3,'b.u.g','🐛'],[3,'c.u.p','🥤'],[3,'n.u.t','🥜'],[3,'b.e.d','🛏️'],[3,'h.e.n','🐔'],[3,'p.e.n','🖊️'],[3,'w.e.b','🕸️'],[3,'l.e.g','🦵'],[3,'j.e.t','✈️'],[3,'f.o.x','🦊'],[3,'b.o.x','📦'],[3,'r.u.g','svg:rug'],[3,'j.u.g','svg:jug'],[3,'j.a.m','svg:jam'],
[3,'r.a.t','🐀'],[3,'l.i.p','👄'],[3,'k.i.d','🧒'],[3,'w.i.n','🏆'],[3,'l.o.g','svg:log'],[3,'h.u.g','🤗'],[3,'m.u.g','☕'],[3,'t.u.b','🛁'],[3,'r.u.n','🏃'],[3,'c.u.t','✂️'],[3,'t.e.n','🔟'],[3,'g.e.m','💎'],[3,'r.e.d','🔴'],[3,'n.e.t','🥅'],[3,'w.e.t','💦'],[3,'v.a.n','🚐'],[3,'z.a.p','⚡'],[3,'b.u.n','svg:bun'],[3,'f.a.n','svg:fan'],[3,'f.i.n','svg:fin'],[3,'h.u.t','svg:hut'],[3,'w.i.g','svg:wig'],[3,'j.a.r','svg:jar'],[3,'f.i.g','svg:fig'],[3,'g.u.m','svg:gum'],
[4,'f.r.o.g','🐸'],[4,'c.r.a.b','🦀'],[4,'d.r.u.m','🥁'],[4,'f.l.a.g','🚩'],[4,'t.e.n.t','⛺'],[4,'l.a.m.p','svg:lamp'],[4,'s.o.ck','🧦'],[4,'d.u.ck','🦆'],[4,'f.i.sh','🐟'],[4,'sh.i.p','🚢'],[4,'m.i.l.k','🥛'],[4,'n.e.s.t','svg:nest'],[4,'b.e.ll','🔔'],[4,'h.a.n.d','✋'],[4,'p.l.u.m','svg:plum'],[4,'s.l.e.d','svg:sled'],[4,'m.oo.n','🌙'],
[4,'c.l.a.p','👏'],[4,'d.r.i.p','💧'],[4,'w.a.n.d','svg:wand'],[4,'s.t.o.p','🛑'],[4,'g.i.f.t','🎁'],[4,'s.w.a.n','🦢'],[4,'c.l.i.p','📎'],[4,'p.l.u.g','🔌'],[4,'s.a.n.d','🏜️'],[4,'g.r.i.n','😁'],[4,'s.p.i.n','🌀'],[4,'s.w.i.m','🏊'],[4,'d.i.sh','🍽️'],[4,'sh.o.p','🏪'],[4,'p.i.ll','💊'],[4,'l.o.ck','🔒'],[4,'ch.i.p','🍟'],
[5,'r.o.ck.e.t','🚀'],[5,'t.r.u.ck','🚚'],[5,'ch.i.ck','🐤'],[5,'c.l.o.ck','🕐'],[5,'sh.e.ll','🐚'],[5,'s.n.ai.l','🐌'],[5,'s.p.oo.n','🥄'],[5,'sh.ee.p','🐑'],[5,'t.r.ai.n','🚂'],[5,'sh.ar.k','🦈'],[5,'p.l.a.n.t','🌱'],[5,'s.k.u.n.k','🦨'],[5,'s.t.i.ck','svg:stick'],[5,'b.r.u.sh','svg:brush'],[5,'c.l.ou.d','☁️'],
[5,'g.oa.t','🐐'],[5,'b.oa.t','⛵'],[5,'c.oa.t','🧥'],[5,'s.oa.p','🧼'],[5,'r.ai.n','🌧️'],[5,'m.ai.l','📬'],[5,'p.ai.n.t','🎨'],[5,'ch.ai.n','⛓️'],[5,'t.r.ee','🌳'],[5,'b.ee','🐝'],[5,'f.ee.t','🦶'],[5,'j.ee.p','🚙'],[5,'b.oo.k','📖'],[5,'b.oo.t','🥾'],[5,'b.r.oo.m','🧹'],[5,'t.oo.th','🦷'],
[5,'c.ar','🚗'],[5,'ar.m','💪'],[5,'c.ar.t','🛒'],[5,'s.c.ar.f','🧣'],[5,'f.or.k','🍴'],[5,'c.or.n','🌽'],[5,'ow.l','🦉'],[5,'c.ow','🐮'],[5,'c.l.ow.n','🤡'],[5,'c.r.ow.n','👑'],[5,'s.o.ng','🎵'],[5,'s.i.ng','🎤'],[5,'r.i.ng','💍'],[5,'k.i.ng','🤴'],[5,'b.a.nk','🏦'],
[5,'t.oy','🧸'],[5,'b.oy','👦'],[5,'oi.l','🛢️'],[5,'l.igh.t','💡'],[5,'n.igh.t','🌃'],[5,'l.ea.f','🍃'],[5,'p.ea.ch','🍑'],[5,'b.ea.ch','🏖️'],[5,'t.ea','🍵'],[5,'s.ea','🌊'],[5,'m.ea.t','🥩'],[5,'b.ir.d','🐦'],[5,'g.ir.l','👧'],[5,'sh.ir.t','👕'],[5,'s.ur.f','🏄'],[5,'ch.ur.ch','⛪'],[5,'s.p.i.d.er','🕷️'],[5,'t.i.g.er','🐯'],[5,'l.u.n.ch','🍱'],[5,'m.a.th','🔢'],[5,'s.t.ar','⭐']];
const WORDS=WORDLIST.map(([L,s,pic])=>({L,t:s.split('.'),word:s.split('.').join(''),pic}));
const INITSET=new Set(LET[5]);const HINT={"cap": "a hat with a brim", "pan": "a pan for cooking", "pin": "a pin that holds things", "can": "a tin can", "tap": "a tap that water comes out of", "nap": "a short sleep", "mat": "a mat on the floor", "tin": "a tin, a small metal box", "sit": "to sit down", "sip": "to sip a drink", "pot": "a pot for cooking", "mop": "a mop for cleaning the floor", "ham": "ham, a pink meat", "bin": "a bin for rubbish", "hot": "hot, like fire", "gas": "gas for the car", "sad": "feeling sad", "mad": "feeling mad or cross", "cab": "a taxi cab", "pad": "a pad of paper for writing", "tag": "a tag with a price", "bib": "a bib you wear when you eat", "cog": "a cog, a gear wheel", "dig": "to dig a hole", "pod": "a pea pod", "cup": "a cup to drink from", "pen": "a pen for writing", "web": "a spider web", "jet": "a jet plane", "rug": "a rug on the floor", "jug": "a jug for pouring", "jam": "sweet jam to spread", "kid": "a child", "win": "to win a prize", "hug": "to hug someone", "mug": "a mug for a hot drink", "tub": "a bath tub", "run": "to run fast", "cut": "to cut with scissors", "ten": "the number ten", "gem": "a shiny gem", "red": "the color red", "net": "a net", "wet": "wet, covered in water", "zap": "a zap of lightning", "bun": "a bread bun", "fan": "a fan that blows cool air", "fin": "a fish fin", "hut": "a little hut", "wig": "a wig of hair", "jar": "a glass jar", "fig": "a fig fruit", "gum": "chewing gum", "clap": "to clap your hands", "drip": "a drip of water", "wand": "a magic wand", "stop": "a stop sign", "gift": "a gift with a bow", "plug": "a plug for electricity", "sand": "sand in the desert", "grin": "a big smile", "spin": "to spin around", "swim": "to swim in water", "dish": "a dish for food", "shop": "a shop to buy things", "pill": "a pill of medicine", "lock": "a lock that keeps things shut", "chip": "a crunchy potato chip", "plant": "a plant that grows", "stick": "a stick of wood", "brush": "a brush", "coat": "a warm coat to wear outside", "soap": "soap for washing", "mail": "letters in the mail box", "paint": "to paint a picture", "chain": "a metal chain", "feet": "two feet", "arm": "a strong arm", "cart": "a shopping cart", "song": "a song to sing", "sing": "to sing a song", "ring": "a ring for your finger", "bank": "a bank for money", "light": "a light bulb", "night": "night time", "tea": "a cup of tea", "sea": "the sea", "surf": "to surf on a wave", "lunch": "a lunch box", "math": "numbers and math", "sock": "a sock for your foot", "boot": "a boot for your foot", "scarf": "a scarf for your neck", "shirt": "a shirt to wear", "bat": "a bat that flies at night"};const hintBar=(w,spk)=>{const t=HINT[w];if(!t)return null;const b=el('button','pzhint',w+': '+t);b.setAttribute('aria-label','Hear what the picture means');b.onclick=()=>{sfx.pop();say(w+'. '+t,{rate:.8});};return b;};
const PICS=[...PICS0];
(()=>{const seen=new Set(PICS0.map(p=>p[1]));WORDS.forEach(w=>{const t=w.t[0];if(!INITSET.has(t)||w.word==='gem'||seen.has(w.pic))return;seen.add(w.pic);PICS.push([t,w.pic,w.word]);});})();
const NW=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
const MAXN={1:3,2:6,3:10,4:15,5:20};
const VOW='aeiou';
const wordPool=L=>{let p=[];words().forEach(w=>{if(L<=3){if(w.L<=L){p.push(w);if(w.L===L)p.push(w);}}else{if(w.L===L){p.push(w,w,w);}else if(w.L===L-1)p.push(w);}});return p;};
const tokCls=t=>t.length>1?'g':(VOW.includes(t)?'v':'c');
const SIGHT=[['the',1],['a',1],['I',1],['is',1],['to',1],['go',1],['no',1],['my',1],['we',1],['me',1],['he',1],['and',1],['she',2],['you',2],['was',2],['are',2],['for',2],['of',2],['see',2],['said',3],['have',3],['they',3],['like',3],['come',3],['here',3],['with',3],['there',4],['what',4],['where',4],['when',4],['little',5],['could',5],['can',2],['do',2],['will',3],['this',3],['that',3],['look',3],['play',4],['want',4],['good',4],['put',4]];
const RECENT={};
const seenN=k=>(S.seen&&S.seen[k])||0;
function fresh(pool,key,bucket){
  const kf=typeof key==='function'?key:(x=>x);
  const rec=RECENT[bucket]||(RECENT[bucket]=[]),sset=new Set(),uniq=[];
  pool.forEach(x=>{const k=kf(x);if(!sset.has(k)){sset.add(k);uniq.push(x);}});
  const keep=Math.min(12,Math.floor(uniq.length/2));
  let c=uniq.filter(x=>!rec.slice(-keep).includes(kf(x)));if(!c.length)c=uniq;
  let min=1e9;c.forEach(x=>{min=Math.min(min,seenN(bucket+':'+kf(x)));});
  const pk=pick(c.filter(x=>seenN(bucket+':'+kf(x))<=min+1)),k=kf(pk);
  rec.push(k);if(rec.length>40)rec.shift();
  S.seen=S.seen||{};S.seen[bucket+':'+k]=seenN(bucket+':'+k)+1;
  return pk;
}
function rowsOf(n,maxRow){const rows=[],lo=Math.max(2,Math.ceil(maxRow/2));let left=n;
  while(left>0){let k=Math.min(left,lo+rnd(maxRow-lo+1));if(left-k===1&&left>1)k-=1;rows.push(Math.max(1,k));left-=rows[rows.length-1];}
  return shuffle(rows);}
const jig=b=>{b.style.setProperty('--r',(rnd(25)-12)+'deg');return b;};
const numChoices=(N,lo,hi,count)=>{const c=[];for(let k=N-3;k<=N+3;k++)if(k>=lo&&k<=hi&&k!==N)c.push(k);return shuffle([N,...shuffle(c).slice(0,count-1)]);};

export const GAMES={
stars:{w:'reading',make(L,tok){
  const nOpt=L>=4?4:3;let big,item,phrase,prompt,spoken,opts;
  const useEnd=L>=4&&Math.random()<.45;
  if(useEnd){
    const pool=words().filter(w=>w.L<=L&&w.L>=3&&!VT.includes(w.t[w.t.length-1])&&SND[w.t[w.t.length-1]]);const w=fresh(pool,x=>x.word,'stars-end');cur.last=w.word;
    const t=w.t[w.t.length-1];
    const seen=new Set([snd(t)]),others=[];
    shuffle(pool).forEach(x=>{const e=snd(x.t[x.t.length-1]);if(others.length<nOpt-1&&!seen.has(e)&&x.pic!==w.pic){seen.add(e);others.push(x);}});
    opts=shuffle([w,...others]).map(x=>({html:P(x.pic),label:x.word,ok:x===w}));
    big=t;phrase=SND[t]+' at the end, '+w.word;prompt='Which one ends with this sound?';spoken='Which one ends with '+SND[t]+'?';
  }else{
    const letters=LET[L].filter(l=>pics().some(p=>p[0]===l));const t=fresh(letters,x=>x,'stars-l');cur.last=t;
    item=fresh(pics().filter(p=>p[0]===t),p=>p[1],'stars-p');
    const seen=new Set([snd(t)]),others=[];
    shuffle(pics().filter(p=>letters.includes(p[0]))).forEach(p=>{if(others.length<nOpt-1&&!seen.has(snd(p[0]))){seen.add(snd(p[0]));others.push(p);}});
    opts=shuffle([item,...others]).map(p=>({html:P(p[1]),label:p[2],ok:p===item}));
    big=t;phrase=SND[t]+', '+item[2];prompt='Which one starts with this sound?';spoken='Which one starts with '+SND[t]+'?';
  }
  const bl=el('button','bigletter '+tokCls(big)+(big.length>1?' two':''),big);bl.setAttribute('aria-label','Hear the sound');bl.onclick=()=>{sfx.pop();say(SND[big],{rate:.7});};
  const ch=el('div','choices');
  opts.forEach(o=>{const b=el('button','choice',o.html);if(o.ok)b.dataset.ok='1';b.setAttribute('aria-label',o.label);b.onclick=()=>{if(cur.locked)return;if(o.ok)win(b,phrase);else slip(b);};ch.appendChild(b);});
  stage().append(bl,ch);setPrompt(prompt,spoken);
}},
spell:{w:'reading',make(L,tok){
  const w=fresh(wordPool(L),x=>x.word,'spell');cur.last=w.word;
  const toks=w.t,n=toks.length;
  const pool=(L>=5?[...LET[5],...DIST5]:LET[L]).filter(l=>!toks.includes(l));
  const tiles=shuffle([...toks,...shuffle(pool).slice(0,L>=4?4:3)]);
  const pic=el('button','pic',P(w.pic));pic.setAttribute('aria-label','Hear the word');pic.onclick=()=>say(w.word,{rate:.75});
  const slots=el('div','slots');slots.style.setProperty('--n',n);
  const sl=toks.map(()=>{const s=el('div','slot');slots.appendChild(s);return s;});
  const tray=el('div','tray');let pos=0;
  tiles.forEach(l=>{const b=el('button','tile '+tokCls(l)+(l.length>1?' two':''),l);b.dataset.l=l;
    b.onclick=async()=>{
      if(cur.locked||pos>=n||b.disabled)return;
      if(l===toks[pos]){
        const s=sl[pos];s.textContent=l;s.classList.add(tokCls(l));b.disabled=true;b.classList.remove('hint');pos++;sfx.pop();
        const rc=s.getBoundingClientRect();burst(rc.left+rc.width/2,rc.top+rc.height/2,3,.3);
        if(pos<n){say(SND[l],{rate:.7});}
        else{
          cur.locked=true;
          for(let i=0;i<n;i++){sl[i].classList.add('lit');}
          await say(w.word,{rate:.8,cancel:false});if(tok!==cur.tok)return;
          $('#prompt').textContent=T().castP;cur.say=T().castP;
          const wd=el('button','wand',WANDI());wd.setAttribute('aria-label','Finish the word');
          tray.replaceChildren(wd);say(cur.say);
          wd.onclick=()=>{wd.disabled=true;pic.classList.add('cast');burst(W/2,H*.35,70,1.2);cur.locked=false;win(pic,'');};
        }
      }else{slip(b);if(cur.q&&cur.q.wrong>=2){const nx=[...tray.children].find(x=>!x.disabled&&x.dataset.l===toks[pos]);if(nx){nx.classList.add('hint');nx.dataset.ok='1';}}}
    };
    tray.appendChild(b);});
  stage().append(pic,slots,tray);{const hb=hintBar(w.word);if(hb)stage().append(hb);}
  setPrompt('Build the word. Tap the sounds in order.','Let us build the word. Tap the first sound.');
}},
wizard:{w:'reading',make(L,tok){
  const w=fresh(wordPool(L),x=>x.word,'wizard');cur.last=w.word;
  const nOth=L>=4?3:2;
  const cand=words().filter(x=>x.L<=L&&x.word!==w.word&&x.pic!==w.pic);
  const sim=shuffle(cand.filter(x=>x.t[0]===w.t[0]||x.t[x.t.length-1]===w.t[w.t.length-1]));
  const others=[];if(L>=3&&sim.length)others.push(sim[0]);
  shuffle(cand).forEach(x=>{if(others.length<nOth&&!others.includes(x)&&!others.some(o=>o.pic===x.pic))others.push(x);});
  const opts=shuffle([w,...others]);
  if(L>=2&&Math.random()<.4){
    const pc=el('div','pic',P(w.pic)),wc=el('div','wcards');
    opts.forEach(o=>{const b=el('button','wcard'+(o.word.length>=4?' long':''),tokHTML(o.t));b.setAttribute('aria-label',o.word);if(o===w)b.dataset.ok='1';b.onclick=()=>{if(cur.locked)return;if(o===w)win(b,w.word);else slip(b);};wc.appendChild(b);});
    stage().append(pc,wc);setPrompt('Which word matches the picture?','Which word matches the picture?');return;
  }
  const card=el('button','wordcard'+(w.word.length>=4?' long':''),w.t.map(t=>'<b class="'+tokCls(t)+'">'+t+'</b>').join(''));card.setAttribute('aria-label','Hear the word sounded out');
  card.onclick=async()=>{const bs=[...card.querySelectorAll('b')];for(let i=0;i<bs.length;i++){bs[i].classList.remove('lit');void bs[i].offsetWidth;bs[i].classList.add('lit');await say(SND[w.t[i]],{rate:.65,cancel:i===0});if(tok!==cur.tok)return;}await say(w.word,{rate:.8,cancel:false});};
  const ch=el('div','choices');
  opts.forEach(o=>{const b=el('button','choice',P(o.pic));if(o===w)b.dataset.ok='1';b.setAttribute('aria-label',o.word);b.onclick=()=>{if(cur.locked)return;if(o===w)win(b,w.word);else slip(b);};ch.appendChild(b);});
  stage().append(card,ch);
  setPrompt('Read the word. Which picture is it?','Tap the word to hear it. Which picture is it?');
}},
count:{w:'math',make(L,tok){
  // Counting, reworked: a neat grid in rows of five, a numbered badge on each item as it is counted, a live
  // tally, and a "start over" button. A wrong answer starts a count-along that numbers each item out loud.
  const max=MAXN[L];const N=fresh(Array.from({length:max},(_,i)=>i+Math.min(2,max)).filter(n=>n<=max),x=>x,'n');cur.last=N;
  const em=pick(OBJL());let counted=0,along=false;
  const live=()=>tok===cur.tok&&!cur.locked;
  const grid=el('div','cgrid'+(N>10?' dense':''));grid.style.setProperty('--cols',String(Math.min(5,N)));
  const items=[];
  for(let i=0;i<N;i++){const b=el('button','cobj',em+'<span class="cnum"></span>');b.setAttribute('aria-label','Item');items.push(b);grid.appendChild(b);
    b.onclick=()=>{if(along||!live()||b.classList.contains('on'))return;mark(b);};}
  const bar=el('div','cbar');const tally=el('div','ctally','Tap to count');const again=el('button','cagain','Start over');again.hidden=true;bar.append(tally,again);
  function mark(b){counted++;b.classList.add('on');b.querySelector('.cnum').textContent=counted;sfx.ping(counted);
    const rc=b.getBoundingClientRect();burst(rc.left+rc.width/2,rc.top+rc.height/2,3,.3);sayAudio(NW[counted],{rate:.9,max:900});
    tally.textContent='Counted: '+counted;again.hidden=false;}
  function clear(){counted=0;items.forEach(b=>{b.classList.remove('on','lead');b.querySelector('.cnum').textContent='';});tally.textContent='Tap to count';again.hidden=true;}
  again.onclick=()=>{if(along||!live())return;clear();};
  async function countAlong(){
    along=true;grid.classList.add('along');clear();await sleep(500);
    sayAudio("Let's count together!",{max:1400});await sleep(1300);
    for(const b of items){if(tok!==cur.tok)return;b.classList.add('lead');mark(b);await sleep(650);b.classList.remove('lead');}
    if(tok!==cur.tok)return;
    sayAudio(NW[N]+' in all! Now pick '+NW[N]+'.',{max:2600});
    holder.querySelectorAll('[data-ok]').forEach(c=>c.classList.add('hintglow'));
    along=false;grid.classList.remove('along');
  }
  const holder=el('div','choices below');
  numChoices(N,1,Math.min(20,max+2),L>=4?4:3).forEach(n=>{const b=el('button','choice num',String(n));if(n===N)b.dataset.ok='1';
    b.onclick=()=>{if(along||!live())return;if(n===N){win(b,NW[N]);return;}
      slip(b,{quiet:true});if(cur.q.wrong===1)countAlong();else sayAudio('Look at the last number we counted.',{max:2200});};
    holder.appendChild(b);});
  stage().append(grid,bar,holder);
  setPrompt('How many? Tap each one to count.','How many are there? Tap each one to count them.');
}},
basket:{w:'math',make(L,tok){
  const max=MAXN[L];const N=fresh(Array.from({length:max},(_,i)=>i+1),x=>x,'n');cur.last=N;
  const opts=numChoices(N,1,Math.min(20,max+2),L>=4?4:3);
  const em=pick(OBJL());
  const big=el('div','bignum',String(N));big.onclick=()=>say(NW[N]);
  const ch=el('div','choices below');
  opts.forEach(n=>{const g=el('button','group'+(n>10?' dense':''));if(n===N)g.dataset.ok='1';g.setAttribute('aria-label','Group');rowsOf(n,5).forEach(c=>{const r=el('div','row');for(let i=0;i<c;i++)r.appendChild(jig(el('span','obj',em)));g.appendChild(r);});
    g.onclick=()=>{if(cur.locked)return;if(n===N)win(g,NW[N]);else slip(g);};ch.appendChild(g);});
  stage().append(big,ch);
  setPrompt('Find the group with this many.','Find the group with '+NW[N]+'.');
}},
give:{w:'math',make(L,tok){
  const max=MAXN[L];const N=fresh(Array.from({length:max},(_,i)=>i+1),x=>x,'n');cur.last=N;
  const em=pick(OBJL());const total=Math.min(20,Math.max(5,N+3));
  const items=[];for(let i=0;i<total;i++)items.push({in:false});
  const big=el('div','bignum',String(N));big.onclick=()=>say('Give me '+NW[N]);
  const dn=total>10?' dense':'';
  const plate=el('div','plate'+dn),shelf=el('div','shelf'+dn);
  const go=el('button','go',IC('check'));go.setAttribute('aria-label','All done');
  const draw=()=>{plate.innerHTML='';shelf.innerHTML='';items.forEach(it=>{const b=el('button','obj',em);b.onclick=()=>{if(cur.locked)return;it.in=!it.in;draw();const n=items.filter(x=>x.in).length;sfx.ping(n);if(it.in)say(NW[n],{rate:.8,max:1500});};(it.in?plate:shelf).appendChild(b);});};
  draw();
  go.onclick=async()=>{if(cur.locked)return;const n=items.filter(x=>x.in).length;
    if(n===N){win(plate,'You gave me '+NW[N]);}
    else{slip(plate);if(cur.restarting)return;cur.locked=true;await sleep(500);const bs=[...plate.children];for(let i=0;i<bs.length;i++){bs[i].classList.add('flash');await say(NW[i+1],{rate:.8,cancel:i===0,max:1500});if(tok!==cur.tok)return;}await say('I need '+NW[N]+'.',{cancel:false});if(tok!==cur.tok)return;cur.locked=false;}
  };
  const rowA=el('div','giverow'),rowB=el('div','giverow'),rowC=el('div','giverow');rowA.append(shelf);rowB.append(big,plate);rowC.append(go);stage().append(rowA,rowB,rowC);
  setPrompt('Put this many on the plate.','Please give me '+NW[N]+' on the plate.');
}},
add:{w:'math',make(L,tok){
  const max=MAXN[L],cap=L<=3?5:(L===4?9:10);let a,b,key;
  const prs=[];for(let x=1;x<=Math.min(cap,max-1);x++)for(let y=1;y<=Math.min(cap,max-x);y++)prs.push([x,y]);
  const pr=fresh(prs,q=>Math.min(q[0],q[1])+'+'+Math.max(q[0],q[1]),'add');a=pr[0];b=pr[1];if(Math.random()<.5){const tmp=a;a=b;b=tmp;}key=a+'+'+b;cur.last=key;
  const sum=a+b;const o=shuffle(OBJL());const e1=o[0],e2=o[1];
  const mk=(n,em,cls)=>{const g=el('div','bub '+cls+(n>6?' dense':''));chunk(n,n>6?5:3).forEach(c=>{const r=el('div','row');for(let i=0;i<c;i++)r.appendChild(el('button','obj',em));g.appendChild(r);});return g;};
  const A=mk(a,e1,'a'),B=mk(b,e2,'b');
  const eq=el('div','eq');const ans=el('div','ans','?');
  const tail=el('div','eqtail');tail.append(el('span','sym','='),ans);
  eq.append(A,el('span','sym','+'),B,tail);
  const line=el('div','small',a+' + '+b+' = ?');
  const cnt=el('button','count','Count them');
  cnt.onclick=async()=>{if(cur.locked)return;const os=[...eq.querySelectorAll('.obj')];os.forEach(x=>x.classList.remove('flash'));for(let i=0;i<os.length;i++){os[i].classList.add('flash');sfx.ping(i+1);await say(NW[i+1],{rate:.8,cancel:i===0,max:1500});if(tok!==cur.tok)return;}};
  const ch=el('div','choices');
  numChoices(sum,2,Math.min(20,max+2),L>=4?4:3).forEach(n=>{const bt=el('button','choice num',String(n));if(n===sum)bt.dataset.ok='1';bt.onclick=()=>{if(cur.locked)return;
    if(n===sum){ans.textContent=sum;ans.classList.add('ok');A.style.transform='translateX(10px)';B.style.transform='translateX(-10px)';win(bt,NW[a]+' and '+NW[b]+' makes '+NW[sum]);}
    else slip(bt);};ch.appendChild(bt);});
  line.className='eqline';
  ch.className='choices far';stage().append(line,eq,cnt,ch);
  setPrompt('How many altogether?',NW[a]+' and '+NW[b]+'. How many altogether?');
}},
minus:{w:'math',make(L,tok){
  const max=MAXN[L];let a,b,key;
  const prs=[];for(let x=2;x<=max;x++)for(let y=1;y<=Math.min(x-1,10);y++)prs.push([x,y]);
  const pr=fresh(prs,q=>q[0]+'-'+q[1],'minus');a=pr[0];b=pr[1];key=a+'-'+b;cur.last=key;
  const rem=a-b;let taken=0;const em=pick(OBJL());
  const frame=el('div','frame'+(a>10?' dense':''));
  const holder=el('div','choices');
  rowsOf(a,5).forEach(n=>{const r=el('div','row');for(let i=0;i<n;i++){const o=jig(el('button','obj',em));o.setAttribute('aria-label','Item');
    o.onclick=()=>{if(taken>=b||o.classList.contains('gone')||cur.locked)return;o.classList.add('gone');taken++;sfx.ping(taken);const rc=o.getBoundingClientRect();burst(rc.left+rc.width/2,rc.top+rc.height/2,3,.3);say(NW[taken],{rate:.8,max:1500});
      if(taken===b)setTimeout(()=>{if(tok!==cur.tok)return;$('#prompt').textContent='How many are left?';cur.say='How many are left?';say(cur.say);
        numChoices(rem,1,Math.min(20,max),L>=4?4:3).forEach(n2=>{const bt=el('button','choice num',String(n2));if(n2===rem)bt.dataset.ok='1';bt.onclick=()=>{if(cur.locked)return;if(n2===rem)win(bt,NW[a]+' take away '+NW[b]+' leaves '+NW[rem]);else slip(bt);};holder.appendChild(bt);});},600);};
    r.appendChild(o);}frame.appendChild(r);});
  const line=el('div','small',a+' - '+b+' = ?');
  line.className='eqline';
  holder.className='choices far';stage().append(line,frame,holder);
  setPrompt('Pop '+b+' away. Tap them.','Take away '+NW[b]+'. Tap them to pop them away.');
}},
order:{w:'math',make(L,tok){
  const max=MAXN[L],len=L===1?3:(L===2?4:5);
  let start,mi,key;const prs=[];for(let x=1;x<=max-len+1;x++)for(let y=(L===1?1:0);y<(L===1?2:len);y++)prs.push([x,y]);
  const pr=fresh(prs,q=>q[0]+'/'+q[1],'order'+L);start=pr[0];mi=pr[1];key=start+'/'+mi;cur.last=key;
  const seq=[];for(let i=0;i<len;i++)seq.push(start+i);const miss=seq[mi];
  const row=el('div','row');row.style.flexWrap='wrap';
  const ansBox=el('div','nbox ans','?');
  seq.forEach((n,i)=>row.appendChild(i===mi?ansBox:el('div','nbox',String(n))));
  const ch=el('div','choices');
  let cand=[];for(let k=1;k<=Math.min(20,max+2);k++)if(!seq.includes(k)&&Math.abs(k-miss)<=3)cand.push(k);
  const opts=shuffle([miss,...shuffle(cand).slice(0,L>=4?3:2)]);
  opts.forEach(n=>{const b=el('button','choice num',String(n));if(n===miss)b.dataset.ok='1';b.onclick=()=>{if(cur.locked)return;if(n===miss){ansBox.textContent=miss;win(b,seq.map(x=>NW[x]).join(', '));}else slip(b);};ch.appendChild(b);});
  ch.className='choices far';stage().append(row,ch);
  setPrompt('Which number is missing?','Count along the path. Which number is missing?');
}},
};

export const HX={el,rnd,pick,shuffle,sleep,setPrompt,slip,win,stage,say,sfx,burst,fresh,NW,numChoices,IC,tokCls,SND,P,ART,jig,rowsOf,SIGHT,WORDS,words,tokHTML};
