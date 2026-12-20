// Level play: walking, hotspots, the path-guard monster, key pieces, the exit door.
import { R, W, H, glow, fog, spr } from './render.js';
import { drawHero, drawBatBig } from './sprites.js';
import { buildRoom, drawDynamic } from './rooms.js';
import { Loop, input, camFollow, fitCanvas, bindKeys, holdButton } from './engine.js';
import { runPuzzle, getRunStats } from './puzzles/core.js';
import { say, sfx, stopSay } from './audio.js';
import { kid, levelState, pieces, save } from './save.js';
import { LEVELS } from './levels.js';

const $ = id => document.getElementById(id);
const cv = $('gameCv'), K = cv.getContext('2d'), well = $('gameWell');
const SPEED = 1.15, HERO_TOP = 82, REACH = 22, SLOTS = 4;
let VW = W, G = null, loop = null, bg = null, scale = 1, wired = false, cb = {};

function setup() {
  if (wired) return; wired = true;
  holdButton($('bLeft'), 'left'); holdButton($('bRight'), 'right');
  $('bAct').addEventListener('pointerdown', e => { e.preventDefault(); act(); });
  bindKeys(() => { if (G && !G.busy && !$('game').hidden) act(); });
  cv.addEventListener('pointerdown', onTap);
  $('homeBtn').addEventListener('click', () => { sfx.pop(); leave(); cb.onHome && cb.onHome(); });
  addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200));
  addEventListener('pagehide', persist); document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
  setInterval(() => { if (G && !G.busy) persist(); }, 3000);
  K.imageSmoothingEnabled = false;
}
// Fill the whole screen: scale by height, then widen the logical view so wide phones show more of the hall.
function fit() {
  const bw = well.clientWidth || innerWidth, bh = well.clientHeight || innerHeight;
  scale = Math.max(1, Math.min(bh / H, bw / W));
  VW = Math.max(W, Math.min(G ? G.level.w : 512, Math.ceil(bw / scale)));
  if (cv.width !== VW) { cv.width = VW; K.imageSmoothingEnabled = false; }
  cv.style.width = Math.round(VW * scale) + 'px'; cv.style.height = Math.round(H * scale) + 'px';
  if (G) G.cam.x = Math.max(0, Math.min(G.level.w - VW, G.cam.x));
}

export function startLevel(id, callbacks) {
  setup(); cb = callbacks || {};
  const level = LEVELS.find(l => l.id === id), ls = levelState(id), k = kid();
  bg = buildRoom(level);
  const x0 = k.x != null && !ls.done ? Math.min(Math.max(k.x, 10), level.w - 10) : level.spawn;
  G = { level, ls, x: x0, dir: 1, moving: false, cam: { x: 0 }, t: 0, target: null, pending: null, busy: false, cool: 0, cheer: 0, fly: [], hud: pieces(id), mon: { t: 0, y: 0, state: ls.monster ? 'gone' : 'idle' }, ended: false };
  fit();
  G.cam.x = Math.max(0, Math.min(level.w - VW, Math.round(x0 - VW / 2)));
  if (loop) loop.stop();
  loop = new Loop(update, render); loop.start();
  const fresh = !Object.keys(ls.hs).length && !ls.monster;
  if (fresh && x0 === level.spawn) { toast(kid().name ? 'Hello, ' + kid().name + '! Tap the glowing things!' : 'Tap the glowing things!', 5200); say(kid().name ? level.intro.replace('little one', kid().name) : level.intro, { rate: 0.8 }); }
  updateAct();
}
export function stopLevel() { if (loop) loop.stop(); loop = null; stopSay(); persist(); G = null; }
function leave() { stopLevel(); }
function persist() { if (!G) return; kid().x = Math.round(G.x); save(); }
export const stats = () => loop ? { maxFrame: loop.maxFrame, slow: loop.slow } : null;
export const debugState = () => G;

/* ---------- helpers ---------- */
const monsterActive = () => G.level.monster && G.mon.state === 'idle';
const allPieces = () => pieces(G.level.id) >= SLOTS;
const doorOpen = () => allPieces() && !monsterActive();
function toast(t, ms) { const e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { e.hidden = true; }, ms || 3200); }
function maxX() { return monsterActive() ? G.level.monster.blockX : G.level.w - 10; }
function nextGoal() { // nearest thing that still needs doing, so A never leaves a child stuck
  const L = G.level, c = [];
  L.hotspots.forEach(h => { if (!G.ls.hs[h.id]) c.push({ kind: 'hs', id: h.id, x: h.cx }); });
  if (monsterActive() && pieces(L.id) >= SLOTS) c.push({ kind: 'monster', x: L.monster.blockX });
  else if (monsterActive() && c.length === 0) c.push({ kind: 'monster', x: L.monster.blockX });
  if (doorOpen()) c.push({ kind: 'exit', x: L.exit.cx });
  c.sort((a, b) => Math.abs(a.x - G.x) - Math.abs(b.x - G.x));
  return c[0] || null;
}
function nearGoal() {
  const L = G.level;
  for (const h of L.hotspots) if (!G.ls.hs[h.id] && Math.abs(G.x - h.cx) <= REACH) return { kind: 'hs', id: h.id, x: h.cx };
  if (monsterActive() && G.x >= L.monster.blockX - 30) return { kind: 'monster', x: L.monster.blockX };
  if (Math.abs(G.x - L.exit.cx) <= 26) return { kind: 'exit', x: L.exit.cx };
  return null;
}
function updateAct() { const b = $('bAct'); const ready = G && !G.busy && !!nearGoal(); b.classList.toggle('ready', ready); }

/* ---------- input ---------- */
function act() {
  if (!G || G.busy || G.ended) return;
  const n = nearGoal();
  if (n) { trigger(n); return; }
  const g = nextGoal();
  if (g) { G.target = Math.min(g.x, maxX()); G.pending = g; }
}
function onTap(e) {
  if (!G || G.busy || G.ended) return;
  e.preventDefault();
  const r = cv.getBoundingClientRect();
  const lx = (e.clientX - r.left) / r.width * VW + Math.round(G.cam.x), ly = (e.clientY - r.top) / r.height * H;
  const L = G.level, inR = ([x, y, w, h]) => lx >= x && lx <= x + w && ly >= y && ly <= y + h;
  for (const h of L.hotspots) if (!G.ls.hs[h.id] && inR(h.hit)) { goTo({ kind: 'hs', id: h.id, x: h.cx }); return; }
  if (monsterActive()) { const m = L.monster; if (inR([m.x - 22, m.y - 8, 44, 34])) { goTo({ kind: 'monster', x: m.blockX }); return; } }
  if (inR(L.exit.hit)) { goTo({ kind: 'exit', x: L.exit.cx }); return; }
  G.target = Math.max(10, Math.min(maxX(), lx)); G.pending = null;
}
function goTo(g) { G.target = Math.min(g.x, maxX()); G.pending = g; }

/* ---------- puzzles and rewards ---------- */
// Each replay rotates which puzzle type sits at each hotspot, and Sparkle's seen list favors questions not asked yet.
function gameFor(h) {
  const L = G.level, games = L.hotspots.map(x => x.game), i = L.hotspots.indexOf(h);
  return games[(i + (G.ls.plays || 0)) % games.length];
}
async function trigger(g) {
  if (G.busy) return;
  const L = G.level;
  if (g.kind === 'exit') return tryExit();
  const game = g.kind === 'monster' ? L.monster.game : gameFor(L.hotspots.find(h => h.id === g.id));
  sfx.sparkle(); if (g.kind === 'monster') sfx.squeak();
  G.busy = true; loop.paused = true; G.target = null; G.pending = null; input.left = input.right = false;
  $('toast').hidden = true; stopSay();
  const res = await runPuzzle({ game, diff: kid().diff, seen: kid().seen });
  G.busy = false; loop.paused = false; loop.last = 0;
  if (!G || G.ended) return;
  if (res === 'done') { const st = getRunStats(); G.ls.q = (G.ls.q || 0) + st.q; G.ls.ft = (G.ls.ft || 0) + st.ft; award(g); }
  else { if (g.kind === 'monster') { G.x = Math.max(10, L.monster.blockX - 26); G.cool = 90; } updateAct(); save(); }
}
function award(g) {
  const L = G.level;
  G.cheer = 70; sfx.piece();
  if (g.kind === 'hs') {
    G.ls.hs[g.id] = 1; const h = L.hotspots.find(x => x.id === g.id);
    G.fly.push({ x0: h.glow[0] - G.cam.x, y0: h.glow[1], slot: pieces(L.id) - 1, t: 0 });
  } else {
    G.ls.monster = true; G.mon.state = 'leaving'; G.mon.t = 0; sfx.whoosh();
    if (G.hud >= SLOTS && pieces(L.id) >= SLOTS) setTimeout(() => { if (G && !G.ended && !G.busy) announceDoor(); }, 1800);
  }
  save(); persist(); updateAct();
}
function pieceLanded() {
  G.hud = Math.min(SLOTS, G.hud + 1); sfx.chime();
  if (G.hud >= SLOTS) {
    if (monsterActive()) { const t = 'You made the ' + G.level.item + '! Now ask the bat to let you pass.'; toast(t, 6000); say(t, { rate: 0.8 }); }
    else announceDoor();
  }
}
function announceDoor() { sfx.doorOpen(); const t = 'The door is open! Tap the door, or press the star button, to go inside.'; toast(t, 7000); say(t, { rate: 0.8 }); }
async function tryExit() {
  const L = G.level;
  if (!doorOpen()) {
    const t = pieces(L.id) < SLOTS ? 'The door is locked. Find the glowing things to make the ' + L.item + '.' : 'Ask the bat to let you pass first.';
    toast(t, 4500); say(t, { rate: 0.8 }); G.target = null; return;
  }
  G.ended = true; sfx.creak();
  { const q = G.ls.q || 0, r = q ? (G.ls.ft || 0) / q : 1; G.ls.stars = r >= 0.85 ? 3 : r >= 0.6 ? 2 : 1; G.ls.best = Math.max(G.ls.best || 0, G.ls.stars); } G.target = null; input.left = input.right = false;
  setTimeout(() => { sfx.fanfare(); G.ls.done = true; save(); stopLevel(); cb.onComplete && cb.onComplete(L); }, 700);
}

/* ---------- update ---------- */
function update() {
  const L = G.level; G.t++;
  if (G.cool > 0) G.cool--;
  let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (dx) { G.target = null; G.pending = null; }
  else if (G.target != null) {
    const d = G.target - G.x;
    if (Math.abs(d) <= SPEED) { G.x = G.target; G.target = null; const p = G.pending; G.pending = null; if (p) { trigger(p); } }
    else dx = Math.sign(d);
  }
  G.moving = dx !== 0;
  if (G.moving && G.t % 14 === 0) sfx.step();
  if (dx) { G.dir = dx; G.x += dx * SPEED; }
  G.x = Math.max(10, Math.min(maxX(), G.x));
  // walking into the monster opens its puzzle
  if (monsterActive() && G.cool === 0 && G.x >= L.monster.blockX - 0.5 && !G.busy) trigger({ kind: 'monster', x: L.monster.blockX });
  camFollow(G.cam, G.x, L.w, VW);
  if (G.cheer > 0) G.cheer--;
  G.fly.forEach(f => { f.t++; }); const landed = G.fly.filter(f => f.t >= 40); G.fly = G.fly.filter(f => f.t < 40); landed.forEach(pieceLanded);
  if (G.mon.state === 'leaving') { G.mon.t++; if (G.mon.t > 130) G.mon.state = 'gone'; }
  if (G.t % 6 === 0) updateAct();
}

/* ---------- render ---------- */
function drawMonster() {
  const m = G.level.monster; if (!m || G.mon.state === 'gone') return;
  const t = G.t; let x = m.x, y = m.y + Math.sin(t / 20) * 3, f = Math.floor(t / 10);
  if (G.mon.state === 'leaving') { const p = G.mon.t / 130; f = Math.floor(t / 4); x = m.x + p * 150; y = m.y - p * 70 + Math.sin(t / 6) * 3; }
  else {
    const pulse = (Math.sin(t / 54 * Math.PI * 2) + 1) / 2;
    glow(K, x, y + 8, 22 + pulse * 5, 'rgba(255,224,138,' + (0.10 + pulse * 0.16).toFixed(3) + ')');
  }
  drawBatBig(K, x, y, f);
  if (G.mon.state === 'leaving' && G.mon.t < 70) { // friendly wave: little hearts and a hello
    const r = R(K); const hy = y - 8 - (G.mon.t % 30) / 3; r(x - 2, hy, 2, 2, '#ff9ac0'); r(x, hy - 1, 2, 2, '#ff9ac0'); r(x + 2, hy, 2, 2, '#ff9ac0'); r(x - 1, hy + 2, 4, 1, '#ff9ac0');
  }
}
function drawHeroLayer() {
  let kind = 'idle', fr = Math.floor(G.t / 40);
  if (G.cheer > 0) { kind = 'cheer'; fr = Math.floor(G.t / 9); }
  else if (G.moving) { kind = 'walk'; fr = Math.floor(G.t / 7); }
  const hero = kid().hero || 'vp';
  let top = HERO_TOP; if (hero === 'gh') top += Math.round(Math.sin(G.t / 18) * 2) - 1;
  const r = R(K); r(Math.round(G.x) - 8, 110, 16, 2, 'rgba(0,0,0,0.3)');
  drawHero(K, Math.round(G.x), top, hero, kind, fr, G.dir < 0);
}
function drawHud() {
  const r = R(K); r(4, 4, 52, 14, 'rgba(8,4,16,0.65)'); r(4, 4, 52, 1, '#c89a3a'); r(4, 17, 52, 1, '#c89a3a');
  r(7, 9, 4, 4, '#c89a3a'); r(11, 10, 5, 2, '#c89a3a'); r(14, 12, 1, 2, '#c89a3a');
  for (let i = 0; i < SLOTS; i++) { const sx = 19 + i * 9, on = i < G.hud, c = on ? '#ffd25a' : '#3a3054'; r(sx + 1, 7, 4, 1, c); r(sx, 8, 6, 4, c); r(sx + 1, 12, 4, 1, c); if (on) r(sx + 1, 8, 1, 1, '#fff3b0'); }
  G.fly.forEach(f => {
    const p = f.t / 40, e = p * p * (3 - 2 * p), tx = 19 + f.slot * 9 + 3, ty = 10;
    const x = f.x0 + (tx - f.x0) * e, y = f.y0 + (ty - f.y0) * e - Math.sin(p * Math.PI) * 24;
    r(x - 3, y - 3, 6, 6, '#ffd25a'); r(x - 1, y - 1, 2, 2, '#fff3b0'); glow(K, x, y, 9, 'rgba(255,226,140,0.25)');
  });
}
function render() {
  if (!G) return;
  const L = G.level, camX = Math.round(G.cam.x);
  K.setTransform(1, 0, 0, 1, 0, 0); K.clearRect(0, 0, VW, H);
  K.drawImage(bg, camX, 0, VW, H, 0, 0, VW, H);
  K.save(); K.translate(-camX, 0);
  drawDynamic(K, L, { t: G.t, doneHs: G.ls.hs, doorOpen: doorOpen() });
  drawMonster(); drawHeroLayer();
  fog(K, G.t, camX);
  K.restore();
  drawHud();
}
