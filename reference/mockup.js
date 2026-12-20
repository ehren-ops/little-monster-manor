// Little Monster Manor - approved art mockup (kids game only).
// Source of truth for sprites/room helpers. Canvas is 256x144 logical pixels.
// Usage: draw a scene with kids(ctx, frame) and select(ctx, frame); see build spec "Characters and art".

export const R = cx => (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(x, y, w, h); };

// 1 px outline pass: draws the sprite's silhouette offset in 4 directions, then the sprite.
export function spr(cx, fn, oc = '#0c0712') {
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) fn((x, y, w, h) => { cx.fillStyle = oc; cx.fillRect(x + dx, y + dy, w, h); });
  fn(R(cx));
}
export function glow(cx, x, y, rad, c) { cx.fillStyle = c; cx.beginPath(); cx.arc(x, y, rad, 0, 7); cx.fill(); }

// Gothic pointed arch filled with color c, p = padding (use for frames).
export function arch(r, x, y, w, h, c, p = 0) {
  const ah = Math.round(w * 0.75);
  for (let i = 0; i < ah; i++) { const t = (i + 1) / ah, hw = Math.round(w / 2 * (1 - Math.pow(1 - t, 1.8))); r(x + w / 2 - hw - p, y + i - p, 2 * hw + 2 * p, 1, c); }
  r(x - p, y + ah - p, w + 2 * p, h - ah + 2 * p, c);
  return ah;
}
export function bricks(r, W, H, b, hi, dk, top) {
  for (let y = 0; y < H; y += 8) { const o = (y / 8) % 2 ? 8 : 0; for (let x = -16; x < W; x += 16) { const xx = x + o, v = ((xx * 3 + y * 5) >> 3) % 7; r(xx, y, 15, 7, v === 0 ? hi : v === 3 ? dk : b); r(xx, y, 15, 1, top); } }
}
// Stained glass window.
export function win(r, x, y, w, h, fr, gl, pal, lead) {
  arch(r, x, y, w, h, fr, 2); const ah = arch(r, x, y, w, h, gl, 0);
  for (let cy = 0; y + ah + cy * 10 < y + h - 2; cy++) for (let cx = 0; cx < w / 8; cx++) r(x + cx * 8 + 1, y + ah + cy * 10 + 1, 6, 8, pal[(cx * 3 + cy) % pal.length]);
  r(x + w / 2, y + 2, 1, h - 2, lead); for (let yy = y + ah; yy < y + h; yy += 10) r(x, yy, w, 1, lead);
  return ah;
}

// Hero palettes: s skin, ss skin shade, h hair, hh hair highlight, o outfit, os outfit shade, i iris.
export const CP = {
  vp: { s: '#f2e0e6', ss: '#d6bfcb', h: '#2a1638', hh: '#5a3a7a', o: '#b0183a', os: '#7a0f28', i: '#c8213a' }, // Vampire Princess
  wi: { s: '#f6d2b4', ss: '#dcb294', h: '#e0662a', hh: '#ff9a4a', o: '#1f5f63', os: '#164447', i: '#4fb85a' }, // Little Witch
  co: { s: '#e4dff0', ss: '#c6bfd8', h: '#14101c', hh: '#3a3450', o: '#e8e4ee', os: '#bfb8cc', i: '#c8213a' }, // Little Count
  fr: { s: '#8ccf7e', ss: '#6aaa5e', h: '#14121a', hh: '#2e2c38', o: '#5e4330', os: '#46301f', i: '#e0a030' }, // Frankie
  wa: { s: '#f2cfae', ss: '#d6ae8c', h: '#d8d8e8', hh: '#ffffff', o: '#233b8a', os: '#182a63', i: '#4a8ae0' }  // Boy Warlock
};
export const HEROES = ['vp', 'wi', 'gh', 'co', 'fr', 'wa'];

// Ghost Girl, 18x24, bobs with frame f.
export function ghost(r, x, y, f) {
  y += f % 2; const g = '#eef2ff', gs = '#c9d2f2';
  r(x + 5, y, 8, 1, g); r(x + 3, y + 1, 12, 1, g); r(x + 2, y + 2, 14, 4, g); r(x + 1, y + 6, 16, 16, g); r(x + 14, y + 5, 3, 17, gs);
  for (let i = 0; i < 16; i += 4) r(x + 1 + i, y + 22, 2, 2, i > 11 ? gs : g);
  r(x - 1, y + 12, 2, 3, g); r(x + 17, y + 12, 2, 3, gs);
  r(x + 4, y + 7, 3, 4, '#1a1028'); r(x + 11, y + 7, 3, 4, '#1a1028'); r(x + 4, y + 7, 1, 1, '#fff'); r(x + 11, y + 7, 1, 1, '#fff');
  r(x + 3, y + 11, 2, 1, '#f08aa8'); r(x + 13, y + 11, 2, 1, '#f08aa8'); r(x + 8, y + 12, 2, 2, '#4a2a5a');
  r(x + 3, y - 1, 4, 3, '#d04a8a'); r(x + 7, y, 2, 2, '#a02a6a'); r(x + 9, y - 1, 4, 3, '#d04a8a');
}

// Chibi hero, 18x27 (hats extend up to 14 px above y). t = hero id.
export function chibi(r, x, y, t, f = 0) {
  if (t === 'gh') return ghost(r, x, y + 2, f);
  const p = CP[t];
  if (t === 'co') { r(x - 2, y + 13, 22, 15, '#14101c'); r(x - 1, y + 14, 20, 12, '#8a0f24'); }
  if (t === 'vp') { r(x, y + 3, 2, 16, p.h); r(x + 16, y + 3, 2, 16, p.h); }
  if (t === 'wi') { r(x - 1, y + 8, 2, 10, p.h); r(x + 17, y + 8, 2, 10, p.h); r(x - 1, y + 18, 2, 1, '#8fd14f'); r(x + 17, y + 18, 2, 1, '#8fd14f'); }
  for (let i = 0; i < 4; i++) { const c = t === 'wi' ? (i % 2 ? '#1a1424' : '#7a3fa0') : '#2a2238'; r(x + 6, y + 21 + i, 2, 1, c); r(x + 10, y + 21 + i, 2, 1, c); }
  r(x + 5, y + 25, 4, 2, '#1a1220'); r(x + 10, y + 25, 4, 2, '#1a1220');
  r(x + 5, y + 14, 8, 7, p.o); r(x + 11, y + 14, 2, 7, p.os); r(x + 3, y + 15, 2, 5, p.o); r(x + 13, y + 15, 2, 5, p.os); r(x + 3, y + 20, 2, 1, p.s); r(x + 13, y + 20, 2, 1, p.s);
  if (t === 'vp' || t === 'wi') { r(x + 3, y + 18, 12, 3, p.o); r(x + 2, y + 21, 14, 3, p.o); r(x + 12, y + 18, 3, 6, p.os); r(x + 2, y + 23, 14, 1, t === 'vp' ? '#e8c25a' : '#8fd14f'); }
  if (t === 'vp') { r(x + 2, y + 12, 3, 4, '#3a1d52'); r(x + 13, y + 12, 3, 4, '#3a1d52'); r(x + 7, y + 15, 4, 1, '#e8c25a'); }
  if (t === 'wi') { r(x + 5, y + 14, 8, 1, '#8fd14f'); r(x + 8, y + 16, 2, 2, '#e8c25a'); }
  if (t === 'co') { r(x + 5, y + 14, 2, 7, '#14101c'); r(x + 11, y + 14, 2, 7, '#14101c'); r(x + 8, y + 14, 2, 1, '#c8213a'); r(x + 8, y + 17, 2, 2, '#e8c25a'); r(x, y + 8, 3, 6, '#14101c'); r(x + 15, y + 8, 3, 6, '#14101c'); }
  if (t === 'fr') { r(x + 6, y + 16, 2, 2, '#4a7fc4'); r(x + 10, y + 15, 1, 4, '#2e2018'); }
  if (t === 'wa') { r(x + 4, y + 14, 10, 11, p.o); r(x + 11, y + 14, 3, 11, p.os); r(x + 8, y + 14, 2, 11, '#e8c25a'); r(x + 5, y + 18, 1, 1, '#ffe14a'); r(x + 12, y + 21, 1, 1, '#ffe14a'); r(x + 17, y + 4, 1, 23, '#6e4426'); r(x + 16, y + 1, 3, 3, '#7fe0ff'); r(x + 16, y + 1, 1, 1, '#fff'); }
  // head
  r(x + 4, y, 10, 1, p.s); r(x + 2, y + 1, 14, 1, p.s); r(x + 1, y + 2, 16, 10, p.s); r(x + 2, y + 12, 14, 1, p.s); r(x + 4, y + 13, 10, 1, p.ss); r(x + 15, y + 3, 2, 9, p.ss);
  // hair
  r(x + 3, y - 1, 12, 1, p.h); r(x + 1, y, 16, 4, p.h); r(x + 4, y, 4, 1, p.hh); r(x + 9, y + 1, 3, 1, p.hh);
  if (t === 'co') { r(x + 1, y + 4, 2, 4, p.h); r(x + 15, y + 4, 2, 4, p.h); r(x + 8, y + 4, 2, 2, p.h); }
  else if (t === 'fr') { r(x + 1, y - 3, 16, 7, p.h); r(x + 2, y + 4, 2, 1, p.h); r(x + 7, y + 4, 2, 1, p.h); r(x + 12, y + 4, 2, 1, p.h); r(x - 1, y + 8, 2, 3, '#9aa3ad'); r(x + 17, y + 8, 2, 3, '#9aa3ad'); r(x + 11, y + 5, 4, 1, '#3e6e36'); }
  else { r(x + 1, y + 4, 3, 2, p.h); r(x + 6, y + 4, 2, 1, p.h); r(x + 10, y + 4, 3, 1, p.h); r(x + 15, y + 4, 2, 3, p.h); }
  // face
  r(x + 4, y + 6, 3, 4, '#1a1028'); r(x + 11, y + 6, 3, 4, '#1a1028'); r(x + 4, y + 8, 3, 2, p.i); r(x + 11, y + 8, 3, 2, p.i); r(x + 4, y + 6, 1, 1, '#fff'); r(x + 11, y + 6, 1, 1, '#fff');
  const bl = t === 'fr' ? '#6aaa5e' : '#f08aa8'; r(x + 2, y + 10, 2, 1, bl); r(x + 14, y + 10, 2, 1, bl); r(x + 8, y + 11, 2, 1, '#6a2236');
  if (t === 'vp' || t === 'co') r(x + 9, y + 12, 1, 1, '#fff');
  // headwear
  if (t === 'vp') { r(x + 6, y - 3, 6, 2, '#d8dde8'); r(x + 6, y - 4, 1, 1, '#d8dde8'); r(x + 8, y - 5, 2, 2, '#d8dde8'); r(x + 11, y - 4, 1, 1, '#d8dde8'); r(x + 8, y - 3, 2, 1, '#c8213a'); }
  if (t === 'wi' || t === 'wa') {
    const hc = t === 'wi' ? '#3a2457' : '#1f3a8a', hs = t === 'wi' ? '#2a1a3a' : '#152a63';
    r(x - 2, y + 1, 22, 2, hs); r(x + 3, y - 4, 12, 5, hc); r(x + 5, y - 8, 9, 4, hc); r(x + 8, y - 11, 6, 3, hc); r(x + 11, y - 13, 4, 2, hc); r(x + 14, y - 14, 3, 1, hc); r(x + 16, y - 13, 2, 2, hc); r(x + 12, y - 4, 3, 5, hs);
    if (t === 'wi') { r(x + 3, y - 1, 12, 1, '#8fd14f'); r(x + 8, y - 1, 2, 1, '#e8c25a'); } else { r(x + 7, y - 6, 2, 2, '#ffe14a'); r(x + 6, y - 5, 1, 1, '#ffe14a'); }
  }
}

// Friendly bat monster, 16x8, flaps with frame f.
export function bat(r, x, y, f) {
  r(x + 5, y + 2, 6, 5, '#4a2a7a'); r(x + 5, y, 1, 2, '#4a2a7a'); r(x + 10, y, 1, 2, '#4a2a7a');
  const wy = f % 2 ? y : y + 3; r(x, wy, 5, 2, '#6a3fb0'); r(x + 11, wy, 5, 2, '#6a3fb0'); r(x + 1, wy + 2, 3, 1, '#6a3fb0'); r(x + 12, wy + 2, 3, 1, '#6a3fb0');
  r(x + 6, y + 3, 1, 1, '#ffe14a'); r(x + 9, y + 3, 1, 1, '#ffe14a'); r(x + 7, y + 5, 2, 1, '#ff9ac0');
}
export function sconce(cx, r, x, y, f) {
  glow(cx, x + 2, y, 16, 'rgba(255,170,70,0.10)'); r(x, y + 8, 4, 10, '#7a6a40'); r(x - 2, y + 8, 8, 2, '#a08a50'); r(x + 1, y + 2, 2, 6, '#efe6cc');
  r(x + 1, y - 2, 2, 4, f % 2 ? '#ffb347' : '#ffd27a'); r(x + 1, y - 3, 1, 1, '#fff3b0');
}

// Level 1 Moonlit Hall reference scene (first screen of the hall).
export function kids(K, f) {
  const r = R(K);
  r(0, 0, 256, 144, '#16122a'); bricks(r, 256, 100, '#2b2448', '#362e58', '#231d3d', '#3a3260');
  r(0, 98, 256, 3, '#3d3466'); r(0, 101, 256, 43, '#120f22');
  for (let y = 101; y < 144; y += 11) { const o = (y % 2) ? 12 : 0; for (let x = -24; x < 256; x += 24) { r(x + o, y, 23, 10, '#1d1934'); r(x + o, y, 23, 1, '#272244'); } }
  r(0, 108, 256, 12, '#5a1424'); r(0, 108, 256, 1, '#c89a3a'); r(0, 119, 256, 1, '#c89a3a');
  for (let x = 4; x < 256; x += 16) { r(x + 1, 112, 2, 4, '#8a2a3a'); r(x, 113, 4, 2, '#8a2a3a'); }
  K.fillStyle = 'rgba(190,200,255,0.07)'; K.beginPath(); K.moveTo(64, 84); K.lineTo(96, 84); K.lineTo(150, 144); K.lineTo(96, 144); K.fill();
  win(r, 64, 14, 32, 70, '#4a4268', '#1a2050', ['#3a2a6a', '#1f4a5a', '#5a2a4a', '#2a3a6a'], '#120e20');
  r(77, 21, 6, 6, '#f2ecd0'); r(76, 22, 8, 4, '#f2ecd0'); r(79, 22, 2, 2, '#d8d0b0'); r(60, 84, 40, 3, '#4a4268');
  // banner
  r(13, 5, 22, 2, '#c89a3a'); r(16, 7, 16, 44, '#5a1430'); r(28, 7, 4, 44, '#43102a'); r(16, 51, 6, 4, '#5a1430'); r(26, 51, 6, 4, '#43102a'); r(16, 8, 16, 1, '#c89a3a');
  r(20, 24, 8, 3, '#c89a3a'); r(17, 23, 3, 2, '#c89a3a'); r(28, 23, 3, 2, '#c89a3a'); r(22, 22, 1, 2, '#c89a3a'); r(25, 22, 1, 2, '#c89a3a');
  sconce(K, r, 44, 44, f); sconce(K, r, 158, 44, f + 1);
  // cat portrait hotspot (pulses)
  const pg = f % 2; if (pg) glow(K, 130, 42, 26, 'rgba(255,224,138,0.10)');
  r(113, 19, 36, 46, pg ? '#ffe08a' : '#8a6a2a'); r(114, 20, 34, 44, '#8a6a2a'); r(115, 21, 32, 42, '#c89a3a'); r(117, 23, 28, 38, '#6a4a1a'); r(118, 24, 26, 36, '#1f2e3a');
  r(124, 41, 14, 19, '#1a1a24'); r(125, 30, 12, 11, '#1a1a24'); r(125, 28, 3, 3, '#1a1a24'); r(134, 28, 3, 3, '#1a1a24');
  r(127, 34, 2, 2, '#9ff06a'); r(133, 34, 2, 2, '#9ff06a'); r(130, 38, 2, 1, '#ff9ac0'); r(123, 41, 16, 3, '#e8e4ee'); r(123, 43, 16, 1, '#bfb8cc');
  r(125, 7, 12, 11, '#f4f0ff'); r(130, 9, 2, 5, '#5a2a8a'); r(130, 15, 2, 1, '#5a2a8a'); r(129, 18, 3, 1, '#f4f0ff'); r(130, 19, 1, 1, '#f4f0ff');
  // bookshelf with glowing book hotspot
  r(176, 32, 34, 68, '#3a2418'); const bc = ['#6a1a2a', '#1f4a5a', '#5a4a1a', '#3a2a6a', '#2a4a2a'];
  [36, 52, 68, 84].forEach((sy, si) => { r(178, sy, 30, 14, '#20140c'); for (let bx = 179, j = 0; bx < 206; bx += 3, j++) { const hh = 9 + ((j + si) % 3) * 2; r(bx, sy + 14 - hh, 2, hh, (si === 1 && j === 4) ? (f % 2 ? '#7fe0ff' : '#4ab0d0') : bc[(j + si) % 5]); } r(176, sy + 14, 34, 2, '#5a3a24'); });
  if (f % 2) glow(K, 192, 48, 9, 'rgba(127,224,255,0.14)');
  r(186, 27, 7, 5, '#e8e4d8'); r(187, 29, 2, 1, '#120e20'); r(190, 29, 2, 1, '#120e20'); r(188, 31, 3, 1, '#c8c2b4');
  // locked door
  arch(r, 220, 38, 30, 62, '#3d3466', 2); arch(r, 220, 38, 30, 62, '#4a2c1a', 0); [227, 234, 241].forEach(px => r(px, 46, 1, 54, '#3a2012'));
  r(220, 58, 30, 2, '#2a2a34'); r(220, 82, 30, 2, '#2a2a34'); r(238, 66, 6, 8, '#c89a3a'); r(240, 68, 2, 3, '#120e20'); if (f % 2) r(239, 67, 1, 1, '#fff3b0');
  // cobwebs
  K.strokeStyle = 'rgba(200,200,235,0.30)'; K.lineWidth = 1; K.beginPath();
  for (let i = 0; i < 5; i++) { K.moveTo(0, 0); K.lineTo(28 - i * 5, i * 6); }
  for (let k = 1; k < 4; k++) { K.moveTo(0, k * 7); K.quadraticCurveTo(k * 5, k * 5, k * 7, 0); }
  K.moveTo(256, 0); K.lineTo(232, 18); K.moveTo(256, 0); K.lineTo(244, 22); K.moveTo(256, 10); K.quadraticCurveTo(248, 8, 246, 0); K.stroke();
  // actors
  spr(K, rr => ghost(rr, 50, 64, f)); spr(K, rr => chibi(rr, 88, 72, 'vp', f)); spr(K, rr => bat(rr, 156, 8 + (f % 2) * 2, f));
  // fog
  K.fillStyle = 'rgba(180,170,230,0.07)'; for (let i = 0; i < 6; i++) { K.beginPath(); K.ellipse(((i * 52 + f * 3) % 300) - 20, 102 + (i % 2) * 6, 30, 5, 0, 0, 7); K.fill(); }
  // HUD: key pieces
  r(4, 4, 52, 14, 'rgba(8,4,16,0.65)'); r(4, 4, 52, 1, '#c89a3a'); r(4, 17, 52, 1, '#c89a3a'); r(7, 9, 4, 4, '#c89a3a'); r(11, 10, 5, 2, '#c89a3a'); r(14, 12, 1, 2, '#c89a3a');
  for (let i = 0; i < 4; i++) { const sx = 19 + i * 9, c = i < 2 ? '#ffd25a' : '#3a3054'; r(sx + 1, 7, 4, 1, c); r(sx, 8, 6, 4, c); r(sx + 1, 12, 4, 1, c); }
}

// Hero select strip, 256x64.
export function select(C, f, picked = 0) {
  const r = R(C); r(0, 0, 256, 64, '#16122a'); bricks(r, 256, 56, '#241e3e', '#2e2750', '#1c1834', '#302a54'); r(0, 56, 256, 8, '#120f22');
  HEROES.forEach((t, i) => {
    const x = 14 + i * 41;
    if (i === picked) { C.fillStyle = 'rgba(255,220,150,0.13)'; C.beginPath(); C.moveTo(x + 4, 0); C.lineTo(x + 14, 0); C.lineTo(x + 24, 56); C.lineTo(x - 6, 56); C.fill(); }
    r(x - 4, 52, 26, 6, '#3d3466'); r(x - 4, 52, 26, 1, '#6a5f99'); spr(C, rr => chibi(rr, x, 24, t, f));
  });
}
