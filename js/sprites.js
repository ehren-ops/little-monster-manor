// Heroes and monsters, ported from reference/mockup.js (chibi, ghost, bat).
import { R, spr } from './render.js';
import { sprite } from './hires.js';
import { charArt, drawCharFrame } from './hd.js';
import { sunChibi, SUN_HEROES, SUN_NAMES, SUN_MON, SUN_WIDE } from './sprites-sunny.js';
export { SUN_HEROES };

export const CP = {
  vp: { s: '#f2e0e6', ss: '#d6bfcb', h: '#2a1638', hh: '#5a3a7a', o: '#b0183a', os: '#7a0f28', i: '#c8213a' },
  wi: { s: '#f6d2b4', ss: '#dcb294', h: '#e0662a', hh: '#ff9a4a', o: '#1f5f63', os: '#164447', i: '#4fb85a' },
  co: { s: '#e4dff0', ss: '#c6bfd8', h: '#14101c', hh: '#3a3450', o: '#e8e4ee', os: '#bfb8cc', i: '#c8213a' },
  fr: { s: '#8ccf7e', ss: '#6aaa5e', h: '#14121a', hh: '#2e2c38', o: '#5e4330', os: '#46301f', i: '#e0a030' },
  wa: { s: '#f2cfae', ss: '#d6ae8c', h: '#d8d8e8', hh: '#ffffff', o: '#233b8a', os: '#182a63', i: '#4a8ae0' }
};
export const HEROES = ['vp', 'wi', 'gh', 'co', 'fr', 'wa'];
export const HERO_NAMES = { vp: 'Vampire Princess', wi: 'Little Witch', gh: 'Ghost Girl', co: 'Little Count', fr: 'Frankie', wa: 'Boy Warlock', ...SUN_NAMES };

export function ghost(r, x, y, f, pose = {}) {
  y += f % 2; const g = '#eef2ff', gs = '#c9d2f2';
  r(x + 5, y, 8, 1, g); r(x + 3, y + 1, 12, 1, g); r(x + 2, y + 2, 14, 4, g); r(x + 1, y + 6, 16, 16, g); r(x + 14, y + 5, 3, 17, gs);
  for (let i = 0; i < 16; i += 4) r(x + 1 + i, y + 22, 2, 2, i > 11 ? gs : g);
  if (pose.up) { r(x - 1, y + 3, 2, 6, g); r(x + 17, y + 3, 2, 6, gs); r(x - 2, y + 9, 2, 2, g); r(x + 18, y + 9, 2, 2, gs); }
  else { r(x - 1, y + 12, 2, 3, g); r(x + 17, y + 12, 2, 3, gs); }
  r(x + 4, y + 7, 3, 4, '#1a1028'); r(x + 11, y + 7, 3, 4, '#1a1028'); r(x + 4, y + 7, 1, 1, '#fff'); r(x + 11, y + 7, 1, 1, '#fff');
  r(x + 3, y + 11, 2, 1, '#f08aa8'); r(x + 13, y + 11, 2, 1, '#f08aa8'); r(x + 8, y + 12, 2, 2, '#4a2a5a');
  r(x + 3, y - 1, 4, 3, '#d04a8a'); r(x + 7, y, 2, 2, '#a02a6a'); r(x + 9, y - 1, 4, 3, '#d04a8a');
}

export function chibi(r, x, y, t, f = 0, pose = {}) {
  if (t === 'gh') return ghost(r, x, y + 2, f, pose);
  if (SUN_HEROES.includes(t)) return sunChibi(r, x, y, t, f, pose);
  const ls = pose.ls || 0, rs = pose.rs || 0, ll = pose.ll || 0, rl = pose.rl || 0, al = pose.al || 0, ar = pose.ar || 0;
  const p = CP[t];
  if (t === 'co') { r(x - 2, y + 13, 22, 15, '#14101c'); r(x - 1, y + 14, 20, 12, '#8a0f24'); }
  if (t === 'vp') { r(x, y + 3, 2, 16, p.h); r(x + 16, y + 3, 2, 16, p.h); }
  if (t === 'wi') { r(x - 1, y + 8, 2, 10, p.h); r(x + 17, y + 8, 2, 10, p.h); r(x - 1, y + 18, 2, 1, '#8fd14f'); r(x + 17, y + 18, 2, 1, '#8fd14f'); }
  for (let i = 0; i < 4; i++) { const c = t === 'wi' ? (i % 2 ? '#1a1424' : '#7a3fa0') : '#2a2238'; r(x + 6 + ls, y + 21 + i - ll, 2, 1, c); r(x + 10 + rs, y + 21 + i - rl, 2, 1, c); }
  r(x + 5 + ls, y + 25 - ll, 4, 2, '#1a1220'); r(x + 10 + rs, y + 25 - rl, 4, 2, '#1a1220');
  r(x + 5, y + 14, 8, 7, p.o); r(x + 11, y + 14, 2, 7, p.os); if (!pose.up) { r(x + 3, y + 15 + al, 2, 5, p.o); r(x + 13, y + 15 + ar, 2, 5, p.os); r(x + 3, y + 20 + al, 2, 1, p.s); r(x + 13, y + 20 + ar, 2, 1, p.s); }
  if (t === 'vp' || t === 'wi') { r(x + 3, y + 18, 12, 3, p.o); r(x + 2, y + 21, 14, 3, p.o); r(x + 12, y + 18, 3, 6, p.os); r(x + 2, y + 23, 14, 1, t === 'vp' ? '#e8c25a' : '#8fd14f'); }
  if (t === 'vp') { r(x + 2, y + 12, 3, 4, '#3a1d52'); r(x + 13, y + 12, 3, 4, '#3a1d52'); r(x + 7, y + 15, 4, 1, '#e8c25a'); }
  if (t === 'wi') { r(x + 5, y + 14, 8, 1, '#8fd14f'); r(x + 8, y + 16, 2, 2, '#e8c25a'); }
  if (t === 'co') { r(x + 5, y + 14, 2, 7, '#14101c'); r(x + 11, y + 14, 2, 7, '#14101c'); r(x + 8, y + 14, 2, 1, '#c8213a'); r(x + 8, y + 17, 2, 2, '#e8c25a'); r(x, y + 8, 3, 6, '#14101c'); r(x + 15, y + 8, 3, 6, '#14101c'); }
  if (t === 'fr') { r(x + 6, y + 16, 2, 2, '#4a7fc4'); r(x + 10, y + 15, 1, 4, '#2e2018'); }
  if (t === 'wa') { r(x + 4, y + 14, 10, 11, p.o); r(x + 11, y + 14, 3, 11, p.os); r(x + 8, y + 14, 2, 11, '#e8c25a'); r(x + 5, y + 18, 1, 1, '#ffe14a'); r(x + 12, y + 21, 1, 1, '#ffe14a'); r(x + 17, y + 4, 1, 23, '#6e4426'); r(x + 16, y + 1, 3, 3, '#7fe0ff'); r(x + 16, y + 1, 1, 1, '#fff'); }
  if (pose.up) { r(x - 1, y + 14, 5, 2, p.o); r(x - 2, y + 5, 2, 11, p.o); r(x - 2, y + 3, 2, 2, p.s); r(x + 14, y + 14, 5, 2, p.os); r(x + 18, y + 5, 2, 11, p.os); r(x + 18, y + 3, 2, 2, p.s); }
  r(x + 4, y, 10, 1, p.s); r(x + 2, y + 1, 14, 1, p.s); r(x + 1, y + 2, 16, 10, p.s); r(x + 2, y + 12, 14, 1, p.s); r(x + 4, y + 13, 10, 1, p.ss); r(x + 15, y + 3, 2, 9, p.ss);
  r(x + 3, y - 1, 12, 1, p.h); r(x + 1, y, 16, 4, p.h); r(x + 4, y, 4, 1, p.hh); r(x + 9, y + 1, 3, 1, p.hh);
  if (t === 'co') { r(x + 1, y + 4, 2, 4, p.h); r(x + 15, y + 4, 2, 4, p.h); r(x + 8, y + 4, 2, 2, p.h); }
  else if (t === 'fr') { r(x + 1, y - 3, 16, 7, p.h); r(x + 2, y + 4, 2, 1, p.h); r(x + 7, y + 4, 2, 1, p.h); r(x + 12, y + 4, 2, 1, p.h); r(x - 1, y + 8, 2, 3, '#9aa3ad'); r(x + 17, y + 8, 2, 3, '#9aa3ad'); r(x + 11, y + 5, 4, 1, '#3e6e36'); }
  else { r(x + 1, y + 4, 3, 2, p.h); r(x + 6, y + 4, 2, 1, p.h); r(x + 10, y + 4, 3, 1, p.h); r(x + 15, y + 4, 2, 3, p.h); }
  r(x + 4, y + 6, 3, 4, '#1a1028'); r(x + 11, y + 6, 3, 4, '#1a1028'); r(x + 4, y + 8, 3, 2, p.i); r(x + 11, y + 8, 3, 2, p.i); r(x + 4, y + 6, 1, 1, '#fff'); r(x + 11, y + 6, 1, 1, '#fff');
  const bl = t === 'fr' ? '#6aaa5e' : '#f08aa8'; r(x + 2, y + 10, 2, 1, bl); r(x + 14, y + 10, 2, 1, bl); r(x + 8, y + 11, 2, 1, '#6a2236');
  if (t === 'vp' || t === 'co') r(x + 9, y + 12, 1, 1, '#fff');
  if (t === 'vp') { r(x + 6, y - 3, 6, 2, '#d8dde8'); r(x + 6, y - 4, 1, 1, '#d8dde8'); r(x + 8, y - 5, 2, 2, '#d8dde8'); r(x + 11, y - 4, 1, 1, '#d8dde8'); r(x + 8, y - 3, 2, 1, '#c8213a'); }
  if (t === 'wi' || t === 'wa') {
    const hc = t === 'wi' ? '#3a2457' : '#1f3a8a', hs = t === 'wi' ? '#2a1a3a' : '#152a63';
    r(x - 2, y + 1, 22, 2, hs); r(x + 3, y - 4, 12, 5, hc); r(x + 5, y - 8, 9, 4, hc); r(x + 8, y - 11, 6, 3, hc); r(x + 11, y - 13, 4, 2, hc); r(x + 14, y - 14, 3, 1, hc); r(x + 16, y - 13, 2, 2, hc); r(x + 12, y - 4, 3, 5, hs);
    if (t === 'wi') { r(x + 3, y - 1, 12, 1, '#8fd14f'); r(x + 8, y - 1, 2, 1, '#e8c25a'); } else { r(x + 7, y - 6, 2, 2, '#ffe14a'); r(x + 6, y - 5, 1, 1, '#ffe14a'); }
  }
}

export function bat(r, x, y, f) {
  r(x + 5, y + 2, 6, 5, '#4a2a7a'); r(x + 5, y, 1, 2, '#4a2a7a'); r(x + 10, y, 1, 2, '#4a2a7a');
  const wy = f % 2 ? y : y + 3; r(x, wy, 5, 2, '#6a3fb0'); r(x + 11, wy, 5, 2, '#6a3fb0'); r(x + 1, wy + 2, 3, 1, '#6a3fb0'); r(x + 12, wy + 2, 3, 1, '#6a3fb0');
  r(x + 6, y + 3, 1, 1, '#ffe14a'); r(x + 9, y + 3, 1, 1, '#ffe14a'); r(x + 7, y + 5, 2, 1, '#ff9ac0');
}

// Poses: idle (2 frames, slow breathing), walk (4), cheer (2, plays on a correct answer). Ghost Girl floats instead of walking.
const WALK = [{}, { ls: -1, rs: 1, rl: 1, al: 1, ar: -1 }, { bob: -1 }, { ls: 1, rs: -1, ll: 1, al: -1, ar: 1 }];
export function poseOf(kind, frame) {
  if (kind === 'walk') return WALK[frame % 4];
  if (kind === 'climb') return frame % 2 ? { up: 1, bob: -1, ll: 2 } : { up: 1, bob: 0, rl: 2 };
  if (kind === 'cheer') return frame % 2 ? { up: 1, bob: -4 } : { up: 1, bob: -1 };
  return frame % 2 ? { bob: 1 } : {};
}
// Hero with outline. cx = center x, top = y of head top. flip faces left.
const OX = 7, OY = 19, BW = 34, BH = 52; // room around the sprite for hats, capes and raised arms
// HD frames in each hero sheet: 0 stand, 1 step left foot, 2 step right foot, 3 cheer.
const HD_WALK = [1, 0, 2, 0];
export function hdHeroFrame(kind, frame, pose) {
  if (kind === 'walk') return HD_WALK[frame % 4];
  if (kind === 'climb') return 1 + (frame % 2);
  if (kind === 'cheer' || (pose && pose.up)) return 3;
  return 0;
}
// Painted hero if there is one: drawn so its box matches the pixel hero's (feet on the same line).
function drawHDHero(K, x, y, t, f) { const a = charArt('h_' + t); if (!a) return false; drawCharFrame(K, a, f, x + 9, y); return true; }
export function drawChibi(K, x, y, t, frame = 0, pose = {}, key = '', hdf) {
  if (drawHDHero(K, x, y, t, hdf != null ? hdf : hdHeroFrame('idle', frame, pose))) return;
  const oc = SUN_HEROES.includes(t) ? '#4a2a4a' : undefined, f = frame % 4;
  const c = sprite('h|' + t + '|' + f + '|' + key + '|' + JSON.stringify(pose), BW, BH, C => spr(C, rr => chibi(rr, OX, OY, t, f, pose), oc));
  K.drawImage(c, x - OX, y - OY, BW, BH);
}
export function drawHero(K, cx, top, t, kind, frame, flip) {
  const pose = poseOf(kind, frame);
  K.save();
  if (flip) { K.translate(cx * 2, 0); K.scale(-1, 1); }
  drawChibi(K, cx - 9, top + (pose.bob || 0), t, frame, pose, '', hdHeroFrame(kind, frame, pose));
  K.restore();
}
// Big friendly bat monster (2x). wave = faster flap.
export function drawBatBig(K, cx, y, f) {
  const c = sprite('bat|' + (f % 2), 22, 14, C => spr(C, rr => bat(rr, 3, 3, f % 2)), 2);
  K.drawImage(c, cx - 22, y - 6, 44, 28);
}

// More castle monsters. Each is a 16 wide sprite drawn at 2x with an outline. f = animation frame.
const MON = {
  worm(r, x, y, f) { // Bookworm with round glasses
    const g = '#6ac04a', gs = '#4a9a34', b = f % 2 ? 1 : 0;
    r(x + 2, y + 14, 12, 3, g); r(x + 1, y + 11, 4, 4, g); r(x + 11, y + 11, 4, 4, g); r(x + 11, y + 6 + b, 4, 6, g); r(x + 8, y + 3 + b, 7, 6, g); r(x + 7, y + 1 + b, 7, 3, g);
    r(x + 2, y + 16, 12, 1, gs); r(x + 12, y + 8 + b, 2, 4, gs);
    r(x + 8, y + 4 + b, 3, 3, '#fff'); r(x + 12, y + 4 + b, 3, 3, '#fff'); r(x + 9, y + 5 + b, 1, 1, '#1a1028'); r(x + 13, y + 5 + b, 1, 1, '#1a1028'); r(x + 7, y + 3 + b, 9, 1, '#c89a3a'); r(x + 11, y + 5 + b, 1, 1, '#c89a3a');
    r(x + 10, y + 8 + b, 3, 1, '#a02a4a'); r(x + 3, y + 12, 1, 1, gs); r(x + 7, y + 12, 1, 1, gs);
  },
  knight(r, x, y, f) { // Suit of Armor
    const b = f % 2;
    r(x + 5, y + 1, 6, 2, '#c8213a'); r(x + 4, y + 3, 8, 6, '#b8bed8'); r(x + 10, y + 3, 2, 6, '#989ebc'); r(x + 5, y + 5, 6, 2, '#1a1a24'); r(x + 7, y + 5, 1, 2, '#ffe14a'); r(x + 10, y + 5, 1, 1, '#ffe14a');
    r(x + 3, y + 9, 10, 7, '#a8aec8'); r(x + 10, y + 9, 3, 7, '#8a90ac'); r(x + 7, y + 10, 2, 4, '#c89a3a'); r(x + 1, y + 10 + b, 3, 5, '#8a8fa8'); r(x + 13, y + 10 - b, 3, 5, '#8a8fa8');
    r(x + 4, y + 16, 3, 4, '#8a8fa8'); r(x + 9, y + 16, 3, 4, '#6a6f88'); r(x + 15, y + 5 - b, 1, 14, '#6e4426'); r(x + 14, y + 3 - b, 3, 3, '#c0c6dc');
  },
  gargoyle(r, x, y, f) {
    const g = '#8a8fa0', gs = '#666b80', w = f % 2 ? 0 : 2;
    r(x + 5, y + 7, 7, 8, g); r(x + 10, y + 7, 2, 8, gs); r(x + 4, y + 2, 9, 6, g); r(x + 11, y + 2, 2, 6, gs); r(x + 4, y, 2, 3, gs); r(x + 11, y, 2, 3, gs);
    r(x + 5, y + 4, 2, 2, '#ffe14a'); r(x + 10, y + 4, 2, 2, '#ffe14a'); r(x + 7, y + 6, 3, 2, '#4a4a5a'); r(x + 7, y + 7, 1, 1, '#fff'); r(x + 9, y + 7, 1, 1, '#fff');
    r(x, y + 5 + w, 5, 6, '#6a6f88'); r(x + 12, y + 5 + w, 5, 6, '#6a6f88'); r(x + 1, y + 11 + w, 3, 2, '#6a6f88'); r(x + 13, y + 11 + w, 3, 2, '#6a6f88');
    r(x + 4, y + 15, 4, 3, g); r(x + 9, y + 15, 4, 3, gs); r(x + 12, y + 12, 4, 1, g); r(x + 15, y + 11, 1, 2, g);
  },
  owl(r, x, y, f) { // Cuckoo Owl
    const b = '#8a5a34', bs = '#6a4222', e = f % 4 === 3;
    r(x + 4, y + 1, 8, 2, b); r(x + 3, y + 3, 10, 12, b); r(x + 11, y + 3, 2, 12, bs); r(x + 4, y, 2, 2, bs); r(x + 10, y, 2, 2, bs);
    r(x + 4, y + 4, 4, 4, '#fff3b0'); r(x + 9, y + 4, 4, 4, '#fff3b0'); if (!e) { r(x + 5, y + 5, 2, 2, '#1a1028'); r(x + 10, y + 5, 2, 2, '#1a1028'); } else { r(x + 4, y + 6, 4, 1, '#1a1028'); r(x + 9, y + 6, 4, 1, '#1a1028'); }
    r(x + 7, y + 7, 3, 2, '#ffb347'); r(x + 5, y + 10, 7, 4, '#d8b890'); r(x + 7, y + 11, 3, 1, '#c89a3a');
    r(x + 1, y + 6 + (f % 2), 3, 7, bs); r(x + 13, y + 6 + (f % 2), 3, 7, bs); r(x + 4, y + 15, 3, 2, '#ffb347'); r(x + 9, y + 15, 3, 2, '#ffb347');
  },
  skeleton(r, x, y, f) {
    const w = '#ece8dc', ws = '#bdb8a8', b = f % 2;
    r(x + 4, y, 8, 7, w); r(x + 10, y + 1, 2, 6, ws); r(x + 5, y + 3, 2, 2, '#1a1028'); r(x + 9, y + 3, 2, 2, '#1a1028'); r(x + 7, y + 5, 2, 1, '#1a1028'); r(x + 5, y + 6, 6, 1, ws);
    r(x + 6, y + 7, 4, 1, w); r(x + 4, y + 8, 8, 1, w); r(x + 4, y + 10, 8, 1, w); r(x + 4, y + 12, 8, 1, w); r(x + 7, y + 8, 2, 6, ws);
    r(x + 2, y + 8 + b, 2, 6, w); r(x + 12, y + 8 - b, 2, 6, w); r(x + 5, y + 14, 2, 5, w); r(x + 9, y + 14, 2, 5, ws); r(x + 4, y + 19, 4, 1, w); r(x + 8, y + 19, 4, 1, ws);
  },
  dracula(r, x, y, f, shades) { // Grandpa Dracula
    const b = f % 2;
    r(x + 1, y + 9, 18, 13, '#2a1638'); r(x + 0, y + 14, 2, 8, '#2a1638'); r(x + 18, y + 14, 2, 8, '#2a1638'); r(x + 3, y + 9, 14, 13, '#5a1430'); r(x + 7, y + 9, 6, 3, '#f4f0ff'); r(x + 9, y + 13, 2, 2, '#c89a3a');
    r(x + 5, y + 1, 10, 9, '#d8d4e4'); r(x + 13, y + 2, 2, 7, '#b0acc4'); r(x + 4, y, 12, 3, '#d8d8e8'); r(x + 8, y + 2, 4, 1, '#d8d8e8'); r(x + 5, y + 1, 3, 3, '#e8e8f4');
    r(x + 9, y + 3, 2, 1, '#8a8aa0'); r(x + 9, y + 7, 2, 1, '#b0acc4'); // widow's peak and nose
    if (shades) { r(x + 5, y + 4, 4, 3, '#14101c'); r(x + 11, y + 4, 4, 3, '#14101c'); r(x + 9, y + 4, 2, 1, '#c89a3a'); r(x + 5, y + 4, 2, 1, '#7a7aa8'); r(x + 11, y + 4, 2, 1, '#7a7aa8'); } else { r(x + 6, y + 5, 3, 2, '#fff'); r(x + 11, y + 5, 3, 2, '#fff'); r(x + 7, y + 5, 1, 2, '#c8213a'); r(x + 12, y + 5, 1, 2, '#c8213a'); r(x + 6, y + 4, 3, 1, '#8a8aa0'); r(x + 11, y + 4, 3, 1, '#8a8aa0'); }
    r(x + 8, y + 8, 4, 1, '#7a1430'); r(x + 8, y + 9, 1, 1, '#fff'); r(x + 11, y + 9, 1, 1, '#fff'); r(x + 3, y + 22 + b, 5, 2, '#14101c'); r(x + 12, y + 22 + b, 5, 2, '#14101c');
  }
};
// Painted monster frames: 0 and 1 are the two animation poses, 2 (when there is one) wears the sunglasses or crown.
function drawHDMon(K, type, cx, y, f, opt) {
  const a = charArt('m_' + type); if (!a) return false;
  const fr = opt.shades && a.meta.n > 2 ? 2 : f % 2;
  drawCharFrame(K, a, fr, cx, y, opt.flip ? cx : null); return true;
}
export function drawMon(K, type, cx, y, f, opt = {}) {
  if (drawHDMon(K, type, cx, y, f, opt)) return;
  if (type === 'bat') return drawBatBig(K, cx, y, f);
  const fn = MON[type] || SUN_MON[type]; if (!fn) return;
  const wide = type === 'dracula' ? 20 : SUN_WIDE[type] || 16, bw = wide + 12, bh = 52, ox = 6, oy = 16;
  const g = f % 4, c = sprite('m|' + type + '|' + g + '|' + (opt.shades ? 1 : 0), bw, bh, C => spr(C, rr => fn(rr, ox, oy, g, opt.shades), SUN_MON[type] ? '#4a2a4a' : '#0c0712'), 2);
  K.save(); K.translate(cx - wide, y); if (opt.flip) { K.translate(wide * 2, 0); K.scale(-1, 1); }
  K.drawImage(c, -ox * 2, -oy * 2, bw * 2, bh * 2);
  K.restore();
}
export { R };
