// Tap the scenery and something happens. Purely for fun: nothing here changes the game.
// Each entry: [left, top, width, height] from the decor's x (top is a room y, or from the decor's y when it has one), then effect and sound.
import { R, glow } from './render.js';
import { sfx } from './audio.js';

const TAP = {
  banner: [0, 6, 22, 46, 'flyers', 'flap'], window: [0, 16, 32, 66, 'flyers', 'flap'], sconce: [-6, -8, 16, 26, 'flare', 'flame'], cat: [2, 20, 32, 42, 'face', 'meow'],
  shelf: [0, 30, 34, 66, 'notes', 'pages'], candelabra: [0, 46, 24, 50, 'flare', 'flame'], armor: [0, 46, 20, 50, 'face', 'clank'], door: [0, 40, 30, 58, 'puff', 'knock'],
  lamp: [-4, 42, 15, 60, 'flare', 'flame'], bigshelf: [0, 24, 66, 80, 'notes', 'pages'], globe: [6, 68, 32, 36, 'ring', 'spin'], fireplace: [6, 74, 52, 34, 'flare', 'flame'], desk: [0, -30, 44, 28, 'notes', 'pages'], shelfdoor: [0, 56, 28, 52, 'notes', 'pages'],
  portraits: [0, 0, 134, 46, 'face', 'giggle'], chandelier: [0, -10, 70, 34, 'flare', 'chime'], tapestry: [0, 0, 42, 64, 'ring', 'chime'], mirror: [0, 0, 36, 64, 'sparkle', 'chime'], lantern: [0, -4, 16, 22, 'flare', 'flame'],
  flags: [0, 28, 60, 40, 'flyers', 'flap'], cannon: [-16, 76, 56, 28, 'puff', 'boom'], vane: [2, 30, 36, 30, 'ring', 'spin'], nest: [2, 12, 40, 44, 'hearts', 'hoot'], gapsign: [0, 64, 14, 30, 'ring', 'knock'],
  pendulum: [-24, 154, 48, 90, 'ring', 'tick'], clockface: [-34, -34, 68, 68, 'notes', 'bell'], bellrope: [-4, 96, 22, 78, 'notes', 'bell'], gearbox: [0, 72, 44, 36, 'ring', 'clank'], gearwall: [-30, -30, 60, 60, 'ring', 'clank'], liftdoor: [0, 56, 24, 52, 'puff', 'clank'],
  torch: [-4, -6, 12, 24, 'flare', 'flame'], cell: [0, 0, 46, 76, 'face', 'clank'], potions: [0, 0, 44, 66, 'bubbles', 'bubble'], skullcandles: [2, 4, 32, 50, 'flare', 'rattle'], dmap: [0, 0, 44, 38, 'sparkle', 'pages'], well: [10, 72, 46, 36, 'bubbles', 'echo'],
  chimney: [0, 36, 48, 70, 'puff', 'boom'], weathercat: [4, 40, 28, 40, 'hearts', 'meow'], moondial: [6, 58, 32, 40, 'sparkle', 'chime'], telescope: [2, 58, 44, 40, 'sparkle', 'chime'], batchoir: [4, 36, 58, 30, 'notes', 'squeak'], sunrise: [-4, 40, 34, 40, 'hearts', 'chime']
};
const SOUND = {
  flap: () => { sfx.noise(0, .08, .06, 900); sfx.noise(.12, .08, .06, 1100); sfx.noise(.24, .08, .05, 1300); sfx.squeak(); },
  flame: () => sfx.noise(0, .4, .05, 1400), meow: () => sfx.slide([[0, 620], [.35, 880], [1, 480]], .5, .11), pages: () => { sfx.noise(0, .1, .07, 3000); sfx.noise(.14, .14, .06, 2400); },
  clank: () => sfx.mon('knight'), knock: () => { sfx.noise(0, .07, .22, 350); sfx.noise(.18, .07, .22, 350); }, giggle: () => [0, 1, 2, 3].forEach(i => sfx.slide([[0, 600 + i * 90], [1, 820 + i * 90]], .09, .08, i * .11)),
  chime: () => sfx.sparkle(), spin: () => sfx.slide([[0, 300], [1, 900]], .5, .08), boom: () => sfx.noise(0, .35, .2, 220), hoot: () => sfx.mon('owl'), tick: () => [0, .3, .6].forEach(t => sfx.noise(t, .04, .18, 2600)),
  bell: () => sfx.chime(), bubble: () => [0, 1, 2, 3, 4].forEach(i => sfx.slide([[0, 300 + i * 80], [1, 700 + i * 80]], .1, .08, i * .09)), rattle: () => sfx.mon('skeleton'), echo: () => [0, .28, .56].forEach((t, i) => sfx.slide([[0, 520], [1, 330]], .25, .1 - i * .03, t)), squeak: () => { sfx.squeak(); setTimeout(() => sfx.squeak(), 200); }
};

// The decor the player tapped, if any. Returns an effect to animate, and plays its sound.
export function react(level, lx, ly) {
  for (let i = level.decor.length - 1; i >= 0; i--) {
    const d = level.decor[i], e = TAP[d.t]; if (!e) continue;
    const x = d.x + e[0], y = (d.y == null || d.t === 'sunrise' ? e[1] : d.y + e[1]), y0 = d.t === 'window' && d.y != null ? d.y : y, h = d.t === 'window' ? d.h || 70 : e[3];
    if (lx < x - 3 || lx > x + e[2] + 3 || ly < y0 - 3 || ly > y0 + h + 3) continue;
    try { SOUND[e[5]](); } catch (err) { /* sound is optional */ }
    return { kind: e[4], d, x: x + e[2] / 2, y: y0 + h / 2, w: e[2], h, t: 0 };
  }
  return null;
}

const COL = ['#ff7fb0', '#ffd25a', '#b992ff', '#7fd0ff', '#ff9a5a'];
export function drawReactions(K, list, sun, hd) {
  const r = R(K);
  list.forEach(f => {
    const t = ++f.t, p = t / 70, x = Math.round(f.x), y = Math.round(f.y), d = f.d;
    if (f.kind === 'flyers') for (let i = 0; i < 3; i++) { const fx = x + (i - 1) * (6 + t * 0.7), fy = y - t * (0.5 + i * 0.12) + Math.sin(t / 5 + i) * 4, up = (t >> 2) & 1, c = sun ? COL[i] : '#6a3fb0'; r(fx - 1, fy, 3, 3, sun ? '#6a3a6a' : '#3a2262'); r(fx - 6, fy - (up ? 3 : 0), 5, 3, c); r(fx + 2, fy - (up ? 3 : 0), 5, 3, c); if (!sun) { r(fx - 1, fy + 1, 1, 1, '#ffe14a'); r(fx + 1, fy + 1, 1, 1, '#ffe14a'); } }
    else if (f.kind === 'flare') { glow(K, x, y - f.h / 4, 26 + Math.sin(t / 3) * 4, 'rgba(255,170,60,' + (0.45 * (1 - p)).toFixed(2) + ')'); for (let i = 0; i < 6; i++) r(x + Math.sin(i * 2.2 + t / 9) * 9, y - f.h / 4 - ((t + i * 11) % 36) * 0.8, 1, 2, '#ffd27a'); }
    else if (f.kind === 'puff') for (let i = 0; i < 5; i++) { K.fillStyle = 'rgba(' + (sun ? '255,255,255,' : '200,190,230,') + (0.6 * (1 - p)).toFixed(2) + ')'; K.beginPath(); K.arc(x + (i - 2) * 6 + Math.sin(t / 8 + i) * 3, y - t * 0.6 - (i % 2) * 6, 3 + p * 7, 0, 7); K.fill(); }
    else if (f.kind === 'notes') for (let i = 0; i < 3; i++) { const nx = x + (i - 1) * 12 + Math.sin(t / 8 + i * 2) * 4, ny = y - ((t * 0.8 + i * 9) % 46), c = sun ? COL[i] : '#ffe9a8'; r(nx, ny, 3, 3, c); r(nx + 2, ny - 7, 1, 8, c); r(nx + 3, ny - 7, 3, 2, c); }
    else if (f.kind === 'bubbles') for (let i = 0; i < 6; i++) { K.strokeStyle = sun ? '#2a80c8' : '#8fffb0'; K.lineWidth = 1; K.beginPath(); K.arc(x + Math.sin(i * 3 + t / 10) * f.w / 3, y + 8 - ((t + i * 12) % 50), 2 + (i % 3), 0, 7); K.stroke(); }
    else if (f.kind === 'hearts') for (let i = 0; i < 3; i++) { const hx = x + (i - 1) * 10, hy = y - 6 - ((t * 0.7 + i * 8) % 36); r(hx - 2, hy, 2, 2, '#ff7fb0'); r(hx + 1, hy, 2, 2, '#ff7fb0'); r(hx - 1, hy + 2, 3, 1, '#ff7fb0'); r(hx, hy + 3, 1, 1, '#ff7fb0'); }
    else if (f.kind === 'ring') for (let i = 0; i < 2; i++) { const q = (p * 2 + i * 0.5) % 1; K.strokeStyle = 'rgba(' + (sun ? '214,40,120,' : '255,226,140,') + (0.8 * (1 - q)).toFixed(2) + ')'; K.lineWidth = 1.5; K.beginPath(); K.arc(x, y, 6 + q * Math.min(34, f.w), 0, 7); K.stroke(); }
    else if (f.kind === 'sparkle') for (let i = 0; i < 6; i++) { const q = ((t + i * 9) % 30) / 30, sx = x + Math.cos(i * 2.4) * f.w * 0.4, sy = y + Math.sin(i * 1.7) * f.h * 0.4, n = Math.round(Math.sin(q * Math.PI) * 3), c = sun ? '#c02a92' : '#fff3ff'; r(sx - n, sy, n * 2 + 1, 1, c); r(sx, sy - n, 1, n * 2 + 1, c); }
    else if (f.kind === 'face') { if (hd) { glow(K, x, y, 16 + Math.sin(t / 4) * 3, 'rgba(255,230,160,' + (0.35 * (1 - p)).toFixed(2) + ')'); for (let i = 0; i < 3; i++) { const hx = x + (i - 1) * 10, hy = y - 6 - ((t * 0.7 + i * 8) % 36); r(hx - 2, hy, 2, 2, '#ff7fb0'); r(hx + 1, hy, 2, 2, '#ff7fb0'); r(hx - 1, hy + 2, 3, 1, '#ff7fb0'); r(hx, hy + 3, 1, 1, '#ff7fb0'); } } else face(r, d, t, sun); }
  });
  return list.filter(f => f.t < 70);
}
// The cat blinks, pictures look about, the armour and the cell peek out.
function face(r, d, t, sun) {
  const blink = (t > 8 && t < 18) || (t > 30 && t < 40), x = d.x;
  if (d.t === 'cat') { if (sun) { if (blink) r(x + 20, 38, 2, 1, '#3a2a5a'), r(x + 20, 37, 2, 1, '#ffd9bd'); r(x + 28, 24 - (t >> 3), 2, 2, '#e0366f'); r(x + 31, 24 - (t >> 3), 2, 2, '#e0366f'); r(x + 29, 26 - (t >> 3), 3, 1, '#e0366f'); } else if (blink) { r(x + 14, 34, 2, 2, '#1a1a24'); r(x + 20, 34, 2, 2, '#1a1a24'); r(x + 14, 35, 2, 1, '#4a4a5a'); r(x + 20, 35, 2, 1, '#4a4a5a'); } else r(x + 17, 39, 2, 2, '#ff9ac0'); }
  else if (d.t === 'portraits') { const dx = Math.round(Math.sin(t / 8) * 2); [0, 1, 2].forEach(i => { const px = x + i * 48, ey = d.y + (sun ? 18 : 14), a = px + 14, b = px + 21, skin = sun ? (i === 2 ? '#b0733e' : '#ffd9bd') : '#d8c8b8'; r(a - 2, ey, 7, 3, skin); r(b - 2, ey, 7, 3, skin); r(a + dx, ey, 3, 3, '#2a1a30'); r(b + dx, ey, 3, 3, '#2a1a30'); }); }
  else if (d.t === 'armor') { if (sun) for (let i = 0; i < 4; i++) r(x + 4 + i * 4, 44 - (t >> 2) - (i % 2) * 4, 2, 2, COL[i]); else if (!blink) { r(x + 8, 55, 2, 2, '#ffe14a'); r(x + 12, 55, 2, 2, '#ffe14a'); } }
  else if (d.t === 'cell') { const up = Math.min(1, t / 14, (70 - t) / 14), ex = x + 16, ey = d.y + 40 - up * 10; if (sun) { r(ex + 2, ey, 3, 3, '#ff7fb0'); r(ex + 9, ey, 3, 3, '#ff7fb0'); } else if (!blink) { r(ex, ey, 3, 3, '#9ff06a'); r(ex + 9, ey, 3, 3, '#9ff06a'); } }
}
