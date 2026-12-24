/* Wireless controller support, shared by every game in the arcade.
   A game can set window.PADCFG = {mode, play, on, hide, prefer, back, rstick, help}. With nothing set, menus still work. */
(()=>{
if(window.__pad)return;
const cfg=()=>window.PADCFG||{};
const NAMES=['a','b','x','y','lb','rb','lt','rt','view','menu','ls','rs','up','down','left','right'];
const LABEL={
  xb:{a:'A',b:'B',x:'X',y:'Y',lb:'LB',rb:'RB',lt:'LT',rt:'RT',view:'View',menu:'Menu',who:'Xbox controller'},
  ps:{a:'Cross',b:'Circle',x:'Square',y:'Triangle',lb:'L1',rb:'R1',lt:'L2',rt:'R2',view:'Create',menu:'Options',who:'PlayStation controller'},
  nin:{a:'B',b:'A',x:'Y',y:'X',lb:'L',rb:'R',lt:'ZL',rt:'ZR',view:'Minus',menu:'Plus',who:'Nintendo controller'}};
let on=false,prev={},held={},foc=null,press=null,rep={d:'',t:0},cur=null,viewT=0,viewUsed=false,lastMode='',cursorOn=false,toastT=0,kind='xb';
const css=document.createElement('style');
css.textContent='.padfoc{outline:4px solid #ffd23f!important;outline-offset:3px!important;box-shadow:0 0 0 8px rgba(20,8,40,.55),0 0 26px 6px rgba(255,210,63,.75)!important}'+
'#padtoast{position:fixed;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);z-index:2147483646;width:max-content;max-width:min(92vw,520px);box-sizing:border-box;background:#1b1036;color:#fff;border:2px solid #ffd23f;border-radius:14px;padding:12px 16px;font:600 15px/1.45 system-ui,sans-serif;text-align:left;pointer-events:none;box-shadow:0 8px 30px rgba(0,0,0,.5)}'+
'#padtoast b{color:#ffd23f}#padtoast div{display:grid;grid-template-columns:auto 1fr;gap:2px 12px;margin-top:6px}'+
'#padcur{position:fixed;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border:4px solid #ffd23f;border-radius:50%;background:rgba(255,210,63,.25);box-shadow:0 0 0 2px #1b1036,0 0 18px rgba(255,210,63,.8);z-index:2147483647;pointer-events:none}'+
'#padcur.dn{background:rgba(255,210,63,.75)}';
(document.head||document.documentElement).appendChild(css);
const find=()=>{try{return[...(navigator.getGamepads?navigator.getGamepads():[])].find(g=>g&&g.connected&&g.buttons&&g.buttons.length>5)||null}catch(e){return null}};
const kindOf=id=>{id=(id||'').toLowerCase();if(/xbox|xinput|045e/.test(id))return'xb';if(/057e|nintendo|joy-?con|switch|pro controller/.test(id))return'nin';if(/054c|playstation|dualshock|dualsense|wireless controller/.test(id))return'ps';return'xb'};
const lab=n=>LABEL[kind][n]||n;
function toast(html,ms){
  let t=document.getElementById('padtoast');if(!t){t=document.createElement('div');t.id='padtoast';(document.querySelector('dialog[open]')||document.body).appendChild(t)}
  t.innerHTML=html;clearTimeout(toastT);toastT=setTimeout(()=>t.remove(),ms||3200);
}
function helpHtml(){
  const rows=(cfg().help||[]).slice();if(!cfg().plain)rows.push(['Menus','Stick or D-pad, '+lab('a')+' to pick'+(cfg().back?', '+lab('b')+' to go back':'')]);
  if(!cfg().rstick&&!cfg().plain)rows.push(['Pointer','Right stick, hold '+lab('a')+' to press or drag']);
  rows.push(['Leave game','Hold '+lab('view')]);
  return'<b>'+LABEL[kind].who+'</b><div>'+rows.map(([a,b])=>'<span>'+a+'</span><span>'+b.replace(/\{(\w+)\}/g,(_,n)=>lab(n))+'</span>').join('')+'</div>';
}
function setOn(v){
  if(on===v)return;on=v;document.documentElement.classList.toggle('padon',v);
  let s=document.getElementById('padhide');if(!s){s=document.createElement('style');s.id='padhide';document.head.appendChild(s)}
  s.textContent=(cfg().hide||[]).map(q=>'.padon '+q+'{'+(cfg().hideStyle||'visibility:hidden')+'!important}').join('');
  if(v)toast('<b>'+LABEL[kind].who+' connected</b><br>Press '+lab('view')+' to see the controls.',2600);else{focus(null);showCur(false);releaseAll()}
  dispatchEvent(new Event('resize'));
}
/* ---- keys sent to the game while playing ---- */
const KEY={Space:' ',ArrowLeft:'ArrowLeft',ArrowRight:'ArrowRight',ArrowUp:'ArrowUp',ArrowDown:'ArrowDown',Enter:'Enter',Escape:'Escape'};
const key=(type,code)=>(document.body||window).dispatchEvent(new KeyboardEvent(type,{code,key:KEY[code]||code.replace('Key','').toLowerCase(),bubbles:true,cancelable:true}));
function down(n,a){if(typeof a==='function'){a();return}if(typeof a==='string'){held[n]=a;key('keydown',a)}else if(a){held[n]=a;a.down&&a.down()}}
function up(n){const a=held[n];if(!a)return;delete held[n];if(typeof a==='string')key('keyup',a);else a.up&&a.up()}
const releaseAll=()=>{for(const n of Object.keys(held))up(n);if(press)release()};
/* ---- menus ---- */
const seen=e=>{
  if(e.disabled||e.closest('[inert]'))return false;const r=e.getBoundingClientRect();if(r.width<6||r.height<6)return false;
  const s=getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none'||s.pointerEvents==='none'||+s.opacity<.05)return false;
  const x=r.left+r.width/2,y=r.top+r.height/2;
  if(x<0||y<0||x>innerWidth||y>innerHeight){for(let p=e.parentElement;p;p=p.parentElement){const o=getComputedStyle(p);if(p.scrollHeight>p.clientHeight+4&&/auto|scroll/.test(o.overflowY)||p.scrollWidth>p.clientWidth+4&&/auto|scroll/.test(o.overflowX)||p===document.scrollingElement&&p.scrollHeight>innerHeight+4&&o.overflowY!=='hidden')return true}return false}
  const h=document.elementFromPoint(x,y);return!!h&&(h===e||e.contains(h)||h.contains(e)&&h.tagName!=='BODY'&&h.tagName!=='HTML'&&h===e.parentElement);
};
const first=q=>{for(const p of q.split(',')){const e=[...document.querySelectorAll(p)].find(seen);if(e)return e}return null};
let autoCur=false;
function items(){
  const out=[];
  for(const e of document.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea,[role=button],[onclick],'+(cfg().extra||'summary')))if(seen(e))out.push(e);
  for(const e of document.body.querySelectorAll('div,span,li,canvas,img,label'))if((e.onclick||e.style.cursor==='pointer')&&!out.some(o=>o===e||o.contains(e)||e.contains(o))&&seen(e))out.push(e);
  return out;
}
let spot=null,chk=0;
function focus(e){if(foc)foc.classList.remove('padfoc');foc=e;if(e){e.classList.add('padfoc');e.scrollIntoView&&e.scrollIntoView({block:'nearest',inline:'nearest'});const r=e.getBoundingClientRect();spot={x:r.left+r.width/2,y:r.top+r.height/2,tag:e.tagName,id:e.id,k:e.className.replace('padfoc','').trim()}}}
function ensure(){
  if(foc&&foc.isConnected&&seen(foc))return true;
  const L=items();
  /* the game redrew its buttons: stay on the one in the same place */
  if(foc&&!foc.isConnected&&spot){const m=L.find(e=>{const r=e.getBoundingClientRect();return e.tagName===spot.tag&&e.id===spot.id&&Math.hypot(r.left+r.width/2-spot.x,r.top+r.height/2-spot.y)<24});if(m){focus(m);return true}}
  const p=cfg().prefer,q=typeof p==='function'?p():p;
  if(cfg().scope&&!L.some(e=>e.closest(cfg().scope))){focus(null);showCur(true);autoCur=true;return false}
  focus((q&&(q.nodeType?(seen(q)?q:null):first(q)))||(cfg().scope&&L.some(e=>e.closest(cfg().scope))?L.filter(e=>e.closest(cfg().scope)):L).map(e=>{const r=e.getBoundingClientRect(),a=r.width*r.height;return[e,a>innerWidth*innerHeight*.6||e.matches('input,textarea,select,a')?0:r.top<0||r.top>innerHeight?a*.4:a]}).reduce((m,c)=>!m||c[1]>m[1]*1.05?c:m,null)?.[0]||null);return false;
}
function move(d){
  if(!ensure()||!foc)return;
  const c=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r]};
  const[x,y,R]=c(foc),L=items().filter(e=>e!==foc);let best=null,bs=1e9;
  for(const e of L){const[a,b,r]=c(e);const h=d==='left'||d==='right',s=d==='left'||d==='up'?-1:1;
    const main=(h?a-x:b-y)*s;if(main<4)continue;
    const off=h?Math.max(0,Math.max(r.top-R.bottom,R.top-r.bottom)):Math.max(0,Math.max(r.left-R.right,R.left-r.right)),mid=Math.abs(h?b-y:a-x);
    const sc=main+off*3+mid*.35;if(sc<bs){bs=sc;best=e}}
  if(best)focus(best);
}
/* a press works like a finger: down when the button goes down, up and click when it lets go */
let helpUp=false;
function pev(type,e,x,y,b){const o={bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,pointerId:77,pointerType:'mouse',isPrimary:true,button:type==='pointermove'?-1:0,buttons:b,view:window};
  e.dispatchEvent(new PointerEvent(type,o));const m={pointerdown:'mousedown',pointerup:'mouseup',pointermove:'mousemove'}[type];e.dispatchEvent(new MouseEvent(m,{...o,button:0}))}
function grab(e,x,y){
  if(!e)return;
  if(e.matches('input:not([type=range]):not([type=checkbox]):not([type=radio]),textarea')){toast('Tap the box with your finger to type.');return}
  const a=e.closest('a[target=_blank]');if(a){toast(cfg().linkHint||'This one opens in its own window. Tap it with your finger.',4200);return}
  press={e,x,y};pev('pointerdown',e,x,y,1);
}
function release(){
  const p=press;if(!p)return;press=null;const t=cursorOn?(document.elementFromPoint(p.x,p.y)||p.e):p.e;
  pev('pointerup',p.e.isConnected?p.e:document.body,p.x,p.y,0);
  if(p.e.isConnected&&(t===p.e||p.e.contains(t)||!cursorOn)){if(p.e.click)p.e.click();else p.e.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
  if(!cursorOn&&on)setTimeout(()=>{if(on&&lastMode==='menu'&&!cursorOn)ensure()},90);
}
function showCur(v){cursorOn=v;if(!v){autoCur=false;cur&&cur.remove();cur=null;return}if(!cur){cur=document.createElement('div');cur.id='padcur';chk=1;cur.x=innerWidth/2;cur.y=innerHeight/2;if(foc){const r=foc.getBoundingClientRect();cur.x=r.left+r.width/2;cur.y=r.top+r.height/2}}const host=document.querySelector('dialog[open]')||document.body;if(cur.parentNode!==host)host.appendChild(cur)}
/* ---- every frame ---- */
let last=0;
function tick(t){
  requestAnimationFrame(tick);const dt=Math.min(.05,(t-last)/1000||0);last=t;
  const g=find();if(!g){if(on){setOn(false);prev={}}return}
  const b=n=>{const q=g.buttons[n];return!!q&&(q.pressed||q.value>.4)},ax=g.axes||[],now={};
  NAMES.forEach((n,i)=>now[n]=b(i));
  const lx=ax[0]||0,ly=ax[1]||0,rx=Math.abs(ax[2]||0)>.18?ax[2]:0,ry=Math.abs(ax[3]||0)>.18?ax[3]:0;
  if(lx<-.45)now.left=true;if(lx>.45)now.right=true;if(ly<-.55)now.up=true;if(ly>.55)now.down=true;
  if(!on&&(NAMES.some(n=>now[n])||rx||ry)){kind=kindOf(g.id);const m=cfg().mode?cfg().mode():'menu';if(m!=='off'){setOn(true);prev=now;return}}
  if(!on){prev=now;return}
  const mode=cfg().mode?cfg().mode():'menu';
  if(mode==='off'){if(lastMode!=='off'){releaseAll();focus(null);showCur(false)}lastMode=mode;prev=now;return}
  const play=mode==='play';
  if(mode!==lastMode){releaseAll();if(play){focus(null);showCur(false)}lastMode=mode}
  window.PADSTICK={x:Math.abs(lx)>.12?lx:0,y:Math.abs(ly)>.12?ly:0,rx,ry};
  /* View: tap for the controls, hold to go back to the arcade */
  if(now.view){viewT+=dt;if(viewT>.9&&!viewUsed){viewUsed=true;window.arcadeExit()}}
  else{if(prev.view&&!viewUsed&&viewT<.6){toast(helpHtml(),12000);helpUp=true}viewT=0;viewUsed=false}
  for(const n of NAMES){
    if(n==='view')continue;const hit=now[n]&&!prev[n],let_=!now[n]&&prev[n];
    if(let_)up(n);
    if(!hit)continue;
    if(helpUp){helpUp=false;const h=document.getElementById('padtoast');if(h)h.remove()}
    const o=cfg().on&&cfg().on[n];if(o&&!(cursorOn&&n==='a')&&o(mode)!==false)continue;
    if(play){const a=(cfg().play||{})[n];if(a)down(n,a);continue}
    if(n==='a'){
      if(cursorOn){const e=document.elementFromPoint(cur.x,cur.y);if(e)grab(e.closest('button,a[href],[role=button],input,select')||e,cur.x,cur.y)}
      else if(ensure()&&foc){const r=foc.getBoundingClientRect();grab(foc,r.left+r.width/2,r.top+r.height/2)}
    }else if(n==='b'&&cfg().back)typeof cfg().back==='function'?cfg().back():first(cfg().back)?.click();
  }
  if(!now.a&&press)release();
  if(!play){
    if(cursorOn&&autoCur&&!press&&(chk=(chk+1)%20)===0&&items().some(e=>e.closest(cfg().scope))){showCur(false);ensure()}
    if(!cursorOn&&(!foc||!foc.isConnected||(chk=(chk+1)%4)===0))ensure();
    const d=['up','down','left','right'].find(n=>now[n])||'';
    if(d!==rep.d){rep={d,t:.38};if(d){if(cursorOn&&!press)showCur(false);const o=cfg().on&&cfg().on[d];if(!o&&!press)move(d)}}
    else if(d&&(rep.t-=dt)<0){rep.t=.13;const o=cfg().on&&cfg().on[d];if(o?o(mode)===false:!press)move(d)}
    if((rx||ry)&&cfg().rstick)cfg().rstick(rx,ry,dt);
    else if(rx||ry){
      if(!cursorOn){showCur(true);focus(null)}
      const sp=Math.max(innerWidth,innerHeight)*(press?.55:.85)*dt,ac=v=>v*Math.abs(v);
      cur.x=Math.max(2,Math.min(innerWidth-2,cur.x+ac(rx)*sp));cur.y=Math.max(2,Math.min(innerHeight-2,cur.y+ac(ry)*sp));
      if(press){press.x=cur.x;press.y=cur.y;pev('pointermove',press.e.isConnected?press.e:document.body,cur.x,cur.y,1)}
      else{const e=document.elementFromPoint(cur.x,cur.y);if(e)pev('pointermove',e,cur.x,cur.y,0)}
    }
    if(cur){showCur(cursorOn);cur&&(cur.style.transform='translate('+cur.x+'px,'+cur.y+'px)',cur.classList.toggle('dn',!!press))}
  }
  prev=now;
}
/* a real finger or mouse brings the touch buttons back until a controller button is pressed again */
addEventListener('pointerdown',e=>{if(e.isTrusted&&on)setOn(false)},true);
addEventListener('blur',()=>releaseAll());
window.__pad={get on(){return on},label:lab,toast,get focus(){return foc}};
requestAnimationFrame(tick);
})();
