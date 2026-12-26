// Sunny Kingdom artwork. Painters use the same names and footprints as the Manor ones in rooms.js,
// so every tap area, ladder and secret lines up with the shared room shapes in levels.js.
import { R, H, arch, glow } from './render.js';
import { hdBird, hdBee, hdSwing } from './hd-critters.js';

const disc = (K, x, y, rad, c) => { K.fillStyle = c; K.beginPath(); K.arc(x, y, rad, 0, 7); K.fill(); };
const flower = (r, x, y, c, mid) => { r(x + 1, y, 2, 1, c); r(x, y + 1, 4, 2, c); r(x + 1, y + 3, 2, 1, c); r(x + 1, y + 1, 2, 2, mid || '#ffe14a'); };
const PETALS = ['#ff7fb0', '#ffd25a', '#b992ff', '#ff9a5a', '#7fd0ff'];
const bunch = (r, x, y, n) => { for (let i = 0; i < n; i++) { const fx = x + (i % 4) * 5 + (i > 3 ? 2 : 0), fy = y + Math.floor(i / 4) * 4 + (i % 2) * 2; r(fx + 1, fy + 4, 1, 5, '#3f9a4a'); flower(r, fx, fy, PETALS[i % 5]); } };
const vase = (r, x, y, c) => { r(x + 2, y, 10, 3, c); r(x + 3, y + 3, 8, 2, c); r(x + 1, y + 5, 12, 9, c); r(x + 3, y + 14, 8, 2, c); r(x + 3, y + 7, 2, 5, 'rgba(255,255,255,0.55)'); };
const cloud = (K, x, y, s) => { K.fillStyle = '#ffffff'; [[0, 0, 7], [8, -4, 9], [18, -1, 8], [26, 1, 5]].forEach(([dx, dy, rr]) => { K.beginPath(); K.arc(x + dx * s, y + dy * s, rr * s, 0, 7); K.fill(); }); };
const BOOKS = ['#ff7fb0', '#4aa8f0', '#ffc83d', '#8a62e0', '#3fbf7a', '#ff8a4a'];
function books(r, x, y, w, h, seed) { for (let bx = x, j = 0; bx < x + w - 2; bx += 3, j++) { const hh = h - 2 - ((j + seed) % 3) * 2; r(bx, y + h - hh, 2, hh, BOOKS[(j + seed) % 6]); } }
const balloon = (K, r, x, y, c) => { r(x, y + 7, 1, 12, '#9a8a9a'); disc(K, x, y, 7, c); r(x - 4, y - 4, 2, 3, '#fff'); };

const DRAW = {
  banner(r, K, d) { const x = d.x; r(x, 5, 22, 2, '#c89a3a'); r(x + 3, 7, 16, 44, '#ff8ac0'); r(x + 15, 7, 4, 44, '#e86aa4'); r(x + 3, 51, 6, 4, '#ff8ac0'); r(x + 13, 51, 6, 4, '#e86aa4'); r(x + 3, 8, 16, 1, '#ffd25a'); disc(K, x + 11, 26, 6, '#ffd25a'); disc(K, x + 11, 26, 3, '#fff3b0'); },
  window(r, K, d) {
    const x = d.x, y = d.y == null ? 14 : d.y, h = d.h || 70, by = y + h;
    K.fillStyle = 'rgba(255,240,150,0.28)'; K.beginPath(); K.moveTo(x, by); K.lineTo(x + 32, by); K.lineTo(x + 86, by + 46); K.lineTo(x + 30, by + 46); K.fill();
    arch(r, x, y, 32, h, '#ffffff', 3); const ah = arch(r, x, y, 32, h, '#8fd4ff', 0);
    disc(K, x + 22, y + ah - 8, 5, '#ffe14a'); cloud(K, x + 6, y + ah + 8, 0.55); r(x, by - 16, 32, 16, '#8fdc7a'); disc(K, x + 8, by - 16, 6, '#8fdc7a'); [[5, 9], [15, 6], [25, 11]].forEach(([dx, dy], i) => flower(r, x + dx, by - dy, PETALS[i]));
    r(x + 15, y + 2, 2, h - 2, '#ffffff'); r(x, y + ah + 12, 32, 2, '#ffffff'); r(x - 5, by, 42, 4, '#ffffff'); r(x - 5, by + 3, 42, 1, '#d8c0a8');
  },
  sconce(r, K, d) { const x = d.x, y = d.y; r(x, y + 8, 4, 8, '#c89a3a'); r(x - 4, y + 2, 12, 7, '#ff9a5a'); r(x - 4, y + 2, 12, 2, '#ffb884'); flower(r, x - 4, y - 2, '#ff7fb0'); flower(r, x + 3, y - 3, '#b992ff'); flower(r, x, y - 5, '#ffd25a'); },
  cat(r, K, d) { // Princess Sunbeam's portrait
    const x = d.x; r(x, 19, 36, 46, '#e0a93a'); r(x + 2, 21, 32, 42, '#ffd25a'); r(x + 4, 23, 28, 38, '#bfe8ff'); r(x + 4, 48, 28, 13, '#9fe08a');
    r(x + 11, 32, 14, 16, '#ffc83d'); r(x + 13, 34, 10, 10, '#ffd9bd'); r(x + 13, 33, 10, 2, '#ffc83d'); r(x + 15, 38, 2, 2, '#3a2a5a'); r(x + 20, 38, 2, 2, '#3a2a5a'); r(x + 16, 42, 4, 1, '#c0455a'); r(x + 12, 46, 12, 15, '#ff9a5a');
    r(x + 13, 28, 10, 4, '#e0a93a'); r(x + 13, 26, 2, 3, '#e0a93a'); r(x + 17, 25, 2, 4, '#e0a93a'); r(x + 21, 26, 2, 3, '#e0a93a'); r(x + 17, 30, 2, 2, '#e0366f');
    r(x + 14, 8, 8, 5, '#ff7fb0'); r(x + 17, 11, 2, 5, '#3f9a4a'); r(x + 11, 16, 14, 3, '#ffffff');
  },
  shelf(r, K, d) { const x = d.x; r(x, 32, 34, 68, '#ffffff'); [36, 52, 68, 84].forEach((sy, si) => { r(x + 2, sy, 30, 14, '#ffe9c8'); books(r, x + 3, sy, 30, 14, si); r(x, sy + 14, 34, 2, '#e8d0b0'); }); vase(r, x + 10, 17, '#4aa8f0'); flower(r, x + 12, 12, '#ff7fb0'); flower(r, x + 19, 13, '#ffd25a'); },
  candelabra(r, K, d) { const x = d.x; r(x, 96, 26, 3, '#ffffff'); r(x + 3, 99, 3, 11, '#d8c0a8'); r(x + 20, 99, 3, 11, '#d8c0a8'); vase(r, x + 6, 80, '#ff8ac0'); bunch(r, x + 1, 58, 12); },
  armor(r, K, d) { const x = d.x; r(x + 2, 98, 16, 3, '#ffffff'); r(x + 8, 60, 4, 38, '#c89a3a'); r(x + 3, 62, 14, 18, '#ff8ac0'); r(x + 1, 80, 18, 12, '#ff8ac0'); r(x, 92, 20, 3, '#fff'); r(x + 6, 62, 8, 3, '#fff'); r(x + 9, 68, 2, 2, '#ffe14a'); r(x + 9, 74, 2, 2, '#ffe14a'); r(x + 3, 50, 14, 4, '#ffd25a'); r(x + 6, 45, 8, 6, '#ffd25a'); r(x + 3, 52, 14, 1, '#e0366f'); },
  door(r, K, d) { const x = d.x; arch(r, x, 38, 30, 62, '#ffffff', 3); arch(r, x, 38, 30, 62, '#ff9a8a', 0); [x + 7, x + 14, x + 21].forEach(px => r(px, 46, 1, 54, '#e87a70')); r(x + 18, 70, 5, 5, '#ffd25a'); flower(r, x + 13, 56, '#ffffff'); },

  lamp(r, K, d) { const x = d.x; r(x + 2, 60, 3, 50, '#ffffff'); r(x - 3, 108, 13, 2, '#d8c0a8'); r(x - 4, 50, 15, 10, '#ffd25a'); r(x - 2, 46, 11, 4, '#ffd25a'); r(x - 4, 58, 15, 2, '#e0a93a'); },
  bigshelf(r, K, d) { const x = d.x; r(x, 22, 66, 86, '#ffffff'); r(x, 20, 66, 3, '#ff8ac0'); [28, 48, 68, 88].forEach((sy, i) => { r(x + 3, sy, 60, 16, '#ffe9c8'); books(r, x + 4, sy, 58, 16, i * 2); r(x + 2, sy + 16, 62, 2, '#e8d0b0'); }); r(x + 36, 49, 4, 2, '#e8eef8'); r(x + 30, 69, 3, 10, '#ffd25a'); },
  globe(r, K, d) { const x = d.x; r(x + 20, 100, 4, 8, '#c89a3a'); r(x + 12, 106, 20, 4, '#c89a3a'); disc(K, x + 22, 82, 15, '#4aa8f0'); r(x + 16, 74, 8, 5, '#6fd06a'); r(x + 24, 84, 6, 8, '#6fd06a'); r(x + 14, 87, 5, 4, '#6fd06a'); r(x + 8, 79, 2, 8, '#c89a3a'); r(x + 34, 79, 2, 8, '#c89a3a'); r(x + 14, 72, 5, 2, '#fff'); },
  loft(r, K, d) { const x = d.x, w = d.w, y = d.y; r(x, y + 8, w, 5, '#ffffff'); r(x, y + 13, w, 1, '#d8c0a8'); r(x + 4, y + 14, 5, 110 - y - 14, '#ffffff'); r(x + w - 9, y + 14, 5, 110 - y - 14, '#ffffff'); for (let px = x + 12; px < x + w - 10; px += 20) flower(r, px, y + 15, PETALS[(px / 20 | 0) % 5]); },
  fireplace(r, K, d) { const x = d.x; r(x, 74, 64, 36, '#ff9a8a'); r(x + 4, 70, 56, 5, '#ffffff'); r(x + 8, 84, 48, 26, '#6a3a3a'); r(x + 12, 104, 40, 5, '#8a5a34'); for (let i = 0; i < 3; i++) { flower(r, x + 6 + i * 24, 66, PETALS[i]); } },
  desk(r, K, d) { const x = d.x, y = d.y; r(x, y - 14, 44, 4, '#ffffff'); r(x + 2, y - 10, 4, 10, '#d8c0a8'); r(x + 38, y - 10, 4, 10, '#d8c0a8'); r(x + 14, y - 22, 14, 8, '#fff8e8'); r(x + 17, y - 20, 8, 1, '#8a8a9a'); r(x + 17, y - 17, 6, 1, '#8a8a9a'); r(x + 27, y - 27, 2, 13, '#ff7fb0'); r(x + 26, y - 30, 4, 4, '#b992ff'); vase(r, x + 1, y - 29, '#7fd0ff'); },
  shelfdoor(r, K, d) { const x = d.x; r(x, 54, 28, 56, '#ffffff'); [58, 76, 94].forEach((sy, i) => { r(x + 2, sy, 24, 14, '#ffe9c8'); books(r, x + 3, sy, 22, 14, i); }); r(x + 22, 84, 3, 5, '#ffd25a'); },

  portraits(r, K, d) { const x = d.x, y = d.y, cols = ['#bfe8ff', '#ffd6ec', '#d8f5c8'], who = ['#8a4a22', '#ffcf3a', '#b0733e']; [0, 1, 2].forEach(i => { const px = x + i * 48; r(px, y, 38, 46, '#e0a93a'); r(px + 3, y + 3, 32, 40, cols[i]); r(px + 11, y + 10, 16, 8, who[i]); r(px + 12, y + 14, 14, 13, i === 2 ? '#b0733e' : '#ffd9bd'); r(px + 14, y + 18, 3, 3, '#2a1a30'); r(px + 21, y + 18, 3, 3, '#2a1a30'); r(px + 16, y + 24, 6, 1, '#a0364a'); r(px + 9, y + 28, 20, 15, ['#ff7fb0', '#4aa8f0', '#ffc83d'][i]); }); },
  chandelier(r, K, d) { const x = d.x, y = d.y; r(x + 34, y - 8, 2, 14, '#c89a3a'); r(x + 4, y + 6, 62, 4, '#ffd25a'); r(x + 10, y + 10, 50, 3, '#e0a93a'); r(x + 31, y + 10, 8, 14, '#ffd25a'); [x + 5, x + 21, x + 49, x + 63].forEach((cx, i) => { flower(r, cx - 1, y, PETALS[i]); r(cx, y + 4, 2, 3, '#3f9a4a'); }); [14, 26, 42, 54].forEach(dx => { r(x + dx, y + 13, 2, 4, '#bfe8ff'); }); },
  tapestry(r, K, d) { const x = d.x, y = d.y; r(x - 2, y - 2, 46, 3, '#c89a3a'); r(x, y, 42, 64, '#b992ff'); r(x + 3, y + 3, 36, 58, '#d8c4ff'); const rb = ['#ff6a8a', '#ffa84a', '#ffe14a', '#6fd06a', '#4aa8f0']; rb.forEach((c, i) => { K.strokeStyle = c; K.lineWidth = 3; K.beginPath(); K.arc(x + 21, y + 36, 17 - i * 3, Math.PI, 0); K.stroke(); }); cloud(K, x + 6, y + 37, 0.4); cloud(K, x + 26, y + 37, 0.4); r(x, y + 64, 8, 4, '#b992ff'); r(x + 17, y + 64, 8, 4, '#b992ff'); r(x + 34, y + 64, 8, 4, '#b992ff'); },
  mirror(r, K, d) { const x = d.x, y = d.y; K.fillStyle = '#ffd25a'; K.beginPath(); K.ellipse(x + 18, y + 32, 20, 33, 0, 0, 7); K.fill(); K.fillStyle = '#cfeeff'; K.beginPath(); K.ellipse(x + 18, y + 32, 16, 29, 0, 0, 7); K.fill(); K.fillStyle = 'rgba(255,255,255,0.85)'; K.fillRect(x + 8, y + 12, 3, 18); K.fillRect(x + 12, y + 8, 2, 6); flower(r, x + 16, y - 3, '#ff7fb0'); },
  lantern(r, K, d) { const x = d.x, y = d.y; r(x + 7, y - 20, 1, 20, '#c89a3a'); r(x + 2, y, 12, 3, '#ff8ac0'); r(x + 3, y + 3, 10, 12, '#fff3b0'); r(x + 3, y + 3, 1, 12, '#ff8ac0'); r(x + 12, y + 3, 1, 12, '#ff8ac0'); r(x + 2, y + 15, 12, 2, '#ff8ac0'); },

  flags(r, K, d) { const x = d.x; r(x, 26, 3, 84, '#ffffff'); r(x + 58, 26, 3, 84, '#ffffff'); for (let i = 0; i < 5; i++) { const fx = x + 4 + i * 11, fy = 32 + Math.round(Math.sin(i / 4 * Math.PI) * 10), c = PETALS[i]; r(fx, fy, 1, 1, '#9a8a9a'); r(fx, fy, 10, 3, c); r(fx + 1, fy + 3, 8, 3, c); r(fx + 2, fy + 6, 6, 3, c); r(fx + 4, fy + 9, 2, 3, c); } bunch(r, x - 4, 92, 4); bunch(r, x + 48, 92, 4); },
  cannon(r, K, d) { const x = d.x; r(x - 16, 88, 30, 12, '#c8884a'); r(x - 16, 88, 30, 3, '#e8a86a'); r(x - 13, 98, 6, 6, '#8a5a34'); r(x + 4, 98, 6, 6, '#8a5a34'); bunch(r, x - 14, 76, 8); [[0, 0], [12, 0], [24, 0], [6, -9], [18, -9], [12, -18]].forEach(([dx, dy], i) => { disc(K, x + 20 + dx, 95 + dy, 6, PETALS[i % 5]); r(x + 17 + dx, 92 + dy, 2, 2, '#fff'); }); },
  vane(r, K, d) { const x = d.x; r(x + 17, 40, 3, 70, '#ffffff'); r(x + 8, 36, 22, 14, '#ff8ac0'); r(x + 5, 40, 28, 6, '#ff8ac0'); r(x + 16, 40, 6, 6, '#3a2a4a'); r(x + 8, 34, 22, 3, '#ffd25a'); r(x + 14, 30, 10, 4, '#ffd25a'); r(x + 14, 100, 10, 10, '#d8c0a8'); },
  nest(r, K, d) { const x = d.x; r(x + 20, 30, 4, 70, '#a86a3a'); disc(K, x + 22, 30, 18, '#5fc85a'); disc(K, x + 10, 40, 11, '#6fd06a'); disc(K, x + 35, 40, 11, '#4fb84a'); [[8, 22], [26, 18], [36, 36], [6, 40], [20, 34]].forEach(([dx, dy], i) => flower(r, x + dx, dy, PETALS[i])); r(x + 2, 100, 40, 3, '#c8884a'); },
  gapsign(r, K, d) { const x = d.x; r(x + 6, 80, 2, 20, '#a86a3a'); r(x, 66, 14, 14, '#fff3b0'); r(x + 3, 70, 8, 2, '#e0366f'); r(x + 7, 68, 2, 6, '#e0366f'); },

  pendulum(r, K, d) { const x = d.x; r(x - 28, 152, 56, 8, '#ffffff'); r(x - 24, 160, 5, 94, '#ffffff'); r(x + 19, 160, 5, 94, '#ffffff'); for (let y = 168; y < 250; y += 18) { flower(r, x - 24, y, PETALS[(y / 18 | 0) % 5]); flower(r, x + 19, y + 8, PETALS[(y / 18 | 0 + 2) % 5]); } },
  clockface(r, K, d) { const cx = d.x, cy = d.y + 2; disc(K, cx, cy, 36, '#2f8a3a'); disc(K, cx, cy, 31, '#8fdc7a'); K.strokeStyle = '#2f8a3a'; K.lineWidth = 3; [[0, 0, 22], [0, 0, 11]].forEach(([, , rr], i) => { K.beginPath(); K.arc(cx, cy, rr, i * 2.2, i * 2.2 + 4.8); K.stroke(); }); K.beginPath(); K.moveTo(cx, cy - 31); K.lineTo(cx, cy - 22); K.moveTo(cx + 11, cy); K.lineTo(cx + 22, cy); K.stroke(); flower(r, cx - 2, cy - 2, '#ff7fb0'); flower(r, cx + 14, cy + 20, '#ffd25a'); },
  bellrope(r, K, d) { const x = d.x; r(x - 4, 96, 22, 14, '#ffd25a'); r(x, 100, 14, 10, '#e0a93a'); r(x + 5, 110, 4, 3, '#c89a3a'); r(x + 6, 113, 2, 50, '#3f9a4a'); for (let y = 118; y < 160; y += 9) r(x + 2 + (y % 2) * 6, y, 4, 3, '#5fc85a'); flower(r, x + 4, 160, '#ff7fb0'); flower(r, x + 2, 167, '#b992ff'); flower(r, x + 7, 170, '#ffd25a'); },
  gearbox(r, K, d) { const x = d.x; r(x, 82, 44, 28, '#c8884a'); r(x, 82, 44, 3, '#e8a86a'); for (let i = 4; i < 44; i += 9) r(x + i, 86, 1, 22, '#a86a3a'); bunch(r, x + 3, 70, 8); r(x + 18, 90, 8, 8, '#c0c6dc'); r(x + 20, 92, 4, 6, '#c8884a'); },
  gearwall(r, K, d) { disc(K, d.x, d.y, 24, '#4fb84a'); disc(K, d.x - 14, d.y + 8, 14, '#5fc85a'); disc(K, d.x + 16, d.y + 6, 13, '#3fa84a'); [[-14, -6], [6, -14], [12, 8], [-4, 10], [-20, 12]].forEach(([dx, dy], i) => flower(r, d.x + dx, d.y + dy, PETALS[i])); },
  liftdoor(r, K, d) { const x = d.x; arch(r, x - 4, 50, 32, 60, '#2f8a3a', 2); arch(r, x, 56, 24, 54, '#bfe8ff', 0); for (let i = 0; i < 6; i++) r(x + 2 + i * 4, 76, 1, 34, '#ffffff'); r(x, 86, 24, 1, '#ffffff'); flower(r, x + 10, 50, '#ff7fb0'); },

  torch(r, K, d) { const x = d.x, y = d.y; r(x, y + 8, 4, 8, '#c89a3a'); r(x - 2, y + 4, 8, 5, '#ffffff'); r(x - 1, y - 2, 6, 7, '#8fe6ff'); r(x + 1, y - 5, 2, 3, '#8fe6ff'); r(x, y - 1, 2, 3, '#fff'); },
  cell(r, K, d) { const x = d.x, y = d.y; r(x - 2, y - 2, 50, 80, '#ffffff'); r(x + 2, y + 2, 42, 74, '#ffd6ec'); for (let i = 0; i < 8; i++) r(x + 4 + i * 5, y + 2, 2, 74, '#ffd25a'); r(x + 2, y + 20, 42, 2, '#ffd25a'); r(x + 2, y + 52, 42, 2, '#ffd25a'); r(x + 36, y + 36, 6, 8, '#ff7fb0'); r(x + 14, y + 62, 14, 10, '#4aa8f0'); r(x + 17, y + 56, 8, 7, '#4aa8f0'); r(x + 18, y + 58, 2, 2, '#fff'); r(x + 25, y + 59, 4, 2, '#ffb03a'); },
  potions(r, K, d) { const x = d.x, y = d.y, cs = ['#ff7fb0', '#6fd06a', '#ffd25a', '#4aa8f0', '#b992ff']; r(x, y, 44, 68, '#ffffff'); [y + 20, y + 42, y + 64].forEach((sy, i) => { r(x + 2, sy, 40, 3, '#e8d0b0'); for (let j = 0; j < 4; j++) { const bx = x + 5 + j * 10, c = cs[(i + j) % 5]; r(bx, sy - 12, 6, 12, c); r(bx + 1, sy - 15, 4, 4, '#c89a3a'); r(bx + 1, sy - 11, 1, 6, '#fff'); } }); },
  skullcandles(r, K, d) { const x = d.x, y = d.y; r(x + 2, y + 40, 32, 14, '#c8b4f0'); r(x + 6, y + 34, 24, 6, '#b09ae0'); [[x + 2, y + 16, '#ff8ac0'], [x + 22, y + 18, '#4fd0c0'], [x + 11, y + 2, '#ffd25a']].forEach(([sx, sy, c]) => { r(sx + 4, sy, 4, 4, c); r(sx + 2, sy + 4, 8, 6, c); r(sx + 1, sy + 10, 10, 8, c); r(sx + 4, sy + 5, 2, 8, '#fff'); }); },
  dmap(r, K, d) { const x = d.x, y = d.y; r(x - 2, y - 2, 48, 3, '#c89a3a'); r(x, y, 44, 38, '#fff3d0'); r(x + 2, y + 2, 40, 34, '#ffe9b8'); for (let i = 0; i < 7; i++) r(x + 8 + i * 4, y + 10 + (i % 3) * 7, 2, 2, '#e0366f'); r(x + 30, y + 6, 8, 8, '#6fd06a'); flower(r, x + 30, y + 26, '#ff7fb0'); r(x + 6, y + 26, 8, 6, '#4aa8f0'); },
  well(r, K, d) { const x = d.x; r(x + 20, 80, 3, 30, '#a86a3a'); r(x + 44, 80, 3, 30, '#a86a3a'); r(x + 16, 76, 34, 6, '#ff7fb0'); r(x + 18, 70, 30, 6, '#ff9ac8'); r(x + 33, 82, 1, 18, '#c89a3a'); r(x + 30, 100, 8, 7, '#c8884a'); r(x + 8, 100, 50, 10, '#e8eef8'); r(x + 8, 100, 50, 2, '#ffffff'); for (let px = x + 14; px < x + 56; px += 10) r(px, 102, 1, 8, '#c8d0e0'); },

  chimney(r, K, d) { const x = d.x; r(x, 50, 48, 60, '#ffffff'); r(x - 4, 46, 56, 5, '#ffd25a'); r(x + 6, 32, 36, 14, '#ff8ac0'); r(x + 14, 22, 20, 10, '#ff8ac0'); r(x + 22, 14, 4, 8, '#ffd25a'); arch(r, x + 14, 66, 20, 30, '#8fd4ff', 0); r(x + 23, 66, 2, 30, '#fff'); r(x + 12, 96, 24, 3, '#ffd25a'); },
  weathercat(r, K, d) { const x = d.x; r(x + 15, 66, 3, 32, '#ffffff'); r(x + 4, 74, 26, 2, '#ffd25a'); disc(K, x + 18, 54, 12, '#ffd25a'); r(x + 10, 40, 5, 6, '#ffd25a'); r(x + 22, 40, 5, 6, '#ffd25a'); r(x + 12, 51, 3, 3, '#3a2a4a'); r(x + 21, 51, 3, 3, '#3a2a4a'); r(x + 17, 56, 3, 2, '#ff7fa0'); r(x + 26, 60, 9, 3, '#e0a93a'); },
  moondial(r, K, d) { const x = d.x; r(x + 14, 82, 16, 16, '#ffffff'); r(x + 10, 96, 24, 3, '#d8c0a8'); disc(K, x + 22, 72, 14, '#ffd25a'); disc(K, x + 22, 72, 9, '#fff3b0'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; r(Math.round(x + 22 + Math.sin(a) * 11) - 1, Math.round(72 - Math.cos(a) * 11) - 1, 2, 2, '#c87a1a'); } r(x + 21, 65, 2, 8, '#e0366f'); },
  telescope(r, K, d) { const x = d.x; K.save(); K.translate(x + 22, 74); K.rotate(-0.55); r(-20, -5, 40, 8, '#4aa8f0'); r(-20, -5, 40, 2, '#8fd4ff'); r(14, -7, 10, 12, '#ffd25a'); r(-26, -4, 6, 6, '#2a5aa0'); K.restore(); r(x + 20, 76, 3, 34, '#c89a3a'); r(x + 10, 108, 24, 2, '#c89a3a'); r(x + 8, 96, 3, 14, '#c89a3a'); r(x + 32, 96, 3, 14, '#c89a3a'); },
  batchoir(r, K, d) { const x = d.x; r(x, 34, 64, 4, '#ffffff'); r(x + 2, 38, 3, 72, '#ffffff'); r(x + 58, 38, 3, 72, '#ffffff'); for (let px = x + 4; px < x + 60; px += 10) flower(r, px, 32, PETALS[(px / 10 | 0) % 5]); for (let i = 0; i < 4; i++) { const bx = x + 8 + i * 14, c = PETALS[[0, 4, 2, 1][i]]; r(bx + 3, 38, 1, 6, '#c89a3a'); r(bx, 44, 8, 8, c); r(bx - 2, 47, 3, 5, c); r(bx + 7, 47, 3, 5, c); r(bx + 1, 45, 2, 2, '#2a1a30'); r(bx + 5, 45, 2, 2, '#2a1a30'); r(bx + 3, 48, 2, 2, '#ffb03a'); } },
  sunrise(r, K, d) { balloon(K, r, d.x + 4, 56, '#ff7fb0'); balloon(K, r, d.x + 16, 46, '#ffd25a'); balloon(K, r, d.x + 24, 60, '#4aa8f0'); }
};

const TH = {
  'sun-hall': { slab: '#ff9ac0', trim: '#ffffff' }, 'sun-library': { slab: '#c8884a', trim: '#ffffff' }, 'sun-stair': { slab: '#e8a0b8', trim: '#ffffff' },
  'sun-pond': { slab: '#c8884a', trim: '#e8a86a' }, 'sun-maze': { slab: '#3fa84a', trim: '#8fdc7a' }, 'sun-grotto': { slab: '#9a82d8', trim: '#e8dcff' }, 'sun-balcony': { slab: '#e8d8c8', trim: '#ffffff' }
};
function sky(K, w, h) { const g = K.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7ecbff'); g.addColorStop(1, '#e8f7ff'); K.fillStyle = g; K.fillRect(0, 0, w, h); }
function stripes(r, w, h, a, b) { r(0, 0, w, h, a); for (let x = 6; x < w; x += 24) r(x, 0, 10, h, b); }
function band(r, p, th) { const w = p.x2 - p.x1 + 6, x = p.x1 - 3; r(x, p.y - 1, w, 11, th.slab); r(x, p.y - 1, w, 2, th.trim); r(x, p.y + 9, w, 2, 'rgba(90,40,80,0.22)'); for (let xx = x + 4; xx < x + w - 4; xx += 16) r(xx + 1, p.y + 3, 2, 3, 'rgba(255,255,255,0.45)'); }
function hills(K, w, base) {
  for (let x = 30, i = 0; x < w + 90; x += 118, i++) disc(K, x, base + 44 + (i % 3) * 7, 62 + (i % 2) * 14, '#c4f0a6');
  for (let x = 96, i = 0; x < w + 90; x += 134, i++) disc(K, x, base + 58 + (i % 2) * 8, 54 + (i % 3) * 9, '#a4e28c');
  const r = R(K); for (let x = 52, i = 0; x < w; x += 97, i++) { const y = base + 8 + (i * 11) % 18; r(x, y + 6, 2, 7, '#8a5a34'); disc(K, x + 1, y + 3, 6, '#6fc85a'); disc(K, x + 3, y + 1, 3, '#8fdc7a'); }
}

// A swag of little flags, to break up wide walls.
function bunting(r, x, y, w) { for (let i = 0; i * 9 < w; i++) { const px = x + i * 9, py = y + Math.round(Math.sin(i * 9 / w * Math.PI) * 9), c = PETALS[i % 5]; r(px, py, 9, 1, '#c89a8a'); r(px + 1, py + 1, 6, 2, c); r(px + 2, py + 3, 4, 2, c); r(px + 3, py + 5, 2, 2, c); } }
function topiary(K, r, x, base, tall) { r(x - 1, base - 14, 3, 14, '#a86a3a'); r(x - 7, base - 2, 15, 6, '#e8845a'); disc(K, x, base - 20, 10, '#2f8f36'); disc(K, x - 2, base - 22, 6, '#46a844'); if (tall) { disc(K, x, base - 34, 7, '#2f8f36'); disc(K, x - 1, base - 36, 4, '#46a844'); } flower(r, x + 2, base - 22, PETALS[x % 5]); }
// Rows of clipped hedge with gaps, so the whole tower reads as a maze.
function hedgeRows(r, w, h) {
  for (let y = 116, j = 0; y < h - 6; y += 34, j++) {
    for (let x = -30 + (j * 41) % 60, i = 0; x < w; x += 92, i++) {
      const len = 46 + ((i * 29 + j * 17) % 30); r(x, y, len, 9, '#46a03c'); r(x, y, len, 3, '#72c65c'); r(x, y + 9, len, 2, 'rgba(20,80,20,0.25)');
      if ((i + j) % 2) { r(x + len - 9, y - 18, 9, 18, '#46a03c'); r(x + len - 9, y - 18, 9, 3, '#72c65c'); }
      if ((i * 3 + j) % 4 === 0) flower(r, x + 8, y + 2, '#ffffff', '#ffd25a');
    }
  }
}
// The cave under the wishing well: rock layers, hanging and standing crystals.
function cave(K, r, x0, x1, y0, h) {
  r(x0, y0, x1 - x0, h - y0, '#7a68b0'); r(x0, y0 + 34, x1 - x0, 46, '#8674bc'); r(x0, y0 + 80, x1 - x0, h - y0 - 80, '#6a58a0');
  for (let x = x0, i = 0; x < x1; x += 22, i++) { const d = 8 + (i * 13) % 18; r(x, y0, 22, 4 + (i % 3) * 3, '#5a4888'); for (let k = 0; k < d; k += 2) r(x + 8 + k / 4, y0 + 4 + k, Math.max(1, 8 - k / 2 | 0), 2, '#5a4888'); }
  const gem = (x, y, c, hi, s) => { r(x, y - 8 * s, 5, 8 * s, c); r(x + 1, y - 8 * s - 3, 3, 3, c); r(x + 1, y - 8 * s, 1, 6 * s, hi); r(x + 6, y - 5 * s, 4, 5 * s, c); r(x + 7, y - 5 * s - 2, 2, 2, c); };
  for (let x = x0 + 26, i = 0; x < x1 - 20; x += 62, i++) gem(x, h - 34, ['#ff9ac8', '#8fe6ff', '#ffe27a'][i % 3], '#ffffff', 1 + (i % 2));
  for (let x = x0 + 14, i = 0; x < x1; x += 37, i++) { r(x, y0 + 40 + (i * 23) % 60, 2, 2, '#e8dcff'); r(x + 17, y0 + 24 + (i * 31) % 80, 1, 1, '#ffffff'); }
}
function link(r, K, lk, A, B) {
  const ax = lk.a.x, ay = A.y, bx = lk.b.x, by = B.y;
  if (lk.type === 'ladder') { const top = Math.min(ay, by), bot = Math.max(ay, by); r(ax - 7, top, 3, bot - top, '#ffffff'); r(ax + 5, top, 3, bot - top, '#ffffff'); r(ax - 4, top, 1, bot - top, '#d8c0a8'); r(ax + 8, top, 1, bot - top, '#d8c0a8'); for (let y = top + 5; y < bot; y += 8) r(ax - 7, y, 15, 2, '#ff8ac0'); }
  else if (lk.type === 'stairs') { const n = 12; for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n; r(Math.round(x) - 5, Math.round(y), 10, 8, i % 2 ? '#ffffff' : '#fdf0e0'); r(Math.round(x) - 5, Math.round(y), 10, 2, '#ff9ac0'); } K.strokeStyle = '#e0a93a'; K.lineWidth = 2; K.beginPath(); K.moveTo(ax, ay - 16); K.lineTo(bx, by - 16); K.stroke(); }
  else if (lk.type === 'ride') { K.strokeStyle = '#3f9a4a'; K.lineWidth = 3; K.beginPath(); K.moveTo(ax, ay - 2); K.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + 24, bx, by - 2); K.stroke(); for (let i = 1; i < 6; i++) { const t = i / 6, u = 1 - t, x = u * u * ax + 2 * u * t * (ax + bx) / 2 + t * t * bx, y = u * u * ay + 2 * u * t * ((ay + by) / 2 + 24) + t * t * by; flower(r, Math.round(x) - 2, Math.round(y) - 4, PETALS[i % 5]); } }
}

export function buildSunny(level) {
  const w = level.w, h = level.h || H, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const K = cv.getContext('2d'), r = R(K), t = level.theme, th = TH[t], pl = id => level.platforms.find(p => p.id === id);
  if (t === 'sun-hall') {
    stripes(r, w, 101, '#fff1b8', '#ffe89a'); r(0, 84, w, 17, '#ffffff'); r(0, 84, w, 2, '#ffd25a'); for (let x = 8; x < w; x += 22) r(x, 90, 14, 8, '#fdf0e0');
    r(0, 101, w, 43, '#f4dcc0'); for (let y = 101; y < 144; y += 11) { const o = (y % 2) ? 12 : 0; for (let x = -24; x < w; x += 24) r(x + o, y, 1, 11, '#e0c2a0'); r(0, y, w, 1, '#e0c2a0'); }
    r(0, 108, w, 12, '#ff9ac0'); r(0, 108, w, 1, '#ffffff'); r(0, 119, w, 1, '#ffffff');
    for (let x = 20; x < w; x += 46) flower(r, x, 111 + (x % 92 ? 3 : 0), '#ffffff', '#ffd25a'); // the trail of petals
  } else if (t === 'sun-library') {
    stripes(r, w, 101, '#c8f0dc', '#baeacf'); r(0, 96, w, 6, '#ffffff'); r(0, 101, w, 43, '#d8a870'); for (let x = 0; x < w; x += 20) r(x, 110, 1, 34, '#b88850'); r(0, 108, w, 2, '#ffffff');
    for (let x = 6; x < w; x += 118) bunting(r, x, 8, 100);
    level.platforms.filter(q => q.id !== 'f').forEach(q => band(r, q, th));
  } else if (t === 'sun-stair') {
    stripes(r, w, h, '#ffdbe6', '#ffd0de'); for (let y = 40; y < h; y += 72) { r(0, y, w, 3, '#ffffff'); }
    for (let x = 6, i = 0; x < w; x += 118, i++) { bunting(r, x, 4, 100); bunting(r, x + 40, 148, 100); }
    for (let x = 22, i = 0; x < w; x += 58, i++) for (const y of [26, 132, 218, 268]) flower(r, x + (y % 3) * 9, y + (i % 2) * 8, '#ffffff', '#ffc4da');
    level.platforms.forEach(p => band(r, p, th));
  } else if (t === 'sun-pond') {
    sky(K, w, h); cloud(K, 40, 24, 1); cloud(K, 300, 18, 1.2); cloud(K, 540, 28, 0.9); hills(K, w, 70);
    r(0, 108, w, 36, '#5ac0ee'); for (let y = 114; y < 144; y += 8) for (let x = (y % 16); x < w; x += 34) r(x, y, 10, 1, '#c8efff');
    for (let x = 2; x < w; x += 47) { const y = 130 + (x % 3) * 4; disc(K, x + 8, y, 7, '#3fa85a'); r(x + 8, y - 1, 8, 2, '#5ac0ee'); if (x % 2) flower(r, x + 4, y - 4, '#ffffff', '#ffd25a'); r(x + 26, 112, 1, 12, '#3f9a4a'); r(x + 25, 110, 3, 5, '#a86a3a'); }
    level.platforms.forEach(p => { r(p.x1 - 3, p.y - 1, p.x2 - p.x1 + 6, 145 - p.y, '#6fd06a'); r(p.x1 - 3, p.y - 1, p.x2 - p.x1 + 6, 3, '#a8ec8a'); r(p.x1 - 3, p.y + 12, p.x2 - p.x1 + 6, 133 - p.y, '#c8884a'); for (let x = p.x1 + 8; x < p.x2 - 4; x += 26) flower(r, x, p.y + 5, PETALS[(x / 26 | 0) % 5]); });
  } else if (t === 'sun-maze') {
    sky(K, w, h); cloud(K, 80, 30, 1); cloud(K, 420, 20, 1.1); cloud(K, 250, 14, 0.8);
    for (let x = 0; x < w; x += 16) { disc(K, x + 8, 96 + (x % 32 ? 0 : 6), 12, '#6fc85a'); } r(0, 98, w, h - 98, '#5ab84a');
    hedgeRows(r, w, h);
    topiary(K, r, 214, 254, true); topiary(K, r, 486, 182, true); topiary(K, r, 196, 110, false); topiary(K, r, 600, 254, true); topiary(K, r, 410, 254, false);
    r(327, 174, 6, 8, '#2f8a3a');
    level.platforms.forEach(p => band(r, p, th));
  } else if (t === 'sun-grotto') {
    sky(K, w, 130); cloud(K, 30, 30, 1); cloud(K, 320, 22, 0.9); cloud(K, 560, 34, 1); hills(K, w, 62);
    r(0, 108, w, 36, '#6fd06a'); r(0, 108, w, 2, '#a8ec8a'); for (let x = 16; x < w - 70; x += 34) flower(r, x, 112 + (x % 3) * 2, PETALS[x % 5]);
    r(0, 126, w, h - 126, '#c8884a'); for (let x = 8; x < w; x += 29) { r(x, 134 + (x % 5) * 3, 4, 3, '#a86a3a'); }
    cave(K, r, 214, w, 138, h); r(0, 138, 214, h - 138, '#c8884a'); for (let y = 150; y < h; y += 22) for (let x = (y % 44 ? 12 : 30); x < 190; x += 46) r(x, y, 7, 4, '#a86a3a');
    r(200, 106, 30, 160, '#4a3a6a'); r(198, 106, 2, 150, '#ffffff'); r(230, 106, 2, 150, '#ffffff');
    r(634, 108, 34, 34, '#5a4888'); r(634, 108, 2, 34, '#ffffff'); r(666, 108, 2, 34, '#ffffff'); // the gap the vine grows up through
    level.platforms.filter(p => p.id !== 't').forEach(p => band(r, p, th));
  } else {
    sky(K, w, h); ['#ff8aa0', '#ffb86a', '#ffe47a', '#9fe08a', '#8fd4ff'].forEach((c, i) => { K.strokeStyle = c; K.lineWidth = 5; K.beginPath(); K.arc(w * 0.62, 150, 128 - i * 5, Math.PI, 0); K.stroke(); });
    cloud(K, 60, 30, 1.1); cloud(K, 420, 24, 1); cloud(K, 610, 46, 0.8);
    for (let x = 100; x < w; x += 200) bunting(r, x, 14, 110);
    level.platforms.forEach(p => { r(p.x1 - 3, p.y - 1, p.x2 - p.x1 + 6, 145 - p.y, '#fdf0e0'); r(p.x1 - 3, p.y - 1, p.x2 - p.x1 + 6, 3, '#ffd25a'); for (let x = p.x1 + 2; x < p.x2 - 4; x += 14) { r(x, p.y + 6, 6, 22, '#ffffff'); r(x + 6, p.y + 6, 1, 22, '#d8c0a8'); } r(p.x1 - 3, p.y + 28, p.x2 - p.x1 + 6, 4, '#ff9ac0'); });
  }
  level.links.forEach(lk => link(r, K, lk, pl(lk.a.p), pl(lk.b.p)));
  const first = ['window', 'banner', 'gearwall', 'portraits', 'tapestry'];
  level.decor.filter(d => first.includes(d.t)).forEach(d => DRAW[d.t] && DRAW[d.t](r, K, d));
  level.decor.filter(d => !first.includes(d.t)).forEach(d => DRAW[d.t] && DRAW[d.t](r, K, d));
  return cv;
}

// A few friendly critters drifting through: butterflies, little birds and bees. Kept small and slow.
export function critters(K, t, x0, x1, y0, hd) {
  const r = R(K);
  for (let i = 0, x = x0; x < x1; x += 190, i++) {
    const kind = 1 + i % 2, cx = x + 70 + Math.sin(t / 130 + i * 2) * 46, cy = y0 + 22 + (i % 2) * 14 + Math.sin(t / 34 + i) * 6, f = Math.floor(t / 10 + i) % 2;
    if (hd) { if (kind === 1) hdBird(K, cx, cy, f); else hdBee(K, cx, cy, f); continue; }
    if (kind === 1) { r(cx - 3, cy, 7, 4, '#4aa8f0'); r(cx + 3, cy - 2, 3, 3, '#4aa8f0'); r(cx + 6, cy - 1, 2, 1, '#ffb03a'); r(cx + 4, cy - 1, 1, 1, '#1a1028'); r(cx - 2, f ? cy - 3 : cy + 2, 3, 3, '#2a80c8'); }
    else { r(cx - 2, cy, 5, 4, '#ffd25a'); r(cx - 1, cy, 1, 4, '#3a2a2a'); r(cx + 1, cy, 1, 4, '#3a2a2a'); r(cx - 2, cy - (f ? 2 : 3), 2, 2, '#ffffff'); r(cx + 1, cy - (f ? 3 : 2), 2, 2, '#ffffff'); }
  }
}

// Gentle movement for the sunny rooms: flags that sway, sunbeam motes, drifting critters and the swings.
export function sunnyMotion(K, level, t, hd) {
  const r = R(K);
  level.links.forEach(lk => {
    if (lk.type !== 'ride') return;
    const A = level.platforms.find(p => p.id === lk.a.p), B = level.platforms.find(p => p.id === lk.b.p), mx = (lk.a.x + lk.b.x) / 2, my = (A.y + B.y) / 2, sw = Math.sin(t / 40 + mx) * 6;
    if (hd) { hdSwing(K, mx, my, sw); return; }
    r(mx - 9 + sw, my + 8, 18, 4, '#c8884a'); r(mx - 8 + sw * 0.6, my - 6, 1, 14, '#3f9a4a'); r(mx + 7 + sw * 0.6, my - 6, 1, 14, '#3f9a4a'); flower(r, mx - 3 + sw, my + 11, '#ff7fb0');
  });
  level.decor.forEach(d => {
    if (d.t === 'window') { const y = (d.y == null ? 14 : d.y) + (d.h || 70); for (let i = 0; i < 4; i++) { const p = ((t + i * 70) % 280) / 280; r(d.x + 20 + p * 44, y + p * 34 + Math.sin(t / 30 + i) * 3, 1, 1, 'rgba(255,255,255,' + (Math.sin(p * Math.PI) * 0.9).toFixed(2) + ')'); } }
    if (d.t === 'torch') glow(K, d.x + 2, d.y + 1, 14, 'rgba(160,240,255,' + (0.18 + Math.sin(t / 30 + d.x) * 0.06).toFixed(3) + ')');
    if (d.t === 'fireplace') for (let i = 0; i < 3; i++) flower(r, d.x + 16 + i * 14, 92 + Math.round(Math.sin(t / 40 + i)), PETALS[i + 1]);
  });
  const h = level.h || H;
  for (let y = 0; y + H <= h; y += H - 8) critters(K, t + y * 7, 0, level.w, y + (level.theme === 'sun-grotto' && y ? 20 : 0), hd);
}
