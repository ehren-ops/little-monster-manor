// Puzzle runner: open the framed overlay, ask, check, hint, reward, close.
// Wraps Sparkle's GAMES contract: GAMES[id].make(L, tok) draws one question into the stage.
import { GAMES, setRunner, cur, S } from './sparkle.js';
import { MANOR } from './manor.js';
import { kid } from '../save.js';
import { sunny } from '../world.js';
import { say, sfx, stopSay, duckMusic } from '../audio.js';
import { centerLetters } from './center.js';
import { ITEMS, itemSVG } from '../pieces.js';
const STAR = '<svg viewBox="0 0 100 100"><path fill="#ffd25a" stroke="#c89a3a" stroke-width="4" stroke-linejoin="round" d="M50 4L62 37L97 39L70 60L80 95L50 75L20 95L30 60L3 39L38 37z"/></svg>';

const $ = id => document.getElementById(id);
const root = $('puz'), stageEl = $('fit'), promptEl = $('prompt'), pipsEl = $('pips'), fxCv = $('puzfx');
centerLetters(stageEl);
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PRAISE = ['Wonderful!', 'You did it!', 'Hooray!', 'So smart!', 'Magnificent!', 'Spooktacular!', 'Hoo hoo, well done!'];
const SUN_PRAISE = ['Wonderful!', 'You did it!', 'Hooray!', 'So smart!', 'Magnificent!', 'Super!', 'Brilliant, well done!'];
const praise = () => { const n = kid().name, p = pick(sunny() ? SUN_PRAISE : PRAISE); return n && Math.random() < 0.5 ? p.replace(/[!.]$/, '') + ', ' + n + '!' : p; };
const OOPS = ['Hmm, try again!', 'Almost! Try again.', 'Look again, little one.'];

const ALL = Object.assign({}, GAMES, MANOR);
// questions per hotspot and the Sparkle level L used for each (spec: 3 in a row, 2 on Easy)
const PLAN = { easy: [1, 2], medium: [3, 4, 3], hard: [5, 5, 5], expert: [6, 6, 6, 6] };
// Hard mode swaps in the bigger sets: two-digit math with ten frames, and sight-word spelling.
function variant(game, diff) {
  if (diff === 'expert') { const m = { add: 'add3', minus: 'minus3', count: 'skip', basket: 'skip', spell: 'sight2' }; return m[game] || game; }
  if (diff !== 'hard') return game;
  if (game === 'add') return 'add2';
  if (game === 'minus') return 'minus2';
  if (game === 'spell' && Math.random() < 0.4) return 'sight';
  return game;
}

let resolveQ = null, resolveAll = null, total = 0, closed = true, completed = false;
let runStats = { q: 0, ft: 0 };
export const getRunStats = () => runStats; // questions answered and how many were right on the first try, for the star rating

/* ---------- sparkle sparkle ---------- */
let parts = [], fxRaf = 0, fxCx = null, dpr = 1;
function fxSize() { dpr = Math.min(2, devicePixelRatio || 1); fxCv.width = innerWidth * dpr; fxCv.height = innerHeight * dpr; fxCx = fxCv.getContext('2d'); fxCx.setTransform(dpr, 0, 0, dpr, 0, 0); }
const COL = ['#ffd25a', '#fff3b0', '#ff9ad0', '#b992ff', '#7fe0ff', '#ffffff'];
function burst(x, y, n, power) {
  n = n || 30; power = power || 1; if (!fxCx) fxSize();
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = (2 + Math.random() * 5) * power; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, age: 0, life: 50 + rnd(35), c: pick(COL), r: 2 + Math.random() * 3 }); }
  if (!fxRaf) fxRaf = requestAnimationFrame(fxTick);
}
function fxTick() {
  fxCx.clearRect(0, 0, innerWidth, innerHeight);
  for (const p of parts) { p.age++; p.vy += 0.09; p.x += p.vx; p.y += p.vy; p.vx *= 0.992; fxCx.globalAlpha = Math.max(0, 1 - p.age / p.life); fxCx.fillStyle = p.c; fxCx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
  fxCx.globalAlpha = 1; parts = parts.filter(p => p.age < p.life);
  fxRaf = parts.length ? requestAnimationFrame(fxTick) : 0; if (!fxRaf) fxCx.clearRect(0, 0, innerWidth, innerHeight);
}
const centerOf = n => { const r = n ? n.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 }; return [r.left + r.width / 2, r.top + r.height / 2]; };

/* ---------- runner hooks used by the ported games ---------- */
function renderPips(done) {
  pipsEl.innerHTML = '';
  for (let i = 0; i < total; i++) { const s = document.createElement('span'); s.className = 'pip' + (i < done ? ' full' : ''); pipsEl.appendChild(s); }
}
const runner = {
  root, stage: stageEl, promptEl, burst,
  setSay() { /* cur.say is read by the speaker button */ },
  onWrong(node, o) {
    cur.miss++; cur.q.wrong++; sfx.oops();
    if (node) { node.classList.remove('wobble'); void node.offsetWidth; node.classList.add('wobble'); }
    const w = cur.q.wrong;
    if (o && o.quiet) return; // the game gives its own help (the counting game counts along)
    if (w === 1) say(pick(OOPS));
    else if (w === 2) { stageEl.querySelectorAll('[data-ok]').forEach(b => b.classList.add('hintglow')); say(cur.say, { rate: 0.65 }); }
    else { stageEl.querySelectorAll('[data-ok]').forEach(b => { b.classList.remove('hintglow'); b.classList.add('pulse3'); }); if (w === 3) say('Tap the glowing one!'); }
  },
  async onRight(node, phrase) {
    const tok = cur.tok;
    sfx.chime(); const [x, y] = centerOf(node); burst(x, y, 22, 0.7);
    renderPips(cur.idx + 1);
    runStats.q++; if (!cur.q.wrong) runStats.ft++;
    if (cur.idx === total - 1) { // last answer: the piece is earned now, even if the child closes the window
      completed = true; say(praise());
      if (resolveQ) { const r = resolveQ; resolveQ = null; r(); }
      return;
    }
    say(phrase ? phrase + '. ' + praise() : praise(), { rate: 0.85 });
    await sleep(1500);
    if (tok !== cur.tok) return;
    if (resolveQ) { const r = resolveQ; resolveQ = null; r(); }
  }
};
setRunner(runner);

// Shrink the question to fit the window: tall layouts (dense counting, ten frames, long words) never run off the screen.
let fitQ = 0;
function fitStage() {
  const kids = [...stageEl.children]; if (!kids.length) return;
  let z = 1; const apply = () => kids.forEach(k => { k.style.zoom = z < 1 ? z.toFixed(2) : ''; });
  const fits = () => { const r = stageEl.getBoundingClientRect(); return kids.every(k => { const b = k.getBoundingClientRect(); return b.top >= r.top - 1 && b.bottom <= r.bottom - 6 && b.left >= r.left - 1 && b.right <= r.right + 1; }); };
  apply(); for (let i = 0; i < 24 && !fits(); i++) { z -= 0.04; apply(); }
  stageEl.dataset.zoom = z.toFixed(2);
}
const queueFit = () => { cancelAnimationFrame(fitQ); fitQ = requestAnimationFrame(fitStage); };
new MutationObserver(queueFit).observe(stageEl, { childList: true });
addEventListener('resize', queueFit);

function ask(game, i, L) {
  if (Array.isArray(game)) game = game[i];
  if (GAMES[game]) L = Math.min(L, 5);
  cur.tok++; cur.key = game; cur.idx = i; cur.locked = false; cur.q = { wrong: 0 }; cur.miss = 0; cur.say = '';
  stageEl.innerHTML = ''; promptEl.textContent = '';
  return new Promise(res => { resolveQ = res; ALL[game].make(L, cur.tok); });
}

export function runPuzzle({ game, diff, seen, prize }) {
  if (!closed) return Promise.resolve('quit');
  closed = false; completed = false; runStats = { q: 0, ft: 0 }; S.seen = seen || S.seen; fxSize();
  const boss = Array.isArray(game);
  const solo = typeof game === 'string' && /^s?riddle/.test(game), one = solo || game === 'maze'; // riddles and the maze are asked once
  const plan = one ? [3] : boss ? game.map((_, i) => { const pl = PLAN[diff] || PLAN.easy; return pl[i % pl.length]; }) : (PLAN[diff] || PLAN.easy); total = plan.length;
  if (!boss) game = variant(game, diff); else game = game.map(g => variant(g, diff)); cur.last = null;
  renderPips(0);
  root.hidden = false; sfx.creak(); duckMusic(true);
  return new Promise(async resolve => {
    resolveAll = resolve;
    try {
      for (let i = 0; i < plan.length; i++) {
        const myTok = cur.tok + 1;
        await ask(game, i, plan[i]);
        if (closed) return;
        if (cur.tok < myTok) return;
        await sleep(50);
      }
      // reward: one shared animation, then close after 1.2 s
      // a piece of this room's item: show it dropping into its place
      let line = solo ? 'You found a secret!' : 'Well done!', art = '<div class="gem">' + STAR + '</div>', done = false;
      if (prize) {
        const parts = ITEMS[prize.key], got = Math.min(prize.got, parts.length - 1); done = got === parts.length - 1;
        line = done ? 'You made the ' + prize.item + '!' : 'You found the ' + parts[got].name + '!';
        art = '<div class="build' + (done ? ' done' : '') + '">' + itemSVG(prize.key, got, document.body.classList.contains('sunny') ? '#d9a9c4' : '#8d7cb8') + '</div>';
        if (!done) art += '<div class="sub">' + (got + 1) + ' of ' + parts.length + ' for the ' + prize.item + '</div>';
      }
      stageEl.innerHTML = '<div class="reward">' + art + '<div>' + line + '</div></div>';
      promptEl.textContent = 'Hooray!'; sfx.fanfare(); burst(innerWidth / 2, innerHeight * 0.45, done ? 80 : 40, 1.1);
      say(line, { cancel: false });
      await sleep(900); sfx.chime();
      await sleep(done ? 1900 : 1300);
      close('done');
    } catch (e) { console.error(e); close('quit'); }
  });
}

function close(result) {
  if (closed) return;
  if (completed) result = 'done';
  closed = true; cur.tok++; resolveQ = null;
  root.hidden = true; stageEl.innerHTML = ''; duckMusic(false);
  const r = resolveAll; resolveAll = null; if (r) r(result);
}
$('puzX').onclick = () => { sfx.pop(); close('quit'); };
$('puzSay').onclick = () => { sfx.pop(); if (cur.say) say(cur.say); };
export const puzzleOpen = () => !closed;

export const hasGame = g => !!ALL[g];
