const $=id=>document.getElementById(id);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// pacing: ms per hop, hop animation, and how long a drawn card shows
const STEP=520,TWEEN=440,POP=1800;
const sfx=(k,o)=>SND.play(k,o);
function say(m){$('msg').textContent=m}
// modal with choices, returns chosen index
function ask(title,text,opts,pick){
  return new Promise(res=>{
    const m=$('modal');
    m.innerHTML=`<div class="box"><h2>${title}</h2><p>${text}</p><div class="opts"></div></div>`;
    const o=m.querySelector('.opts');
    opts.forEach((t,i)=>{
      const b=document.createElement('button');b.textContent=t;
      b.onclick=()=>{m.hidden=true;res(i)};o.appendChild(b);
    });
    m.hidden=false;
    if(pick!==undefined){
      const btn=o.children[pick];btn.disabled=false;btn.classList.add('cpu');
      setTimeout(()=>{if(!m.hidden){m.hidden=true;res(pick)}},1700);
      [...o.children].forEach(b=>b.disabled=true);
    }
  });
}
// big center card pop
function pop(emoji,title,sub,color){
  const p=$('pop');p.style.setProperty('--c',color||'#ff7ac8');
  p.innerHTML=`<div class="big">${emoji}</div><div><b>${title}</b><small>${sub||''}</small></div>`;
  p.classList.remove('show');void p.offsetWidth;p.classList.add('show');
}
const TOKENS=['🦄','🧸','🐱','🐰','🐙','🦊','🐸','🐼','🦋','🐢'];
const DEFAULTS=[
  {on:true,cpu:false,name:'Princess Sprinkles',emoji:'🦄'},
  {on:true,cpu:false,name:'Sir Gummy',emoji:'🧸'},
  {on:false,cpu:true,name:'Lady Taffy',emoji:'🐰'},
  {on:false,cpu:true,name:'Captain Cocoa',emoji:'🐙'}];
const ROW_COLORS=['#ff5fb8','#5db8ff','#4fd6b5','#ffcf3d'];
function showSetup(onStart){
  const S=DEFAULTS.map(d=>({...d}));
  const m=$('setup');m.hidden=false;
  function render(){
    const st=m.scrollTop;
    m.innerHTML=`<div class="title">
    <div class="parade"><span>🍭</span><span>🧁</span><span>🏰</span><span>🍩</span><span>🍬</span></div>
    <h2 class="logo">Sprinkle<br class="brk"> Kingdom</h2>
    <p class="tag">Who is going on the candy adventure?</p>
    <div id="rows"></div>
    <label class="tapopt"><input type="checkbox" id="tapopt"> 👆 Tap to count each hop (little ones)</label>
    <button id="go">🍭 Start the adventure</button></div>`;
    const rows=m.querySelector('#rows');
    S.forEach((s,i)=>{
      const r=document.createElement('div');r.className='prow'+(s.on?'':' off');r.style.setProperty('--pc',ROW_COLORS[i]);
      r.innerHTML=`<div class="face">${s.emoji}</div>
      <input class="nm" maxlength="16" value="${s.name.replace(/"/g,'&quot;')}" placeholder="Type a name" aria-label="Player ${i+1} name">
      <select class="mode" aria-label="Player ${i+1} type"><option value="h">Person</option><option value="c">Computer</option><option value="o">Not playing</option></select>
      <div class="toks"></div>`;
      r.querySelector('select').value=!s.on?'o':s.cpu?'c':'h';
      r.querySelector('select').onchange=e=>{s.on=e.target.value!=='o';s.cpu=e.target.value==='c';render()};
      r.querySelector('.nm').oninput=e=>{s.name=e.target.value};
      const tk=r.querySelector('.toks');
      TOKENS.forEach(t=>{const b=document.createElement('button');b.className='tok'+(s.emoji===t?' sel':'');b.textContent=t;
        b.onclick=()=>{s.emoji=t;render()};tk.appendChild(b)});
      const ce=document.createElement('input');ce.className='ce';ce.maxLength=6;ce.placeholder='✏️';
      ce.setAttribute('aria-label','Type your own character for player '+(i+1));
      ce.value=TOKENS.includes(s.emoji)?'':s.emoji;
      ce.oninput=()=>{
        const v=Array.from(ce.value.trim()).slice(0,2).join('');
        if(v){s.emoji=v;r.querySelector('.face').textContent=v;tk.querySelectorAll('.tok').forEach(b=>b.classList.remove('sel'))}
      };
      tk.appendChild(ce);
      rows.appendChild(r);
    });
    m.scrollTop=st;
    const box=m.querySelector('#tapopt');box.checked=tapOn;box.onchange=()=>setTap(box.checked);
    const saved=loadSave();
    if(saved){
      const b=document.createElement('button');b.id='resume';b.className='go';
      b.textContent='▶ Continue: '+saved.players.map(p=>p.emoji+' '+p.name).join(', ');
      b.onclick=()=>{m.hidden=true;resumeGame(saved)};
      m.querySelector('.tag').after(b);
      m.querySelector('#go').textContent='🍭 Start a new adventure';
    }
    m.querySelector('#go').onclick=()=>{
      const act=S.filter(s=>s.on);
      if(act.length<1){return}
      if(act.length===1)act.push({name:'Sir Gummy',emoji:'🧸',cpu:true,on:true});
      m.hidden=true;onStart(act.map((s,i)=>({name:(s.name||'Player '+(i+1)).trim(),emoji:s.emoji,cpu:s.cpu,color:ROW_COLORS[S.indexOf(s)]||ROW_COLORS[i]})));
    };
  }
  render();
}
