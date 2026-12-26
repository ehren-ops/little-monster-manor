// Level play: walking, platforms and links (ladders, stairs, hops, gears, the well), hotspots, the path-guard monster, key pieces, the exit.
import { R, W, H, glow, fog } from './render.js';
import { hdButterfly } from './hd-critters.js';
import { drawHero, drawMon } from './sprites.js';
import { buildRoom, drawDynamic, roomScale } from './rooms.js';
import { HI, hiCanvas } from './hires.js';
import { Loop, input, fitCanvas, bindKeys, holdButton } from './engine.js';
import { runPuzzle, getRunStats } from './puzzles/core.js';
import { say, sfx, stopSay } from './audio.js';
import { kid, levelState, pieces, save } from './save.js';
import { drawItem, drawPart } from './pieces.js';
import { LEVELS } from './levels.js';
import { SUNNY } from './levels-sunny.js';
import { sunny, wk } from './world.js';
import { react, drawReactions } from './reactions.js';
import { hdOn, preloadRooms, preloadChars, applyFrames } from './hd.js';
const rooms = () => sunny() ? SUNNY : LEVELS;

const $ = id => document.getElementById(id);
const cv = $('gameCv'), K = cv.getContext('2d'), well = $('gameWell');
const SPEED = 1.35, HERO_TOP = 82, REACH = 22, FEET = 110;
const slots = () => G.level.hotspots.length;
export const peek = () => G; // read by the camera tests
const itemKey = () => (G.level.sunny ? 's' : 'd') + G.level.id;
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
// Five fireflies (Manor) or butterflies (Sunny Kingdom) per room, spread along the floors. Catching them is extra fun, never required.
function fireflySpots(L) {
  const total = L.platforms.reduce((n, p) => n + p.x2 - p.x1, 0), out = [];
  for (let i = 0; i < 5; i++) {
    let d = total * (i + 0.6) / 5.2;
    for (const p of L.platforms) { const len = p.x2 - p.x1; if (d <= len) { out.push({ i, p: p.id, x: Math.round(Math.max(p.x1 + 22, Math.min(p.x2 - 22, p.x1 + d))), y: p.y - 14 }); break; } d -= len; }
  }
  return out;
}
const NUM = ['One', 'Two', 'Three', 'Four', 'Five'];
const WINGS = ['#ff5aa0', '#f0a400', '#8a5ae0', '#2a90e0', '#ff7a3a'];
function catchFireflies() {
  if (!G.ff.length || G.trav) return;
  G.ff.forEach(s => {
    if (G.ls.ff[s.i] || s.p !== G.p || Math.abs(G.x - s.x) > 9) return;
    G.ls.ff[s.i] = 1; const n = Object.keys(G.ls.ff).length; sfx.ping(n * 2 + 2); G.pop = { x: s.x, y: s.y, t: 0 }; save();
    const what = G.level.sunny ? 'butterflies' : 'fireflies';
    if (n === 5) { toast('You caught all five ' + what + '! ' + (G.level.sunny ? 'They will flutter along with you.' : 'They will light your way.'), 5000); say('Five! You caught all the ' + what + '!', { rate: 0.85 }); G.cheer = 50; }
    else say(NUM[n - 1] + '!', { rate: 0.9, cancel: false });
  });
}
function drawFireflies() {
  if (!G.ff.length) return;
  const r = R(K), t = G.t, all = Object.keys(G.ls.ff).length === 5;
  const fly1 = (x, y, i) => {
    if (G.level.sunny && hdOn) { glow(K, x, y, 8, 'rgba(255,255,255,0.45)'); hdButterfly(K, x, y, WINGS[i], (t >> 3) + i & 1); return; }
    if (G.level.sunny) { const w = (t >> 3) + i & 1 ? 2 : 4, c = WINGS[i], px = Math.round(x), py = Math.round(y); glow(K, px, py, 8, 'rgba(255,255,255,0.45)'); r(px - w, py - 3, w, 4, c); r(px + 1, py - 3, w, 4, c); r(px - w + 1, py + 1, w - 1, 2, c); r(px + 1, py + 1, w - 1, 2, c); r(px, py - 3, 1, 6, '#4a2350'); r(px - 1, py - 4, 1, 1, '#4a2350'); r(px + 1, py - 4, 1, 1, '#4a2350'); return; }
    const b = 0.6 + 0.4 * Math.sin(t / 9 + i * 2);
    if (hdOn) { glow(K, x, y, 5 + b * 2, 'rgba(220,255,120,' + (0.3 + b * 0.25).toFixed(2) + ')'); K.fillStyle = '#f8ffc8'; K.beginPath(); K.arc(x, y, 0.8, 0, 7); K.fill(); return; }
    glow(K, x, y, 6 + b * 2, 'rgba(220,255,120,' + (0.20 + b * 0.2).toFixed(2) + ')'); r(Math.round(x) - 1, Math.round(y) - 1, 2, 2, '#f4ffb0'); r(Math.round(x) - 2 - (t >> 2 & 1), Math.round(y) - 2, 1, 1, '#c8d8ff'); r(Math.round(x) + 1 + (t >> 2 & 1), Math.round(y) - 2, 1, 1, '#c8d8ff'); };
  G.ff.forEach(s => {
    if (all) fly1(G.x + Math.cos(t / 40 + s.i * 1.26) * 17, G.y - 18 + Math.sin(t / 27 + s.i * 1.9) * 13, s.i);
    else if (!G.ls.ff[s.i]) fly1(s.x + Math.sin(t / 37 + s.i * 3) * 4, s.y + Math.sin(t / 23 + s.i) * 4, s.i);
  });
  if (G.pop && G.pop.t < 24) { const k = G.pop.t++; for (let i = 0; i < 6; i++) r(Math.round(G.pop.x + Math.cos(i) * k * 0.7), Math.round(G.pop.y + Math.sin(i) * k * 0.7 - k * 0.3), 1, 1, '#f4ffb0'); }
}
// After a few quiet seconds, a small arrow shows where to go next, even when it is off screen.
// Unsolved mazes glow brightly, with rings and sparks, so nobody misses them.
function drawMazeGlow(camX, camY) {
  const L = G.level, r = R(K), sun = L.sunny;
  L.hotspots.forEach(h => {
    if (h.games.indexOf('maze') < 0 || G.ls.hs[h.id]) return;
    const x = Math.round(h.cx - camX), y = Math.round(h.hit[1] + h.hit[3] / 2 - camY), rad = Math.max(h.hit[2], h.hit[3]) / 2;
    if (x < -40 || x > VW + 40 || y < -40 || y > H + 40) return;
    const beat = Math.sin(G.t / 12);
    glow(K, x, y, rad * 1.7 + beat * 5, sun ? 'rgba(255,190,30,' + (0.34 + beat * 0.08).toFixed(2) + ')' : 'rgba(255,200,80,' + (0.30 + beat * 0.08).toFixed(2) + ')');
    const q = (G.t % 70) / 70; K.strokeStyle = 'rgba(' + (sun ? '255,150,0,' : '255,220,120,') + (0.8 * (1 - q)).toFixed(2) + ')'; K.lineWidth = 2; K.beginPath(); K.arc(x, y, rad * (0.8 + q * 0.7), 0, 7); K.stroke();
    for (let i = 0; i < 6; i++) { const a = G.t / 40 + i * 1.05, sx = Math.round(x + Math.cos(a) * (rad + 6)), sy = Math.round(y + Math.sin(a) * (rad + 2)), n = (G.t >> 3) + i & 1 ? 2 : 1; r(sx - n, sy, n * 2 + 1, 1, '#fff6c8'); r(sx, sy - n, 1, n * 2 + 1, '#fff6c8'); }
  });
}
function drawGuide(camX, camY) {
  if (G.idle < 360 || G.busy || G.ended || G.trav) return;
  const g = nextGoal(); if (!g) return;
  const L = G.level, h = g.kind === 'hs' && L.hotspots.find(x => x.id === g.id), gy = h ? h.hit[1] - 4 : plat(g.p).y - 52;
  const sx = g.x - camX, sy = gy - camY, bob = Math.sin(G.t / 12) * 2.5, r = R(K), c = L.sunny ? '#d6287a' : '#ffd25a', edge = L.sunny ? '#ffffff' : '#3a1a0a';
  const arrow = (x, y, ang) => { K.save(); K.translate(x, y); K.rotate(ang); K.beginPath(); K.moveTo(0, 7); K.lineTo(-7, -1); K.lineTo(-3, -1); K.lineTo(-3, -7); K.lineTo(3, -7); K.lineTo(3, -1); K.lineTo(7, -1); K.closePath(); K.lineWidth = 2.5; K.strokeStyle = edge; K.stroke(); K.fillStyle = c; K.fill(); K.restore(); };
  if (sx < 6) arrow(14 - bob, H / 2, Math.PI / 2); else if (sx > VW - 6) arrow(VW - 14 + bob, H / 2, -Math.PI / 2);
  else if (sy < 4) arrow(sx, 24 - bob, Math.PI); else if (sy > H - 6) arrow(sx, H - 34 + bob, 0); else arrow(sx, Math.max(24, sy - 8) + bob, 0);
}
// Fill the whole screen: scale by height, then widen the logical view so wide phones show more of the room.
function fit() {
  const bw = well.clientWidth || innerWidth, bh = well.clientHeight || innerHeight;
  scale = Math.max(1, Math.min(bh / H, bw / W));
  VW = Math.max(W, Math.min(G ? G.level.w : 512, Math.ceil(bw / scale)));
  if (cv.width !== VW * HI || cv.height !== H * HI) hiCanvas(cv, VW, H);
  cv.style.imageRendering = hdOn ? 'auto' : '';
  cv.style.width = Math.round(VW * scale) + 'px'; cv.style.height = Math.round(H * scale) + 'px';
  if (G) G.cam.x = Math.max(0, Math.min(G.level.w - VW, G.cam.x));
}

const plat = id => G.level.platforms.find(p => p.id === id);
const lh = () => G.level.h || H;
/* ---------- camera ----------
   The hero sits toward the back of the screen so what is coming up shows ahead of them. Walking, that is the way they face;
   standing still, it is the way to the next piece. The turn is eased so the view never whips, and two hard limits
   (BACK/FRONT across, LOW/HIGH up and down) keep the hero on screen however fast they fall, ride or hop. */
const LEAD = 0.21, BACK = 0.22, FRONT = 0.78, LOW = 122, HIGH = 56, TURN = 18;
const clampX = x => Math.max(0, Math.min(G.level.w - VW, x));
const clampY = y => Math.max(0, Math.min(lh() - H, y));
const snap = v => Math.round(v * HI) / HI; // hero and camera round the same way, so the hero never shivers against the view
function lookWay() {
  const T = G.trav;
  if (T) return Math.sign(T.to.x - T.from.x) || G.face;
  if (G.moving) return G.dir;
  if (G.idle < 30) return G.face; // a short stop is not a change of mind
  if (G.ended) return G.face;
  const n = nextGoal(); if (!n) return G.face;
  const r = route(G.p, n.p), x = r && r.length ? (r[0].dir > 0 ? r[0].link.a : r[0].link.b).x : n.x;
  return Math.abs(x - G.x) < 20 ? G.face : Math.sign(x - G.x);
}
// where the feet should sit on screen: higher up when the way leads down, lower when it leads up
function feetAt() { const T = G.trav; return !T || Math.abs(T.ty - T.fy) < 30 ? FEET : T.ty > T.fy ? 84 : 118; }
function camSet() {
  G.face = G.dir; G.want = G.dir; G.wantT = 0; G.lead = G.face * LEAD;
  G.cam.x = clampX(G.x - VW / 2 + G.lead * VW); G.cam.y = clampY(G.y - FEET);
}
function camUpdate() {
  if (G.t % 4 === 0 || G.moving) {
    const way = lookWay();
    if (way !== G.want) { G.want = way; G.wantT = G.t; }
    if (G.t - G.wantT >= TURN) G.face = G.want;
  }
  G.lead += (G.face * LEAD - G.lead) * 0.035;
  const tx = clampX(G.x - VW / 2 + G.lead * VW);
  G.cam.x += (tx - G.cam.x) * 0.2; if (Math.abs(tx - G.cam.x) < 0.25) G.cam.x = tx;
  G.cam.x = clampX(Math.max(G.x - VW * FRONT, Math.min(G.x - VW * BACK, G.cam.x)));
  const ty = clampY(G.y - feetAt());
  G.cam.y += (ty - G.cam.y) * 0.12; if (Math.abs(ty - G.cam.y) < 0.25) G.cam.y = ty;
  G.cam.y = clampY(Math.max(G.y - LOW, Math.min(G.y - HIGH, G.cam.y)));
}

export function startLevel(id, callbacks) {
  setup(); cb = callbacks || {};
  let level = rooms().find(l => l.id === id); const ls = levelState(id), k = wk();
  applyFrames(level);
  bg = buildRoom(level);
  const list = rooms(), i = list.indexOf(level); preloadRooms(list.slice(i, i + 2), true);
  preloadChars(['h_' + (k.hero || (level.sunny ? 'ro' : 'vp'))].concat(level.monster ? ['m_' + level.monster.type] : []));
  G = { level, ls, p: level.start.p, x: level.start.x, y: 0, dir: 1, moving: false, cam: { x: 0, y: 0 }, t: 0, goal: null, steps: [], trav: null, linkCool: 0, busy: false, cool: 0, cheer: 0, fly: [], hud: pieces(id), mon: { t: 0, state: ls.monster ? 'gone' : 'idle', x: level.monster ? level.monster.x : 0, d: level.monster && level.monster.dir === 'left' ? 1 : -1, wait: 0 }, ended: false, vine: 0, idle: 0, pop: null, fx: [], ff: fireflySpots(level) };
  ls.ff = ls.ff || {};
  const sv = k.x != null && !ls.done && k.p && level.platforms.find(p => p.id === k.p);
  if (sv) { G.p = k.p; G.x = Math.min(Math.max(k.x, plat(k.p).x1), plat(k.p).x2); }
  G.y = plat(G.p).y;
  fit();
  camSet();
  if (loop) loop.stop();
  loop = new Loop(update, render); loop.start();
  const fresh = !Object.keys(ls.hs).length && !ls.monster;
  if (fresh && !sv && !(ls.plays > 0)) showStory(level);
  updateAct();
}
function showStory(level) {
  const nm = kid().name, name = nm ? nm + ', ' : '';
  $('storyTitle').textContent = level.id + '. ' + level.name;
  $('storyTxt').textContent = level.story;
  $('storyTip').textContent = (level.id === 1 ? 'In a hurry? You can say hello to the ' + (level.sunny ? 'friend in this room' : 'guardian') + ' at the end for a quick pass, but you only get one star. ' : '') + 'Psst: one secret hides in every room. Look for a little twinkle!';
  $('story').hidden = false; loop.paused = true;
  say((nm ? 'Hello, ' + nm + '. ' : '') + level.story, { rate: 0.85 });
  $('storyGo').onclick = () => { sfx.pop(); $('story').hidden = true; if (loop) { loop.paused = false; loop.last = 0; } toast(nm ? 'Tap the glowing things, ' + nm + '!' : 'Tap the glowing things!', 4200); };
}
export function stopLevel() { if (loop) loop.stop(); loop = null; stopSay(); persist(); G = null; }
function leave() { stopLevel(); }
function persist() { if (!G || G.trav) return; wk().x = Math.round(G.x); wk().p = G.p; save(); }
export const stats = () => loop ? { maxFrame: loop.maxFrame, slow: loop.slow } : null;
export const debugState = () => G;

/* ---------- helpers ---------- */
const MON_NAME = { bat: 'bat', worm: 'bookworm', knight: 'suit of armor', gargoyle: 'gargoyle', owl: 'cuckoo owl', skeleton: 'skeleton', dracula: 'Grandpa Dracula', flora: 'butterfly', chirp: 'bluebird', ladybug: 'ladybug', swan: 'swan', unicorn: 'unicorn', twinkle: 'gem sprite', sunbeam: 'princess' };
const FLYERS = ['bat', 'gargoyle', 'owl', 'flora', 'chirp', 'twinkle'];
const TALL = { worm: 17, knight: 20, gargoyle: 18, owl: 17, skeleton: 20, dracula: 24, ladybug: 20, swan: 20, unicorn: 22, sunbeam: 23 };
// flyers keep their own height; walkers are set so their feet meet the floor
const monY = m => TALL[m.type] && !(m.type === 'gargoyle') ? plat(m.p).y - TALL[m.type] * 2 + 2 : m.y;
const monsterActive = () => G.level.monster && G.mon.state === 'idle';
const allPieces = () => pieces(G.level.id) >= slots();
const doorOpen = () => (allPieces() || G.ls.quick) && !monsterActive();
function toast(t, ms) { const e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { e.hidden = true; }, ms || 3200); }
function bounds() {
  const p = plat(G.p); let lo = p.x1, hi = p.x2;
  return [lo, hi];
}
const linkEnds = lk => [lk.a, lk.b];
const usable = lk => !lk.locked;
// Route over links: returns the list of {link, dir} to take to reach platform `to`, or null.
function route(from, to) {
  if (from === to) return [];
  const q = [[from, []]], seen = new Set([from]);
  while (q.length) {
    const [p, path] = q.shift();
    for (const lk of G.level.links) {
      if (!usable(lk)) continue;
      let dir = 0, nx = null;
      if (lk.a.p === p) { dir = 1; nx = lk.b.p; } else if (lk.b.p === p) { dir = -1; nx = lk.a.p; } else continue;
      if (seen.has(nx)) continue; seen.add(nx);
      const np = path.concat([{ link: lk, dir }]); if (nx === to) return np; q.push([nx, np]);
    }
  }
  return null;
}
function goalList() {
  const L = G.level, c = [];
  if (!G.ls.quick) L.hotspots.forEach(h => { if (!G.ls.hs[h.id]) c.push({ kind: 'hs', id: h.id, x: h.cx, p: h.p }); });
  if (monsterActive() && (pieces(L.id) >= slots() || c.length === 0)) c.push({ kind: 'monster', x: G.mon.x, p: L.monster.p });
  if (doorOpen()) c.push({ kind: 'exit', x: L.exit.cx, p: L.exit.p });
  return c;
}
function cost(g) { const r = route(G.p, g.p); if (!r) return 1e9; return r.length * 1000 + Math.abs(g.x - G.x); }
function nextGoal() { const c = goalList().filter(g => cost(g) < 1e9); c.sort((a, b) => cost(a) - cost(b)); return c[0] || null; }
function nearLink() {
  for (const lk of G.level.links) {
    if (lk.auto || !usable(lk)) continue;
    for (const [e, dir] of [[lk.a, 1], [lk.b, -1]]) if (e.p === G.p && Math.abs(G.x - e.x) <= 16) return { kind: 'climb', link: lk, dir };
  }
  return null;
}
function eggOpen() { const e = G.level.egg; return e && !(wk().eggs || {})[G.level.id]; }
function nearGoal() {
  const L = G.level;
  for (const h of L.hotspots) if (!G.ls.hs[h.id] && h.p === G.p && Math.abs(G.x - h.cx) <= REACH) return { kind: 'hs', id: h.id, x: h.cx, p: h.p };
  if (eggOpen() && L.egg.p === G.p && Math.abs(G.x - L.egg.cx) <= 16) return { kind: 'egg', x: L.egg.cx, p: G.p };
  if (monsterActive() && L.monster.p === G.p && Math.abs(G.x - G.mon.x) <= 30) return { kind: 'monster', x: G.mon.x, p: G.p };
  if (L.exit.p === G.p && Math.abs(G.x - L.exit.cx) <= 26) return { kind: 'exit', x: L.exit.cx, p: G.p };
  return nearLink();
}
function updateAct() { const b = $('bAct'); const ready = G && !G.busy && !G.trav && !!nearGoal(); b.classList.toggle('ready', ready); }

/* ---------- input ---------- */
function act() {
  if (!G || G.busy || G.ended || G.trav) return;
  const n = nearGoal(), g = nextGoal();
  // beside a ladder the star only climbs when the next thing to do is not on this floor
  if (n && !(n.kind === 'climb' && g && g.p === G.p)) { if (n.kind === 'climb') startTravel(n.link, n.dir); else trigger(n); return; }
  if (g) setGoal(g);
}
function setGoal(g) {
  const r = route(G.p, g.p); if (!r) return;
  G.goal = g; G.steps = r;
}
function onTap(e) {
  if (!G || G.busy || G.ended || G.trav) return;
  e.preventDefault();
  const rc = cv.getBoundingClientRect();
  const lx = (e.clientX - rc.left) / rc.width * VW + Math.round(G.cam.x), ly = (e.clientY - rc.top) / rc.height * H + Math.round(G.cam.y);
  const L = G.level, inR = ([x, y, w, h]) => lx >= x && lx <= x + w && ly >= y && ly <= y + h;
  for (const h of L.hotspots) if (!G.ls.hs[h.id] && inR(h.hit)) { setGoal({ kind: 'hs', id: h.id, x: h.cx, p: h.p }); return; }
  if (eggOpen() && inR(L.egg.hit)) { setGoal({ kind: 'egg', x: L.egg.cx, p: L.egg.p }); return; }
  if (monsterActive()) { const m = L.monster; if (inR([G.mon.x - 24, monY(m) - 12, 48, 52])) { setGoal({ kind: 'monster', x: G.mon.x, p: m.p }); return; } }
  if (inR(L.exit.hit)) { setGoal({ kind: 'exit', x: L.exit.cx, p: L.exit.p }); return; }
  for (const lk of L.links) { // tap a ladder or stairs to use it
    if (!usable(lk)) continue;
    const ax = lk.a.x, bx = lk.b.x, ay = plat(lk.a.p).y, by = plat(lk.b.p).y;
    if (lx >= Math.min(ax, bx) - 14 && lx <= Math.max(ax, bx) + 14 && ly >= Math.min(ay, by) - 20 && ly <= Math.max(ay, by) + 6 && lk.type !== 'hop' && lk.type !== 'ride') {
      const from = plat(lk.a.p) && G.p === lk.a.p ? 1 : G.p === lk.b.p ? -1 : 0;
      if (from) { G.goal = { kind: 'climb', x: (from > 0 ? lk.a : lk.b).x, p: G.p }; G.steps = [{ link: lk, dir: from }]; return; }
    }
  }
  // scenery answers back
  const fx = react(L, lx, ly);
  if (fx) { if (!G.fx.some(f => f.d === fx.d)) G.fx.push(fx); return; }
  // tapping the floor walks there (on the platform whose floor is nearest the tap)
  let best = null, bd = 1e9;
  for (const p of L.platforms) { const d = Math.abs(ly - p.y + 20); if (lx >= p.x1 - 10 && lx <= p.x2 + 10 && d < bd && d < 70) { bd = d; best = p; } }
  if (best) { const g = { kind: 'walk', x: Math.max(best.x1, Math.min(best.x2, lx)), p: best.id }; setGoal(g); }
}

/* ---------- links ---------- */
function startTravel(lk, dir) {
  if (G.trav) return;
  if (G.steps.length && G.steps[0].link === lk) G.steps.shift(); else { G.goal = null; G.steps = []; }
  if (G.goal && !G.steps.length && G.goal.kind === 'climb') G.goal = null;
  const from = dir > 0 ? lk.a : lk.b, to = dir > 0 ? lk.b : lk.a, fy = plat(from.p).y, ty = plat(to.p).y;
  const dist = Math.hypot(to.x - from.x, ty - fy);
  const dur = lk.type === 'hop' ? 26 : lk.type === 'ride' ? 80 : lk.type === 'well' ? 54 : Math.max(30, Math.round(dist / SPEED));
  G.trav = { lk, from, to, fy, ty, t: 0, dur, dir };
  G.moving = false; input.left = input.right = false; G.target = null;
  if (lk.type === 'hop') sfx.whoosh(); else if (lk.type === 'ride') sfx.creak(); else if (lk.type === 'well') sfx.whoosh();
  G.dir = to.x >= from.x ? 1 : -1; if (to.x === from.x) G.dir = 1;
  updateAct();
}
function travelStep() {
  const T = G.trav; T.t++;
  const p = Math.min(1, T.t / T.dur), e = T.lk.type === 'well' ? p * p : p * p * (3 - 2 * p);
  G.x = T.from.x + (T.to.x - T.from.x) * (T.lk.type === 'ladder' || T.lk.type === 'vine' ? p : e);
  G.y = T.fy + (T.ty - T.fy) * (T.lk.type === 'hop' ? p : e);
  if (T.lk.type === 'hop') G.y -= Math.sin(p * Math.PI) * 22;
  if ((T.lk.type === 'ladder' || T.lk.type === 'vine' || T.lk.type === 'stairs') && T.t % 12 === 0) sfx.step();
  if (p >= 1) {
    const to = T.to, pl2 = plat(to.p), end = G.trav; G.trav = null; G.p = to.p; G.y = pl2.y;
    if (T.lk.auto) { const inward = (pl2.x1 + pl2.x2) / 2 > to.x ? 1 : -1; G.x = to.x + inward * 16; G.dir = inward; G.linkCool = 45; }
    else G.x = to.x;
    if (T.lk.type === 'hop') sfx.step();
    if (end.exit) finishExit();
    persist();
  }
}

/* ---------- puzzles and rewards ---------- */
// Each replay rotates which puzzle type sits at each hotspot, and Sparkle's seen list favors questions not asked yet.
function gameFor(h) { const g = h.games; return g[(G.ls.plays || 0) % g.length]; }
async function trigger(g) {
  if (G.busy) return;
  const L = G.level;
  if (g.kind === 'exit') return tryExit();
  if (g.kind === 'walk' || g.kind === 'climb') return;
  if (g.kind === 'egg' && !eggOpen()) return;
  const m = L.monster;
  const game = g.kind === 'egg' ? (L.sunny ? 'sriddle' : 'riddle') + L.id : g.kind === 'monster' ? m.games[(G.ls.plays || 0) % m.games.length] : gameFor(L.hotspots.find(h => h.id === g.id));
  sfx.sparkle(); if (g.kind === 'monster') { if (L.sunny) sfx.mon(m.type); else sfx.squeak(); }
  const egg = g.kind === 'egg';
  G.busy = true; loop.paused = true; G.goal = null; G.steps = []; input.left = input.right = false;
  $('toast').hidden = true;
  const prize = g.kind === 'hs' ? { key: itemKey(), got: pieces(L.id), item: L.item } : null; // the guard's game is a pass, not a piece
  const res = await runPuzzle({ game, diff: kid().diff, seen: kid().seen, prize });
  G.busy = false; loop.paused = false; loop.last = 0;
  if (!G || G.ended) return;
  if (res === 'done' && g.kind === 'egg') { foundEgg(); return; }
  if (res === 'done') { const st = getRunStats(); G.ls.q = (G.ls.q || 0) + st.q; G.ls.ft = (G.ls.ft || 0) + st.ft; award(g); }
  else { if (g.kind === 'monster') { const side = G.x <= G.mon.x ? -1 : 1; G.x = Math.max(plat(G.p).x1, Math.min(plat(G.p).x2, G.mon.x + side * 34)); G.cool = 90; G.mon.wait = 150; G.mon.d = -side; } updateAct(); save(); }
}
function foundEgg() {
  const L = G.level; wk().eggs = wk().eggs || {}; wk().eggs[L.id] = 1; G.cheer = 90; sfx.piece(); save();
  const n = Object.keys(wk().eggs).length, t = L.egg.clue + ' (Secrets found: ' + n + ' of 7)';
  toast(t, 10000); say(L.egg.clue + (n === 7 ? ' You found every secret!' : ''), { rate: 0.85 }); updateAct();
}
function award(g) {
  const L = G.level;
  G.cheer = 70; sfx.piece();
  if (g.kind === 'hs') {
    G.ls.hs[g.id] = 1; const h = L.hotspots.find(x => x.id === g.id);
    G.fly.push({ x0: h.glow[0] - G.cam.x, y0: h.glow[1] - G.cam.y, slot: pieces(L.id) - 1, t: 0 });
  } else {
    G.ls.monster = true; G.mon.state = 'leaving'; G.mon.t = 0; sfx.whoosh();
    if (pieces(L.id) < slots()) { G.ls.quick = true; setTimeout(() => { if (G && !G.ended && !G.busy) announceDoor(); }, 1800); }
    if (G.hud >= slots() && pieces(L.id) >= slots()) setTimeout(() => { if (G && !G.ended && !G.busy) announceDoor(); }, 1800);
  }
  save(); persist(); updateAct();
}
function pieceLanded() {
  G.hud = Math.min(slots(), G.hud + 1); sfx.chime();
  if (G.hud === 2 && G.level.mid) { toast(G.level.mid, 6500); say(G.level.mid, { rate: 0.85 }); } // a little more of the story
  if (G.hud >= slots()) {
    if (monsterActive()) { const nm = MON_NAME[G.level.monster.type] || 'guard'; const t = 'You made the ' + G.level.item + '! Now say hello to the ' + nm + '.'; toast(t, 6000); say(t, { rate: 0.8 }); }
    else announceDoor();
  }
}
const OUT = { door: 'Tap the door, or press the star button, to go inside.', glide: 'Tap the glowing spot, or press the star button, to glide to the next place.', lift: 'Tap the lift, or press the star button, to ride up.', vine: 'The vine grew! Tap it, or press the star button, to climb.', sunending: 'The festival is ready! Tap the glowing spot, or press the star button.', ending: 'The sun is coming! Tap the glowing spot, or press the star button.' };
function announceDoor() { sfx.doorOpen(); const L = G.level, kind = L.sunny && L.exit.kind === 'ending' ? 'sunending' : L.exit.kind;
  const t = (G.ls.monster && L.thanks ? L.thanks + ' ' : '') + (L.exit.kind === 'door' ? 'The door is open! ' : 'The way is open! ') + (OUT[kind] || OUT.door); toast(t, 7000); say(t, { rate: 0.8 }); if (G.level.exit.kind === 'vine') G.vineGrow = true; }
async function tryExit() {
  const L = G.level, ex = L.exit;
  if (!doorOpen()) {
    const nm = L.monster ? MON_NAME[L.monster.type] : 'guard';
    const t = pieces(L.id) < slots() ? 'The way is closed. Find the glowing things to make the ' + L.item + ', or ' + (L.sunny ? 'say hello to the ' : 'play the ') + nm + ' for a quick pass with one star.' : 'Say hello to the ' + nm + ' first.';
    toast(t, 4500); say(t, { rate: 0.8 }); G.goal = null; G.steps = []; return;
  }
  G.goal = null; G.steps = []; input.left = input.right = false;
  const stars = () => { const q = G.ls.q || 0, r = q ? (G.ls.ft || 0) / q : 1; G.ls.stars = G.ls.quick && pieces(L.id) < slots() ? 1 : r >= 0.85 ? 3 : r >= 0.6 ? 2 : 1; G.ls.best = Math.max(G.ls.best || 0, G.ls.stars); };
  stars();
  if (ex.link) { const lk = L.links.find(l => l.id === ex.link); lk.locked = false; G.ended = true; sfx.creak(); startTravel(lk, 1); G.trav.exit = true; return; }
  G.ended = true; sfx.creak();
  if (ex.kind === 'glide' || ex.kind === 'lift') { G.exitAnim = { kind: ex.kind, t: 0 }; sfx.whoosh(); }
  setTimeout(finishExit, ex.kind === 'glide' || ex.kind === 'lift' ? 1300 : 700);
}
function finishExit() {
  if (!G || G.done) return; G.done = true;
  const L = G.level;
  setTimeout(() => { sfx.fanfare(); G.ls.done = true; save(); stopLevel(); if (L.exit.kind === 'ending' && cb.onEnding) cb.onEnding(L); else cb.onComplete && cb.onComplete(L); }, L.exit.link ? 500 : 0);
}

/* ---------- update ---------- */
function update() {
  const L = G.level; G.t++;
  if (G.cool > 0) G.cool--; if (G.linkCool > 0) G.linkCool--;
  if (G.vineGrow || (G.level.exit.link && doorOpen())) G.vine = Math.min(1, G.vine + 0.02);
  if (G.trav) { travelStep(); camUpdate(); fly(); monUpdate(); return; }
  if (G.exitAnim) G.exitAnim.t++;
  const p = plat(G.p), [lo, hi] = bounds();
  let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (dx) { G.goal = null; G.steps = []; }
  else if (G.goal && !G.ended) {
    let tx;
    if (G.steps.length) { const s = G.steps[0], end = s.dir > 0 ? s.link.a : s.link.b; tx = end.x; if (Math.abs(tx - G.x) <= SPEED) { G.x = tx; const st = G.steps[0]; startTravel(st.link, st.dir); camUpdate(); return; } }
    else { if (G.goal.kind === 'monster' && monsterActive()) G.goal.x = G.mon.x; tx = Math.max(lo, Math.min(hi, G.goal.x)); if (Math.abs(tx - G.x) <= SPEED) { G.x = tx; const g = G.goal; G.goal = null; if (g.kind !== 'walk') trigger(g); } }
    if (G.goal && Math.abs(tx - G.x) > SPEED) dx = Math.sign(tx - G.x);
  }
  G.moving = dx !== 0;
  G.idle = G.moving ? 0 : G.idle + 1;
  catchFireflies();
  if (G.moving && G.t % 14 === 0) sfx.step();
  if (dx) { G.dir = dx; G.x += dx * SPEED; }
  G.x = Math.max(lo, Math.min(hi, G.x));
  // walking into the end of a platform that has an automatic link (stairs, hops, gears) takes it
  if (!G.ended && G.linkCool === 0 && !G.busy && dx) {
    for (const lk of L.links) {
      if (!lk.auto || !usable(lk)) continue;
      for (const [e, dir] of [[lk.a, 1], [lk.b, -1]]) if (e.p === G.p && Math.abs(G.x - e.x) <= 1.2 && dx === (e.x <= (p.x1 + p.x2) / 2 ? -1 : 1)) { startTravel(lk, dir); return; }
    }
  }
  // bumping into the roaming monster opens its puzzle
  const m = L.monster;
  if (monsterActive() && m.p === G.p && G.cool === 0 && !G.busy && G.linkCool === 0 && !G.trav && !G.ended && Math.abs(G.x - G.mon.x) <= 14) trigger({ kind: 'monster', x: G.mon.x, p: m.p });
  camUpdate(); fly(); monUpdate();
  if (G.cheer > 0) G.cheer--;
  if (G.t % 6 === 0) updateAct();
}
function fly() { G.fly.forEach(f => { f.t++; }); const landed = G.fly.filter(f => f.t >= 40); G.fly = G.fly.filter(f => f.t < 40); landed.forEach(pieceLanded); }
function monUpdate() {
  const M = G.mon, m = G.level.monster;
  if (M.state === 'leaving') { M.t++; if (M.t > 130) M.state = 'gone'; return; }
  // the guardian wanders back and forth along its patch of floor, pausing now and then
  if (M.state !== 'idle' || !m.patrol || G.busy || G.ended) return;
  if (M.wait > 0) { M.wait--; return; }
  const flyer = FLYERS.includes(m.type), sp = flyer ? 0.4 : m.boss ? 0.22 : 0.27;
  M.x += M.d * sp;
  if (M.x <= m.patrol[0]) { M.x = m.patrol[0]; M.d = 1; M.wait = 70; }
  else if (M.x >= m.patrol[1]) { M.x = m.patrol[1]; M.d = -1; M.wait = 70; }
  else if (G.t % 150 === 0 && Math.random() < 0.35) M.wait = 45;
}

/* ---------- render ---------- */
function drawMonster() {
  const m = G.level.monster; if (!m || G.mon.state === 'gone') return;
  const t = G.t, flyer = FLYERS.includes(m.type) && m.type !== 'owl', base = monY(m);
  let x = G.mon.x, y = base + (flyer ? Math.sin(t / 20) * 3 : Math.round(Math.sin(t / 30) * 0.6)), f = Math.floor(t / 10);
  const away = m.dir === 'left' ? -1 : 1;
  if (G.mon.state === 'leaving') { const p = G.mon.t / 130; f = Math.floor(t / 4); x = G.mon.x + away * p * (flyer ? 150 : 110); y = flyer ? base - p * 70 + Math.sin(t / 6) * 3 : base - Math.abs(Math.sin(p * 16)) * 10; }
  else { const pulse = (Math.sin(t / 54 * Math.PI * 2) + 1) / 2; glow(K, x, y + 8, 22 + pulse * 5, 'rgba(255,224,138,' + (0.10 + pulse * 0.16).toFixed(3) + ')'); }
  const shades = (m.type === 'dracula' || m.type === 'sunbeam') && G.mon.state === 'leaving'; // sunglasses, or the crown
  { const fl = plat(m.p).y, sw = flyer || m.type === 'gargoyle' ? 9 : 14; K.fillStyle = 'rgba(0,0,0,0.28)'; K.beginPath(); K.ellipse(x, fl + 2, sw, 2.5, 0, 0, 7); K.fill(); }
  drawMon(K, m.type, x, y, f, { flip: G.mon.d < 0, shades });
  if (G.mon.state === 'leaving' && G.mon.t < 70) { const r = R(K); const hy = y - 8 - (G.mon.t % 30) / 3; r(x - 2, hy, 2, 2, '#ff9ac0'); r(x, hy - 1, 2, 2, '#ff9ac0'); r(x + 2, hy, 2, 2, '#ff9ac0'); r(x - 1, hy + 2, 4, 1, '#ff9ac0'); }
}
function drawHeroLayer() {
  let kind = 'idle', fr = Math.floor(G.t / 40);
  const T = G.trav;
  if (G.cheer > 0) { kind = 'cheer'; fr = Math.floor(G.t / 9); }
  else if (T) { const lt = T.lk.type; if (lt === 'ladder' || lt === 'vine' || (lt === 'well' && T.ty < T.fy)) { kind = 'climb'; fr = Math.floor(G.t / 8); } else if (lt === 'stairs') { kind = 'walk'; fr = Math.floor(G.t / 7); } else if (lt === 'hop' || lt === 'well') { kind = 'cheer'; fr = Math.floor(G.t / 6); } }
  else if (G.moving) { kind = 'walk'; fr = Math.floor(G.t / 7); }
  const hero = wk().hero || (G.level.sunny ? 'ro' : 'vp');
  const top = G.y - (FEET - HERO_TOP) + (hero === 'gh' ? Math.round(Math.sin(G.t / 18) * 2) - 1 : 0);
  const r = R(K); if (!T || T.lk.type === 'stairs') r(snap(G.x) - 8, snap(G.y), 16, 2, 'rgba(0,0,0,0.3)');
  const ea = G.exitAnim; let ey = 0, ex = 0; if (ea) { ey = ea.kind === 'lift' ? -ea.t * 1.4 : -Math.sin(Math.min(1, ea.t / 70) * Math.PI / 2) * 40; ex = ea.kind === 'glide' ? ea.t * 1.6 : 0; }
  drawHero(K, snap(G.x + ex), snap(top + ey), hero, kind, fr, G.dir < 0);
}
function drawHud() {
  const r = R(K); const hw = 34, light = G.level.sunny;
  const small = 1;
  K.save(); K.scale(small, small); r(4, 4, hw, 34, light ? 'rgba(255,255,255,0.88)' : 'rgba(8,4,16,0.7)'); r(4, 4, hw, 1, '#c89a3a'); r(4, 37, hw, 1, '#c89a3a');
  drawItem(K, itemKey(), G.hud, 6, 6, 30, light ? '#e6cfe0' : '#4a3d6e');
  if ((wk().eggs || {})[G.level.id]) { const ex = 4 + hw + 4; r(ex, 5, 12, 12, G.level.sunny ? 'rgba(255,255,255,0.85)' : 'rgba(8,4,16,0.65)'); r(ex + 6, 7, 2, 8, '#ff9ac0'); r(ex + 3, 10, 8, 2, '#ff9ac0'); r(ex + 5, 9, 4, 4, '#ffd0e4'); }
  if (G.ff.length) { const fx = 4, n = Object.keys(G.ls.ff).length; r(fx, 40, 39, 11, G.level.sunny ? 'rgba(255,255,255,0.85)' : 'rgba(8,4,16,0.65)'); for (let i = 0; i < 5; i++) { if (i < n && !G.level.sunny) glow(K, fx + 6 + i * 7, 45, 4, 'rgba(220,255,120,0.45)'); r(fx + 5 + i * 7, 44, 3, 3, i < n ? (G.level.sunny ? WINGS[i] : '#f4ffb0') : G.level.sunny ? '#e8c8da' : '#3a3054'); } }
  K.restore();
  G.fly.forEach(f => {
    const p = f.t / 40, e = p * p * (3 - 2 * p), tx = 21 * small, ty = 21 * small;
    const x = f.x0 + (tx - f.x0) * e, y = f.y0 + (ty - f.y0) * e - Math.sin(p * Math.PI) * 24;
    glow(K, x, y, 16, 'rgba(255,226,140,0.45)'); drawPart(K, itemKey(), f.slot, x, y, 30 + Math.sin(p * Math.PI) * 14);
  });
}
function render() {
  if (!G) return;
  const L = G.level, camX = snap(G.cam.x), camY = snap(G.cam.y);
  bg = buildRoom(L); // the painted room replaces the pixel one as soon as it has loaded
  const s = roomScale(bg, L), painted = !(bg instanceof HTMLCanvasElement);
  K.setTransform(HI, 0, 0, HI, 0, 0); K.imageSmoothingEnabled = painted; K.imageSmoothingQuality = 'low'; // the painting is copied 1:1 (camera snaps to its pixels), so plain smoothing looks the same and costs far less K.clearRect(0, 0, VW, H);
  K.drawImage(bg, camX * s, camY * s, VW * s, H * s, 0, 0, VW, H);
  K.save(); K.translate(-camX, -camY);
  const st = { t: G.t, egg: eggOpen(), doneHs: G.ls.hs, doorOpen: doorOpen(), unlocked: G.vine >= 1, vine: G.vine, hd: painted };
  drawDynamic(K, L, st);
  G.fx = drawReactions(K, G.fx, L.sunny, painted);
  drawMonster(); drawHeroLayer(); drawFireflies();
  K.restore();
  if (!L.sunny && (L.h === undefined || L.h <= H)) fog(K, G.t, camX);
  if (!L.sunny) shade();
  K.imageSmoothingEnabled = false; // puzzle pieces and arrows stay crisp
  drawMazeGlow(camX, camY);
  drawGuide(camX, camY);
  drawHud();
}
// Darker corners for the Manor, built once per screen width at full screen resolution and copied 1:1.
// (Stretching a small one up every frame with smoothing cost about two thirds of the frame rate on tablets.)
let vig = null;
function shade() {
  const bw = Math.round(VW * HI), bh = Math.round(H * HI);
  if (!vig || vig.width !== bw || vig.height !== bh) {
    vig = document.createElement('canvas'); vig.width = bw; vig.height = bh; const V = vig.getContext('2d'), g = V.createRadialGradient(bw / 2, bh * 0.6, bh * 0.45, bw / 2, bh * 0.6, Math.max(bw, bh) * 0.72);
    g.addColorStop(0, 'rgba(6,3,14,0)'); g.addColorStop(1, 'rgba(6,3,14,0.55)'); V.fillStyle = g; V.fillRect(0, 0, bw, bh);
  }
  K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.drawImage(vig, 0, 0); K.restore();
}
