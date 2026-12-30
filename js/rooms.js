// Room builder: draws a level's static background once to an offscreen canvas, then dynamic glows per frame.
import { R, W, H, arch, bricks, win, glow, sconceStatic, flame, cobweb, fog } from './render.js';
import { hdBat, hdSpider, hdDrip, hdSplash, hdSpark, hdTwinkle, hdExitDoor, hdArrow, hdVine, hdGear } from './hd-critters.js';
import { buildSunny, sunnyMotion } from './rooms-sunny.js';
import { hiRoom } from './hires.js';
import { roomImg, hdOn } from './hd.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}

const DRAW = {
  banner(r, K, d) {
    const x = d.x;
    r(x, 5, 22, 2, '#c89a3a'); r(x + 3, 7, 16, 44, '#5a1430'); r(x + 15, 7, 4, 44, '#43102a'); r(x + 3, 51, 6, 4, '#5a1430'); r(x + 13, 51, 6, 4, '#43102a'); r(x + 3, 8, 16, 1, '#c89a3a');
    r(x + 7, 24, 8, 3, '#c89a3a'); r(x + 4, 23, 3, 2, '#c89a3a'); r(x + 15, 23, 3, 2, '#c89a3a'); r(x + 9, 22, 1, 2, '#c89a3a'); r(x + 12, 22, 1, 2, '#c89a3a');
  },
  window(r, K, d) {
    const x = d.x, y = d.y == null ? 14 : d.y, h = d.h || 70, by = y + h;
    K.fillStyle = 'rgba(190,200,255,0.07)'; K.beginPath(); K.moveTo(x, by); K.lineTo(x + 32, by); K.lineTo(x + 86, by + 60); K.lineTo(x + 32, by + 60); K.fill();
    win(r, x, y, 32, h, '#4a4268', '#1a2050', ['#3a2a6a', '#1f4a5a', '#5a2a4a', '#2a3a6a'], '#120e20');
    r(x + 13, y + 7, 6, 6, '#f2ecd0'); r(x + 12, y + 8, 8, 4, '#f2ecd0'); r(x + 15, y + 8, 2, 2, '#d8d0b0'); r(x - 4, by, 40, 3, '#4a4268');
  },
  sconce(r, K, d) { sconceStatic(r, d.x, d.y); },
  cat(r, K, d) {
    const x = d.x;
    r(x, 19, 36, 46, '#8a6a2a'); r(x + 1, 20, 34, 44, '#8a6a2a'); r(x + 2, 21, 32, 42, '#c89a3a'); r(x + 4, 23, 28, 38, '#6a4a1a'); r(x + 5, 24, 26, 36, '#1f2e3a');
    r(x + 11, 41, 14, 19, '#1a1a24'); r(x + 12, 30, 12, 11, '#1a1a24'); r(x + 12, 28, 3, 3, '#1a1a24'); r(x + 21, 28, 3, 3, '#1a1a24');
    r(x + 14, 34, 2, 2, '#9ff06a'); r(x + 20, 34, 2, 2, '#9ff06a'); r(x + 17, 38, 2, 1, '#ff9ac0'); r(x + 10, 41, 16, 3, '#e8e4ee'); r(x + 10, 43, 16, 1, '#bfb8cc');
    r(x + 12, 7, 12, 11, '#f4f0ff'); r(x + 17, 9, 2, 5, '#5a2a8a'); r(x + 17, 15, 2, 1, '#5a2a8a'); r(x + 16, 18, 3, 1, '#f4f0ff'); r(x + 17, 19, 1, 1, '#f4f0ff');
  },
  shelf(r, K, d) {
    const x = d.x;
    r(x, 32, 34, 68, '#3a2418'); const bc = ['#6a1a2a', '#1f4a5a', '#5a4a1a', '#3a2a6a', '#2a4a2a'];
    [36, 52, 68, 84].forEach((sy, si) => { r(x + 2, sy, 30, 14, '#20140c'); for (let bx = x + 3, j = 0; bx < x + 30; bx += 3, j++) { const hh = 9 + ((j + si) % 3) * 2; r(bx, sy + 14 - hh, 2, hh, (si === 1 && j === 4) ? '#4ab0d0' : bc[(j + si) % 5]); } r(x, sy + 14, 34, 2, '#5a3a24'); });
    r(x + 10, 27, 7, 5, '#e8e4d8'); r(x + 11, 29, 2, 1, '#120e20'); r(x + 14, 29, 2, 1, '#120e20'); r(x + 12, 31, 3, 1, '#c8c2b4');
  },
  candelabra(r, K, d) {
    const x = d.x;
    r(x + 10, 62, 4, 34, '#a08a50'); r(x + 4, 96, 16, 3, '#7a6a40'); r(x + 2, 99, 20, 2, '#5a4a28'); r(x + 8, 76, 8, 2, '#c89a3a');
    r(x + 2, 60, 20, 2, '#c89a3a'); r(x + 2, 56, 2, 5, '#c89a3a'); r(x + 20, 56, 2, 5, '#c89a3a'); r(x + 11, 54, 2, 7, '#c89a3a');
    [x + 2, x + 11, x + 20].forEach(cx => { r(cx, 48, 2, 8, '#efe6cc'); });
  },
  armor(r, K, d) {
    const x = d.x;
    r(x + 2, 98, 16, 3, '#4a4a5a'); r(x + 5, 80, 10, 18, '#8a8fa8'); r(x + 12, 80, 3, 18, '#6a6f88'); r(x + 3, 62, 14, 18, '#a8aec8'); r(x + 13, 62, 4, 18, '#8a90ac');
    r(x + 1, 64, 3, 12, '#8a8fa8'); r(x + 16, 64, 3, 12, '#6a6f88'); r(x + 6, 52, 8, 10, '#b8bed8'); r(x + 12, 52, 2, 10, '#989ebc'); r(x + 7, 55, 6, 2, '#1a1a24'); r(x + 9, 49, 2, 4, '#c8213a'); r(x + 8, 47, 4, 3, '#c8213a');
    r(x + 8, 66, 4, 4, '#c89a3a'); r(x + 18, 56, 1, 40, '#6e4426'); r(x + 17, 52, 3, 5, '#c0c6dc');
  },
  door(r, K, d) {
    const x = d.x;
    arch(r, x, 38, 30, 62, '#3d3466', 2); arch(r, x, 38, 30, 62, '#4a2c1a', 0); [x + 7, x + 14, x + 21].forEach(px => r(px, 46, 1, 54, '#3a2012'));
    r(x, 58, 30, 2, '#2a2a34'); r(x, 82, 30, 2, '#2a2a34'); r(x + 18, 66, 6, 8, '#c89a3a'); r(x + 20, 68, 2, 3, '#120e20');
  }
};


/* ---------- more decor for levels 2 to 7 ---------- */
const bk = (r, x, y, w, h, c, hi) => { r(x, y, w, h, c); if (hi) r(x, y, w, 1, hi); };
const BOOKC = ['#6a1a2a', '#1f4a5a', '#5a4a1a', '#3a2a6a', '#2a4a2a', '#8a4a1a'];
function books(r, x, y, w, h, seed) { for (let bx = x, j = 0; bx < x + w - 2; bx += 3, j++) { const hh = h - 2 - ((j + seed) % 3) * 2; r(bx, y + h - hh, 2, hh, BOOKC[(j + seed) % 6]); } }
Object.assign(DRAW, {
  lamp(r, K, d) { const x = d.x; r(x + 2, 52, 3, 58, '#7a6a40'); r(x - 3, 108, 13, 2, '#5a4a28'); r(x - 4, 44, 15, 8, '#e8d8a0'); r(x - 4, 44, 15, 1, '#fff3c0'); },
  bigshelf(r, K, d) {
    const x = d.x; bk(r, x, 22, 66, 86, '#3a2418', '#5a3a24');
    [28, 48, 68, 88].forEach((sy, i) => { r(x + 3, sy, 60, 16, '#20140c'); books(r, x + 4, sy, 58, 16, i * 2); r(x + 2, sy + 16, 62, 2, '#5a3a24'); });
    r(x + 36, 49, 4, 2, '#4ab0d0'); r(x + 30, 69, 3, 10, '#c89a3a');
  },
  globe(r, K, d) { const x = d.x; r(x + 20, 100, 4, 8, '#5a3a24'); r(x + 12, 106, 20, 4, '#5a3a24'); K.fillStyle = '#2a6a8a'; K.beginPath(); K.arc(x + 22, 82, 15, 0, 7); K.fill(); r(x + 16, 74, 8, 5, '#4a9a4a'); r(x + 24, 84, 6, 8, '#4a9a4a'); r(x + 8, 79, 2, 8, '#c89a3a'); r(x + 34, 79, 2, 8, '#c89a3a'); r(x + 14, 72, 5, 2, '#fff'); },
  loft(r, K, d) { const x = d.x, w = d.w, y = d.y; r(x, y + 8, w, 6, '#3a2418'); r(x, y + 8, w, 1, '#5a3a24'); r(x + 4, y + 14, 5, 110 - y - 14, '#3a2418'); r(x + w - 9, y + 14, 5, 110 - y - 14, '#3a2418'); for (let px = x + 20; px < x + w - 12; px += 24) r(px, y + 14, 2, 6, '#5a3a24'); },
  fireplace(r, K, d) { const x = d.x; bk(r, x, 74, 64, 36, '#4a4458', '#6a6478'); r(x + 8, 84, 48, 26, '#120a0a'); r(x + 4, 70, 56, 4, '#6a6478'); r(x + 12, 104, 40, 4, '#3a2a2a'); r(x + 18, 100, 28, 4, '#5a3a24'); },
  desk(r, K, d) { const x = d.x, y = d.y; r(x, y - 14, 44, 4, '#6a4424'); r(x + 2, y - 10, 4, 10, '#4a2e18'); r(x + 38, y - 10, 4, 10, '#4a2e18'); r(x + 14, y - 22, 14, 8, '#e8e4d8'); r(x + 18, y - 21, 6, 1, '#8a8a9a'); r(x + 26, y - 26, 3, 12, '#1a1a24'); r(x + 25, y - 29, 2, 6, '#e8e4ee'); r(x + 4, y - 20, 8, 6, '#2a2a4a'); r(x + 5, y - 19, 6, 1, '#7fe0ff'); },
  shelfdoor(r, K, d) { const x = d.x; bk(r, x, 54, 28, 56, '#3a2418', '#5a3a24'); [58, 76, 94].forEach((sy, i) => { r(x + 2, sy, 24, 14, '#20140c'); books(r, x + 3, sy, 22, 14, i); }); r(x + 22, 84, 3, 5, '#c89a3a'); },
  portraits(r, K, d) {
    const x = d.x, y = d.y, cols = ['#5a1430', '#1f4a5a', '#3a2a6a'];
    [0, 1, 2].forEach(i => { const px = x + i * 48; r(px, y, 38, 46, '#8a6a2a'); r(px + 3, y + 3, 32, 40, cols[i]); r(px + 12, y + 10, 14, 14, '#d8c8b8'); r(px + 14, y + 14, 3, 3, '#1a1028'); r(px + 21, y + 14, 3, 3, '#1a1028'); r(px + 15, y + 20, 8, 2, '#8a2a3a'); r(px + 8, y + 26, 22, 16, '#14101c'); r(px + 15, y + 6, 8, 5, i === 1 ? '#c89a3a' : '#2a1638'); });
  },
  chandelier(r, K, d) {
    const x = d.x, y = d.y; r(x + 34, y - 8, 2, 14, '#7a6a40'); r(x + 4, y + 6, 62, 4, '#c89a3a'); r(x + 10, y + 10, 50, 3, '#a08a50'); r(x + 31, y + 10, 8, 14, '#c89a3a');
    [x + 5, x + 21, x + 49, x + 63].forEach(cx => { r(cx, y - 2, 2, 8, '#efe6cc'); });
  },
  tapestry(r, K, d) { const x = d.x, y = d.y; r(x - 2, y - 2, 46, 3, '#c89a3a'); r(x, y, 42, 64, '#1f4a5a'); r(x + 3, y + 3, 36, 58, '#2a6a7a'); r(x + 16, y + 16, 10, 22, '#ffd25a'); r(x + 12, y + 24, 18, 6, '#ffd25a'); r(x + 14, y + 40, 14, 3, '#c89a3a'); r(x, y + 64, 8, 4, '#1f4a5a'); r(x + 17, y + 64, 8, 4, '#1f4a5a'); r(x + 34, y + 64, 8, 4, '#1f4a5a'); },
  mirror(r, K, d) { const x = d.x, y = d.y; K.fillStyle = '#c89a3a'; K.beginPath(); K.ellipse(x + 18, y + 32, 20, 33, 0, 0, 7); K.fill(); K.fillStyle = '#8fb8d0'; K.beginPath(); K.ellipse(x + 18, y + 32, 16, 29, 0, 0, 7); K.fill(); K.fillStyle = 'rgba(255,255,255,0.35)'; K.fillRect(x + 8, y + 12, 3, 18); K.fillRect(x + 12, y + 8, 2, 6); },
  lantern(r, K, d) { const x = d.x, y = d.y; r(x + 7, y - 20, 1, 20, '#7a6a40'); r(x + 2, y, 12, 3, '#c89a3a'); r(x + 3, y + 3, 10, 12, '#ffe9a8'); r(x + 3, y + 3, 1, 12, '#c89a3a'); r(x + 12, y + 3, 1, 12, '#c89a3a'); r(x + 2, y + 15, 12, 2, '#c89a3a'); },
  flags(r, K, d) { const x = d.x, cols = ['#e0364f', '#ffd25a', '#3a7ad0', '#3fb86a', '#a05ae0']; r(x, 26, 3, 84, '#6e4426'); r(x + 58, 26, 3, 84, '#6e4426'); for (let i = 0; i < 5; i++) { const fx = x + 4 + i * 11, fy = 32 + Math.round(Math.sin(i / 4 * Math.PI) * 10); r(fx, fy, 1, 1, '#c8b8a0'); r(fx, fy, 10, 3, cols[i]); r(fx + 1, fy + 3, 8, 3, cols[i]); r(fx + 2, fy + 6, 6, 3, cols[i]); r(fx + 4, fy + 9, 2, 3, cols[i]); } },
  cannon(r, K, d) { const x = d.x; r(x - 14, 90, 30, 10, '#4a4a5a'); r(x - 16, 84, 22, 8, '#6a6f88'); r(x - 12, 98, 10, 6, '#3a2a1a'); r(x + 4, 98, 10, 6, '#3a2a1a'); [[0, 0], [12, 0], [24, 0], [6, -9], [18, -9], [12, -18]].forEach(([dx, dy]) => { K.fillStyle = '#2a2a34'; K.beginPath(); K.arc(x + 20 + dx, 95 + dy, 6, 0, 7); K.fill(); r(x + 17 + dx, 92 + dy, 2, 2, '#6a6f88'); }); },
  vane(r, K, d) { const x = d.x; r(x + 17, 34, 3, 76, '#4a4a5a'); r(x + 10, 54, 17, 2, '#4a4a5a'); r(x + 17, 44, 3, 2, '#c89a3a'); r(x + 4, 36, 30, 3, '#c89a3a'); r(x + 30, 32, 6, 11, '#c89a3a'); r(x + 2, 33, 6, 9, '#c89a3a'); r(x + 14, 100, 10, 10, '#5a5a6a'); },
  nest(r, K, d) { const x = d.x; r(x + 20, 24, 4, 76, '#6e4426'); r(x + 8, 18, 28, 4, '#6e4426'); r(x + 10, 22, 24, 4, '#8a5a34'); r(x + 12, 26, 20, 3, '#6e4426'); r(x + 16, 12, 10, 8, '#2a2236'); r(x + 25, 14, 3, 2, '#ffb347'); r(x + 20, 14, 1, 1, '#fff'); r(x + 14, 20, 3, 2, '#2a2236'); r(x + 2, 100, 40, 3, '#5a5a6a'); },
  gapsign(r, K, d) { const x = d.x; r(x + 6, 80, 2, 20, '#6e4426'); r(x, 66, 14, 14, '#e8c25a'); r(x + 6, 70, 2, 6, '#5a1430'); r(x + 6, 78, 2, 1, '#5a1430'); },
  pendulum(r, K, d) { const x = d.x; bk(r, x - 28, 152, 56, 102, '#4a3a1a', '#7a5a1a'); r(x - 22, 158, 44, 90, '#1a1408'); r(x - 4, 150, 8, 6, '#c89a3a'); },
  clockface(r, K, d) { const cx = d.x, cy = d.y + 2; K.fillStyle = '#7a5a1a'; K.beginPath(); K.arc(cx, cy, 36, 0, 7); K.fill(); K.fillStyle = '#f6efd8'; K.beginPath(); K.arc(cx, cy, 31, 0, 7); K.fill(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; r(Math.round(cx + Math.sin(a) * 26) - 1, Math.round(cy - Math.cos(a) * 26) - 1, 3, 3, '#2a1a3a'); } r(cx - 3, cy - 3, 6, 6, '#c89a3a'); },
  bellrope(r, K, d) { const x = d.x; r(x - 4, 96, 22, 14, '#c89a3a'); r(x, 100, 14, 10, '#a07a1a'); r(x + 5, 110, 4, 3, '#5a3a14'); r(x + 6, 113, 2, 50, '#c8a878'); r(x + 3, 160, 8, 12, '#a02a3a'); r(x + 2, 170, 10, 4, '#7a1a2a'); },
  gearbox(r, K, d) { const x = d.x; bk(r, x, 76, 44, 34, '#6a4a1a', '#a07a2a'); r(x + 2, 80, 40, 3, '#8a6a22'); r(x + 18, 88, 8, 8, '#e8c25a'); r(x + 20, 90, 4, 4, '#6a4a1a'); r(x + 14, 90, 2, 4, '#e8c25a'); r(x + 28, 90, 2, 4, '#e8c25a'); r(x + 20, 84, 4, 2, '#e8c25a'); r(x + 20, 98, 4, 2, '#e8c25a'); },
  gearwall(r, K, d) { gear(K, d.x, d.y, 26, 0, '#3a2a14', '#5a4020'); },
  liftdoor(r, K, d) { const x = d.x; bk(r, x - 4, 56, 32, 54, '#6a4a1a', '#a07a2a'); r(x, 60, 24, 50, '#2a1a08'); for (let i = 0; i < 6; i++) r(x + 2 + i * 4, 60, 1, 50, '#c89a3a'); r(x + 10, 52, 4, 4, '#e8c25a'); },
  torch(r, K, d) { const x = d.x, y = d.y; r(x, y + 6, 4, 12, '#6e4426'); r(x - 2, y + 6, 8, 3, '#7a6a40'); r(x + 1, y + 2, 2, 4, '#c8a050'); },
  cell(r, K, d) { const x = d.x, y = d.y; bk(r, x - 2, y - 2, 50, 80, '#24303a', '#3a4a58'); r(x + 2, y + 2, 42, 74, '#0c1218'); for (let i = 0; i < 8; i++) r(x + 4 + i * 5, y + 2, 2, 74, '#7a8090'); r(x + 2, y + 20, 42, 2, '#7a8090'); r(x + 2, y + 52, 42, 2, '#7a8090'); r(x + 36, y + 36, 6, 8, '#c89a3a'); r(x + 38, y + 38, 2, 3, '#120e20'); r(x + 14, y + 60, 8, 14, '#d8d4c4'); r(x + 15, y + 56, 6, 5, '#ece8dc'); },
  potions(r, K, d) { const x = d.x, y = d.y, cs = ['#a05ae0', '#3fb86a', '#e0364f', '#3a9ad0', '#ffd25a']; bk(r, x, y, 44, 68, '#2a1c14', '#4a3624'); [y + 20, y + 42, y + 64].forEach((sy, i) => { r(x + 2, sy, 40, 3, '#5a3a24'); for (let j = 0; j < 4; j++) { const bx = x + 5 + j * 10, c = cs[(i + j) % 5]; r(bx, sy - 12, 6, 12, c); r(bx + 1, sy - 15, 4, 4, '#d8d4c4'); r(bx + 1, sy - 11, 1, 6, '#fff'); } }); },
  skullcandles(r, K, d) { const x = d.x, y = d.y; r(x + 2, y + 40, 32, 14, '#3a4a58'); r(x + 6, y + 34, 24, 6, '#24303a'); [[x + 4, y + 22], [x + 20, y + 22], [x + 12, y + 8]].forEach(([sx, sy]) => { r(sx, sy, 12, 10, '#ece8dc'); r(sx + 2, sy + 3, 3, 3, '#1a1028'); r(sx + 7, sy + 3, 3, 3, '#1a1028'); r(sx + 4, sy + 8, 4, 2, '#bdb8a8'); r(sx + 3, sy - 6, 3, 6, '#efe6cc'); }); },
  dmap(r, K, d) { const x = d.x, y = d.y; r(x - 2, y - 2, 48, 3, '#6e4426'); r(x, y, 44, 38, '#d8c8a0'); r(x + 2, y + 2, 40, 34, '#c8b488'); r(x + 8, y + 10, 14, 2, '#8a2a3a'); r(x + 20, y + 12, 2, 12, '#8a2a3a'); r(x + 20, y + 24, 14, 2, '#8a2a3a'); r(x + 30, y + 8, 6, 6, '#2a6a3a'); r(x + 32, y + 26, 5, 5, '#c8213a'); r(x + 33, y + 27, 3, 3, '#fff'); },
  well(r, K, d) { const x = d.x; r(x + 20, 80, 3, 30, '#6e4426'); r(x + 44, 80, 3, 30, '#6e4426'); r(x + 16, 76, 34, 6, '#5a1430'); r(x + 18, 70, 30, 6, '#7a2040'); r(x + 33, 82, 1, 18, '#c8a878'); r(x + 30, 100, 8, 7, '#6a4424'); bk(r, x + 8, 100, 50, 10, '#4a5868', '#7a8898'); },
  chimney(r, K, d) { const x = d.x; bk(r, x, 46, 48, 64, '#5a3a46', '#7a5a66'); for (let y = 52; y < 110; y += 8) r(x, y, 48, 1, '#3a2230'); r(x - 4, 42, 56, 6, '#3a2230'); r(x + 8, 36, 32, 6, '#4a3040'); },
  weathercat(r, K, d) { const x = d.x; r(x + 15, 56, 3, 42, '#4a4a5a'); r(x + 4, 74, 26, 2, '#4a4a5a'); K.fillStyle = '#14101c'; K.fillRect(x + 8, 46, 20, 18); K.fillRect(x + 8, 40, 5, 6); K.fillRect(x + 22, 40, 5, 6); r(x + 12, 50, 3, 3, '#9ff06a'); r(x + 21, 50, 3, 3, '#9ff06a'); r(x + 26, 58, 8, 3, '#14101c'); },
  moondial(r, K, d) { const x = d.x; r(x + 14, 82, 16, 16, '#6a6a80'); r(x + 10, 96, 24, 3, '#4a4a60'); K.fillStyle = '#e8e4ee'; K.beginPath(); K.arc(x + 22, 72, 14, 0, 7); K.fill(); K.fillStyle = '#c8c4d8'; K.beginPath(); K.arc(x + 22, 72, 14, 4.2, 5.8); K.lineTo(x + 22, 72); K.fill(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; r(Math.round(x + 22 + Math.sin(a) * 10), Math.round(72 - Math.cos(a) * 10), 2, 2, '#4a4a60'); } },
  telescope(r, K, d) { const x = d.x; K.save(); K.translate(x + 22, 74); K.rotate(-0.55); r(-20, -5, 40, 8, '#c89a3a'); r(-20, -5, 40, 2, '#e8c25a'); r(14, -7, 10, 12, '#6a4a1a'); r(-26, -4, 6, 6, '#1a2a4a'); K.restore(); r(x + 20, 76, 3, 34, '#4a3a2a'); r(x + 10, 108, 24, 2, '#4a3a2a'); r(x + 8, 96, 3, 14, '#4a3a2a'); r(x + 32, 96, 3, 14, '#4a3a2a'); },
  batchoir(r, K, d) { const x = d.x; r(x, 34, 64, 4, '#6e4426'); r(x + 2, 38, 3, 72, '#6e4426'); r(x + 58, 38, 3, 72, '#6e4426'); for (let i = 0; i < 4; i++) { const bx = x + 8 + i * 14; r(bx + 3, 38, 1, 4, '#2a2236'); r(bx, 42, 8, 8, '#4a2a7a'); r(bx - 2, 46, 3, 5, '#6a3fb0'); r(bx + 7, 46, 3, 5, '#6a3fb0'); r(bx + 1, 43, 1, 1, '#ffe14a'); r(bx + 6, 43, 1, 1, '#ffe14a'); r(bx + 3, 46, 2, 2, '#ff9ac0'); } },
  sunrise() {}
});
function gear(K, x, y, rad, ang, c1, c2) {
  K.save(); K.translate(x, y); K.rotate(ang); K.fillStyle = c1;
  for (let i = 0; i < 8; i++) { K.rotate(Math.PI / 4); K.fillRect(-4, -rad - 5, 8, 10); }
  K.beginPath(); K.arc(0, 0, rad, 0, 7); K.fill(); K.fillStyle = c2; K.beginPath(); K.arc(0, 0, rad * 0.55, 0, 7); K.fill(); K.fillStyle = c1; K.beginPath(); K.arc(0, 0, rad * 0.22, 0, 7); K.fill(); K.restore();
}
export { gear };

/* ---------- themes: wall, floor and links ---------- */
const TH = {
  hall: { wall: ['#2b2448', '#362e58', '#231d3d', '#3a3260'], slab: '#5a1424', trim: '#c89a3a' },
  library: { wall: ['#33201c', '#40291f', '#2a1a16', '#4a3024'], slab: '#6a4424', trim: '#c89a3a' },
  stair: { wall: ['#2b2448', '#362e58', '#231d3d', '#3a3260'], slab: '#4a4268', trim: '#8a82b0' },
  ramparts: { wall: ['#3a3560', '#46406e', '#2e2a4e', '#52497e'], slab: '#52497e', trim: '#7a72a8' },
  clock: { wall: ['#2e2418', '#3a2e1c', '#241a10', '#46361e'], slab: '#8a6a22', trim: '#e8c25a' },
  dungeon: { wall: ['#1a2630', '#222f3a', '#141e26', '#2a3a48'], slab: '#3a4a58', trim: '#7a8898' },
  roof: { wall: ['#3a2a4a', '#46345a', '#2e2040', '#52406a'], slab: '#46345a', trim: '#7a5a8a' }
};
function sky(K, w, h, a, b, stars) {
  const g = K.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); K.fillStyle = g; K.fillRect(0, 0, w, h);
  const r = R(K); for (let i = 0; i < stars; i++) { const sx = (i * 97 + 13) % w, sy = (i * 53 + 7) % (h * 0.8 | 0); r(sx, sy, 1, 1, i % 5 === 0 ? '#fff3b0' : '#b8b0e0'); }
}
function moon(r, x, y, K) {
  const cx = x + 9, cy = y + 9, disc = (dx, dy, rad, c) => { K.fillStyle = c; K.beginPath(); K.arc(cx + dx, cy + dy, rad, 0, 7); K.fill(); };
  glow(K, cx, cy, 30, 'rgba(200,200,255,0.20)'); disc(0, 0, 11, '#f6f0d6'); disc(-4, -2, 3, '#ddd5b4'); disc(3, 4, 2.5, '#ddd5b4'); disc(4, -5, 1.5, '#ddd5b4'); disc(-2, 6, 1.2, '#ddd5b4');
}
// Far towers with a few lamps lit, so the night sky has somewhere to be.
function skyline(r, w, base) {
  for (let x = 14, i = 0; x < w; x += 74, i++) {
    const h = 30 + (i * 17) % 26, bw = 18 + (i % 3) * 5, top = base - h;
    r(x, top, bw, h, '#171434'); for (let k = 0; k < bw / 2; k++) r(x + k, top - k, bw - k * 2, 1, '#171434');
    if (i % 2 === 0) r(x + bw / 2 - 1, top + 8, 2, 4, '#ffd27a'); if (i % 3 === 1) r(x + 4, top + 18, 2, 3, '#ffb860');
  }
}
// Pools of candle light and cool window light, painted once into the room.
const LIGHTS = { sconce: d => [d.x + 2, d.y, 34, '255,160,70', 0.34], lamp: d => [d.x + 3, 52, 44, '255,190,90', 0.34], torch: d => [d.x + 1, d.y, 44, '255,150,60', 0.36], candelabra: d => [d.x + 12, 50, 40, '255,170,80', 0.34], chandelier: d => [d.x + 35, d.y, 60, '255,190,100', 0.30], fireplace: d => [d.x + 32, 96, 54, '255,130,50', 0.34], lantern: d => [d.x + 8, d.y + 9, 40, '255,210,120', 0.34], window: d => [d.x + 16, (d.y == null ? 14 : d.y) + 36, 40, '120,150,255', 0.22] };
function lightRoom(K, level) {
  K.save(); K.globalCompositeOperation = 'lighter';
  level.decor.forEach(d => { if (!LIGHTS[d.t]) return; const [x, y, rad, rgb, a] = LIGHTS[d.t](d); glow(K, x, y, rad, 'rgba(' + rgb + ',' + (a * 0.55).toFixed(2) + ')'); });
  K.restore();
}
function floorBand(r, p, th, solidTo) {
  const w = p.x2 - p.x1 + 6, x = p.x1 - 3;
  if (solidTo) { r(x, p.y - 1, w, solidTo - p.y + 1, th.slab); r(x, p.y - 1, w, 2, th.trim); for (let yy = p.y + 4; yy < solidTo; yy += 8) { r(x, yy, w, 1, 'rgba(0,0,0,0.25)'); for (let xx = x + ((yy >> 3) % 2 ? 6 : 0); xx < x + w; xx += 12) r(xx, yy, 1, 8, 'rgba(0,0,0,0.2)'); } }
  else { r(x, p.y - 1, w, 12, th.slab); r(x, p.y - 1, w, 2, th.trim); r(x, p.y + 10, w, 2, 'rgba(0,0,0,0.45)'); for (let xx = x + 4; xx < x + w; xx += 16) { r(xx + 1, p.y + 3, 2, 4, 'rgba(255,255,255,0.12)'); } }
}
function crenels(r, p, th, to) { for (let xx = p.x1 - 3; xx < p.x2 + 3; xx += 14) { r(xx, p.y - 7, 8, 7, th.slab); r(xx, p.y - 7, 8, 1, th.trim); } }
function drawLink(r, K, L, lk, pl, th) {
  const A = pl(lk.a.p), B = pl(lk.b.p), ax = lk.a.x, ay = A.y, bx = lk.b.x, by = B.y;
  if (lk.type === 'ladder') { const top = Math.min(ay, by), bot = Math.max(ay, by); r(ax - 7, top, 3, bot - top, '#6e4426'); r(ax + 5, top, 3, bot - top, '#6e4426'); for (let y = top + 5; y < bot; y += 8) r(ax - 7, y, 15, 2, '#8a5a34'); }
  else if (lk.type === 'stairs') {
    const n = 12; for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n; r(Math.round(x) - 5, Math.round(y), 10, 8, i % 2 ? '#4a4268' : '#5a5280'); r(Math.round(x) - 5, Math.round(y), 10, 1, '#8a82b0'); }
    r(Math.min(ax, bx), Math.min(ay, by) - 18, 1, 1, th.trim);
    K.strokeStyle = '#c89a3a'; K.lineWidth = 2; K.beginPath(); K.moveTo(ax, ay - 16); K.lineTo(bx, by - 16); K.stroke();
  }
  else if (lk.type === 'ride') { const mx = (ax + bx) / 2, my = (ay + by) / 2; r(Math.min(ax, bx), Math.round(my) - 1, Math.abs(bx - ax), 3, '#3a2a14'); }
  else if (lk.type === 'hop') { r(Math.min(ax, bx) + 2, Math.max(ay, by) + 8, Math.abs(bx - ax) - 4, 2, 'rgba(255,255,255,0.0)'); }
}
// The finished room: the painted HD picture when there is one (and it has loaded), otherwise the pixel room
// drawn at double size. Either way, copy from it with coordinates times roomScale(room, level).
const rooms = {};
export function buildRoom(level) {
  const hd = roomImg(level);
  if (hd) return hd;
  const key = (level.sunny ? 's' : 'd') + level.id;
  if (!rooms[key]) { Object.keys(rooms).forEach(k => delete rooms[k]); rooms[key] = hiRoom(paintRoom(level), level.sunny); } // keep one, big rooms use memory
  return rooms[key];
}
export const roomScale = (room, level) => room.width / level.w;
function paintRoom(level) {
  if (level.sunny) return buildSunny(level);
  const w = level.w, h = level.h || H, cv = makeCanvas(w, h), K = cv.getContext('2d'), r = R(K), th = TH[level.theme || 'hall'], pl = id => level.platforms.find(p => p.id === id);
  const t = level.theme || 'hall';
  if (t === 'hall') {
    r(0, 0, w, h, '#16122a'); bricks(r, w, 100, ...th.wall);
    r(0, 98, w, 3, '#3d3466'); r(0, 101, w, 43, '#120f22');
    for (let y = 101; y < 144; y += 11) { const o = (y % 2) ? 12 : 0; for (let x = -24; x < w; x += 24) { r(x + o, y, 23, 10, '#1d1934'); r(x + o, y, 23, 1, '#272244'); } }
    r(0, 108, w, 12, '#5a1424'); r(0, 108, w, 1, '#c89a3a'); r(0, 119, w, 1, '#c89a3a');
    for (let x = 4; x < w; x += 16) { r(x + 1, 112, 2, 4, '#8a2a3a'); r(x, 113, 4, 2, '#8a2a3a'); }
  } else if (t === 'ramparts') {
    sky(K, w, h, '#0e0c24', '#2a2450', 70); moon(r, 140, 18, K); skyline(r, w, 96);
    r(0, 80, w, 30, '#1c1838'); for (let x = 0; x < w; x += 40) { r(x, 62 + (x % 80 ? 8 : 0), 24, 48, '#201c40'); }
    level.platforms.forEach(p => { r(p.x1 - 3, p.y - 1, p.x2 - p.x1 + 6, 145 - p.y, th.wall[0]); });
    level.platforms.forEach(p => { for (let yy = p.y + 4; yy < h; yy += 8) { for (let xx = p.x1 - 3 + ((yy >> 3) % 2 ? 8 : 0); xx < p.x2 + 3; xx += 16) { r(xx, yy, 15, 7, ((xx * 3 + yy * 5) >> 3) % 7 === 0 ? th.wall[1] : th.wall[0]); } } crenels(r, { x1: p.x1, x2: p.x2, y: p.y }, th); r(p.x1 - 3, p.y - 1, p.x2 - p.x1 + 6, 3, th.trim); });
  } else if (t === 'roof') {
    sky(K, w, h, '#14103a', '#7a4a6a', 80); const g = K.createRadialGradient(w - 40, 112, 4, w - 40, 112, 150); g.addColorStop(0, 'rgba(255,170,90,0.55)'); g.addColorStop(1, 'rgba(255,170,90,0)'); K.fillStyle = g; K.fillRect(0, 0, w, h);
    K.fillStyle = '#ffb860'; K.beginPath(); K.arc(w - 40, 118, 26, Math.PI, 0); K.fill(); K.fillStyle = '#ffe2a0'; K.beginPath(); K.arc(w - 40, 118, 16, Math.PI, 0); K.fill();
    moon(r, 90, 16, K); skyline(r, w, 100);
    for (let x = 0; x < w; x += 36) r(x, 82 + (x % 72 ? 6 : 0), 26, 40, '#241a3c');
    level.platforms.forEach(p => { r(p.x1 - 3, p.y - 1, p.x2 - p.x1 + 6, 145 - p.y, th.wall[0]); for (let yy = p.y + 3; yy < h; yy += 7) for (let xx = p.x1 - 3 + ((yy / 7 | 0) % 2 ? 6 : 0); xx < p.x2 + 3; xx += 12) { r(xx, yy, 11, 6, ((xx + yy) >> 3) % 4 === 0 ? th.wall[1] : th.wall[2]); r(xx, yy + 5, 11, 1, th.wall[3]); } r(p.x1 - 3, p.y - 1, p.x2 - p.x1 + 6, 3, th.trim); });
  } else if (t === 'dungeon') {
    sky(K, w, 124, '#0e0c24', '#2a2450', 50); moon(r, 60, 14, K); skyline(r, 230, 100); for (let x = 0; x < w; x += 44) r(x, 70 + (x % 88 ? 8 : 0), 26, 50, '#16122e');
    r(0, 124, w, h - 124, '#141e26'); K.save(); K.translate(0, 124); bricks(r, w, h - 124, ...th.wall); K.restore();
    r(0, 108, w, 20, '#2a3a48'); r(0, 108, w, 2, '#7a8898'); for (let x = 0; x < w; x += 14) r(x, 112, 1, 14, '#1a2630');
    r(200, 106, 30, 160, '#06090e'); r(198, 106, 2, 150, '#4a5868'); r(230, 106, 2, 150, '#4a5868'); for (let y = 140; y < 254; y += 14) { r(200, y, 30, 1, '#10161e'); }
  } else {
    r(0, 0, w, h, '#16122a'); bricks(r, w, h, ...th.wall);
    if (t === 'stair' || t === 'clock') { for (let y = 40; y < h; y += 40) r(0, y, w, 1, 'rgba(0,0,0,0.12)'); }
    if (t === 'library') { r(0, 0, w, h, '#2a1a16'); bricks(r, w, 100, ...th.wall); r(0, 96, w, 6, '#3a2418'); }
  }
  // floors
  if (t === 'ramparts' || t === 'roof') { /* drawn with the sky */ }
  else if (t === 'hall') { /* floor is part of the hall painting */ }
  else if (t === 'library') { const p = pl('f'); r(0, 101, w, 43, '#120f22'); r(0, 108, w, 36, '#4a2e18'); for (let x = 0; x < w; x += 20) r(x, 110, 1, 34, '#2a1a0e'); r(0, 108, w, 2, th.trim); level.platforms.filter(q => q.id !== 'f').forEach(q => floorBand(r, q, th)); }
  else level.platforms.forEach(p => floorBand(r, p, th));
  level.links.forEach(lk => drawLink(r, K, level, lk, pl, th));
  const order = ['window', 'banner', 'gearwall', 'portraits', 'tapestry'];
  level.decor.filter(d => order.includes(d.t)).forEach(d => DRAW[d.t] && DRAW[d.t](r, K, d));
  level.decor.filter(d => !order.includes(d.t)).forEach(d => DRAW[d.t] && DRAW[d.t](r, K, d));
  if (t === 'hall') { cobweb(K, false, 0); cobweb(K, true, w - 256); }
  if (t === 'stair' || t === 'dungeon' || t === 'library' || t === 'clock') { cobweb(K, false, 0); cobweb(K, true, w - 256); }
  lightRoom(K, level);
  return cv;
}

function nightLife(K, r, level, t, hd) {
  const w = level.w, th = level.theme || 'hall';
  if (th === 'ramparts' || th === 'roof') {
    for (let i = 0; i < 3; i++) { const x = (t * (0.08 + i * 0.03) + i * 260) % (w + 80) - 40; K.fillStyle = 'rgba(150,140,200,0.14)'; [[0, 0, 16, 5], [14, -3, 12, 5], [-12, 2, 10, 4]].forEach(([dx, dy, rx, ry]) => { K.beginPath(); K.ellipse(x + dx, 26 + i * 13 + dy, rx, ry, 0, 0, 7); K.fill(); }); }
    const p = (t % 900) / 420; if (p < 1) { const x = p * (w + 40) - 20, y = 34 + Math.sin(p * 14) * 8, up = (t >> 3) & 1; if (hd) hdBat(K, x, y, up); else { r(x, y, 3, 2, '#0c0a1c'); r(x - 4, y - (up ? 2 : 0), 4, 2, '#0c0a1c'); r(x + 3, y - (up ? 2 : 0), 4, 2, '#0c0a1c'); } }
  } else {
    for (let i = 0, x = 214; x < w - 20; x += 330, i++) {
      const len = 16 + Math.sin(t / 120 + i * 2) * 9; if (hd) { hdSpider(K, x, len, i % 2); continue; } r(x, 0, 1, len, 'rgba(220,220,245,0.35)'); r(x - 2, len, 5, 4, '#0c0712'); r(x - 1, len + 1, 1, 1, '#ff6a8a'); r(x + 1, len + 1, 1, 1, '#ff6a8a');
      [-1, 1].forEach(s => { r(x + s * 3, len + (i % 2), 2, 1, '#0c0712'); r(x + s * 4, len + 2, 1, 2, '#0c0712'); });
    }
    if (th === 'dungeon') [262, 420, 580].forEach((x, i) => { const p = ((t + i * 47) % 130) / 60; if (p < 1) { if (hd) hdDrip(K, x, 140 + p * p * 112); else r(x, 140 + p * p * 112, 1, 3, '#8fd8ff'); } else if (p < 1.3) { if (hd) hdSplash(K, x); else r(x - 3, 253, 7, 1, 'rgba(143,216,255,0.6)'); } });
  }
}

// HD: the painting already shows the candles and fires, so they only breathe with a soft glow,
// and the moving parts (pendulum, clock hands, gears, chimney smoke) still move on top of it.
function hdLights(K, level, t) {
  const b = (i, a, s) => (a + Math.sin(t / (s || 11) + i * 2.1) * a * 0.35).toFixed(3);
  if (level.sunny) return;
  level.decor.forEach((d, i) => {
    switch (d.t) {
      case 'sconce': glow(K, d.x + 2, d.y - 1, 12, 'rgba(255,175,80,' + b(i, 0.14) + ')'); break;
      case 'lamp': glow(K, d.x + 3, 48, 18, 'rgba(255,200,110,' + b(i, 0.12) + ')'); break;
      case 'torch': glow(K, d.x + 1, d.y, 16, 'rgba(255,160,70,' + b(i, 0.15, 7) + ')'); break;
      case 'lantern': glow(K, d.x + 8, d.y + 9, 14, 'rgba(255,220,130,' + b(i, 0.12, 20) + ')'); break;
      case 'candelabra': glow(K, d.x + 12, 46, 16, 'rgba(255,175,80,' + b(i, 0.14) + ')'); break;
      case 'chandelier': glow(K, d.x + 35, d.y - 4, 30, 'rgba(255,190,100,' + b(i, 0.12) + ')'); break;
      case 'skullcandles': glow(K, d.x + 14, d.y + 12, 16, 'rgba(255,170,80,' + b(i, 0.14) + ')'); break;
      case 'fireplace': glow(K, d.x + 32, 96, 30, 'rgba(255,130,50,' + b(i, 0.18, 6) + ')'); glow(K, d.x + 32, 100, 14, 'rgba(255,200,90,' + b(i + 1, 0.22, 5) + ')'); break;
      case 'pendulum': { const a = Math.sin(t / 36) * 0.5; K.save(); K.translate(d.x, 158); K.rotate(a); K.fillStyle = '#c89a3a'; K.fillRect(-1, 0, 2, 70); K.fillStyle = '#e8c25a'; K.beginPath(); K.arc(0, 74, 9, 0, 7); K.fill(); K.fillStyle = '#a07a1a'; K.beginPath(); K.arc(0, 74, 4, 0, 7); K.fill(); K.restore(); break; }
      case 'clockface': { const cx = d.x, cy = d.y + 2, ma = t / 240, ha = t / 2880; K.lineCap = 'round'; K.strokeStyle = '#3a1020'; K.lineWidth = 3; K.beginPath(); K.moveTo(cx, cy); K.lineTo(cx + Math.sin(ha + 1.5) * 14, cy - Math.cos(ha + 1.5) * 14); K.stroke(); K.strokeStyle = '#14303a'; K.lineWidth = 2; K.beginPath(); K.moveTo(cx, cy); K.lineTo(cx + Math.sin(ma) * 21, cy - Math.cos(ma) * 21); K.stroke(); K.fillStyle = '#c89a3a'; K.beginPath(); K.arc(cx, cy, 2.2, 0, 7); K.fill(); break; }
      case 'chimney': { for (let j = 0; j < 4; j++) { const p = ((t / 2 + j * 40) % 160) / 160; K.fillStyle = 'rgba(200,190,230,' + (0.28 * (1 - p)).toFixed(3) + ')'; K.beginPath(); K.arc(d.x + 24 + Math.sin(p * 6 + j) * 6, 34 - p * 34, 4 + p * 7, 0, 7); K.fill(); } break; }
    }
  });
}
// Dynamic layer drawn in world space (camera translate already applied).
// st = { t (frames), doneHs:{}, doorOpen, unlocked }
const flicker = (K, r, x, y, f, glowR) => { glow(K, x + 1, y, glowR || 12, 'rgba(255,170,70,0.10)'); r(x, y - 1, 2, 3, f % 2 ? '#ffb347' : '#ffd27a'); r(x, y - 2, 1, 1, '#fff3b0'); };
export function drawDynamic(K, level, st) {
  const r = R(K), f = Math.floor(st.t / 18), t = st.t, sun = level.sunny, hd = st.hd;
  if (hd) { hdLights(K, level, t); }
  if (sun) sunnyMotion(K, level, t, hd);
  (sun || hd ? [] : level.decor).forEach(d => {
    switch (d.t) {
      case 'sconce': flame(K, r, d.x, d.y, f + (d.x >> 3)); break;
      case 'lamp': flicker(K, r, d.x + 3, 50, f, 22); break;
      case 'torch': flicker(K, r, d.x + 1, d.y + 1, f + (d.x >> 3), 24); break;
      case 'lantern': glow(K, d.x + 8, d.y + 9, 14, 'rgba(255,220,130,' + (0.12 + Math.sin(t / 20) * 0.03).toFixed(3) + ')'); break;
      case 'candelabra': [d.x + 2, d.x + 11, d.x + 20].forEach((cx, i) => { glow(K, cx + 1, 44, 10, 'rgba(255,170,70,0.09)'); r(cx, 45, 2, 3, (f + i) % 2 ? '#ffb347' : '#ffd27a'); r(cx, 44, 1, 1, '#fff3b0'); }); break;
      case 'chandelier': [d.x + 5, d.x + 21, d.x + 49, d.x + 63].forEach((cx, i) => { flicker(K, r, cx, d.y - 4, f + i, 12); }); break;
      case 'skullcandles': [[4, 16], [20, 16], [12, 2]].forEach(([dx, dy], i) => flicker(K, r, d.x + dx + 4, d.y + dy + 1, f + i, 12)); break;
      case 'fireplace': { glow(K, d.x + 32, 98, 34, 'rgba(255,140,50,0.12)'); for (let i = 0; i < 5; i++) { const hh = 8 + ((f * 3 + i * 5) % 7); r(d.x + 14 + i * 7, 104 - hh, 5, hh, (f + i) % 2 ? '#ff8a2a' : '#ffb347'); r(d.x + 15 + i * 7, 104 - hh + 3, 3, hh - 3, '#ffe27a'); } break; }
      case 'pendulum': { const a = Math.sin(t / 36 * 1) * 0.5, px = d.x, py = 158; K.save(); K.translate(px, py); K.rotate(a); r(-1, 0, 2, 70, '#c89a3a'); K.fillStyle = '#e8c25a'; K.beginPath(); K.arc(0, 74, 9, 0, 7); K.fill(); K.fillStyle = '#a07a1a'; K.beginPath(); K.arc(0, 74, 4, 0, 7); K.fill(); K.restore(); break; }
      case 'clockface': { const cx = d.x, cy = d.y + 2, ma = t / 240, ha = t / 2880; K.strokeStyle = '#5a1430'; K.lineWidth = 3; K.beginPath(); K.moveTo(cx, cy); K.lineTo(cx + Math.sin(ha + 1.5) * 15, cy - Math.cos(ha + 1.5) * 15); K.stroke(); K.strokeStyle = '#1f4a5a'; K.lineWidth = 2; K.beginPath(); K.moveTo(cx, cy); K.lineTo(cx + Math.sin(ma) * 23, cy - Math.cos(ma) * 23); K.stroke(); r(cx - 2, cy - 2, 4, 4, '#c89a3a'); break; }
      case 'gearwall': { K.save(); K.globalAlpha = 1; gear(K, d.x, d.y, 26, t / 200 * (d.x % 2 ? 1 : -1), '#3a2a14', '#5a4020'); K.restore(); break; }
      case 'vane': { const flip = Math.sin(t / 90) > 0; r(d.x + 4 + (flip ? 0 : 2), 36, 1, 1, 'rgba(0,0,0,0)'); break; }
      case 'chimney': { for (let i = 0; i < 4; i++) { const p = ((t / 2 + i * 40) % 160) / 160; K.fillStyle = 'rgba(200,190,230,' + (0.28 * (1 - p)).toFixed(3) + ')'; K.beginPath(); K.arc(d.x + 24 + Math.sin(p * 6 + i) * 6, 34 - p * 34, 4 + p * 7, 0, 7); K.fill(); } break; }
      case 'sunrise': break;
    }
  });
  // hotspot pulse: soft gold glow every 0.9 s (54 frames)
  const pulse = (Math.sin(t / 54 * Math.PI * 2) + 1) / 2;
  if (!sun) nightLife(K, r, level, t, hd);
  level.hotspots.forEach(h => {
    if (st.doneHs[h.id]) return;
    const [gx, gy, gr] = h.glow;
    glow(K, gx, gy, gr + pulse * 5, (sun ? 'rgba(255,90,160,' : 'rgba(255,224,138,') + (sun ? 0.04 + pulse * 0.08 : 0.10 + pulse * 0.16).toFixed(3) + ')');
    K.strokeStyle = (sun ? 'rgba(214,40,120,' : 'rgba(255,226,140,') + (0.35 + pulse * 0.55).toFixed(3) + ')'; K.lineWidth = sun ? 2 : 1;
    const f = hd && h.frame, [hx, hy, hw, hh] = f || h.hit, pad = f ? -3 : 4.5, x0 = hx + pad, y0 = hy + pad, x1 = hx + hw - pad, y1 = hy + hh - pad, c = 6; // HD: just outside the painted object
    K.beginPath(); [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(([px, py, dx, dy]) => { K.moveTo(px, py + dy * c); K.lineTo(px, py); K.lineTo(px + dx * c, py); }); K.stroke();
    const sp = Math.floor(t / 9) % 4; const ox = [0, 1, 0, -1][sp], oy = [-1, 0, 1, 0][sp];
    const spark = (x, y) => { if (hd) { hdSpark(K, x, y, sun); return; } if (!sun) { r(x, y, 1, 1, '#fff3b0'); return; } r(x - 2, y, 5, 1, '#ffffff'); r(x, y - 2, 1, 5, '#ffffff'); r(x, y, 1, 1, '#f0a400'); };
    spark(gx + gr * 0.6 | 0, gy - gr * 0.6 + oy | 0); spark(gx - gr * 0.7 + ox | 0, gy + gr * 0.4 | 0);
  });
  // ladders: a gentle pulse on the rungs so children see they can climb
  level.links.forEach(lk => {
    if (lk.type === 'vine') {
      const A = level.platforms.find(p => p.id === lk.a.p), B = level.platforms.find(p => p.id === lk.b.p);
      const grow = st.unlocked ? 1 : Math.min(1, (st.vine || 0)), top = A.y - (A.y - B.y) * grow;
      if ((st.unlocked || grow > 0) && hd) hdVine(K, lk.a.x, top, A.y); else if (st.unlocked || grow > 0) { r(lk.a.x - 1, top, 3, A.y - top, '#3fb86a'); r(lk.a.x + 1, top, 1, A.y - top, '#2a8a4a'); for (let y = A.y - 6; y > top; y -= 10) { r(lk.a.x - 5, y, 5, 3, '#4fd07a'); r(lk.a.x + 3, y - 4, 5, 3, '#4fd07a'); } }
    }
    if (lk.type === 'ride') {
      const A = level.platforms.find(p => p.id === lk.a.p), B = level.platforms.find(p => p.id === lk.b.p), mx = (lk.a.x + lk.b.x) / 2, my = (A.y + B.y) / 2;
      if (!sun && hd) { hdGear(K, mx, my, 14, t / 40); hdGear(K, lk.a.x + 6, A.y - 2, 6, -t / 25); hdGear(K, lk.b.x - 6, B.y - 2, 6, t / 25); }
      else if (!sun) { gear(K, mx, my, 14, t / 40, '#a07a1a', '#6a4a1a'); gear(K, lk.a.x + 6, A.y - 2, 6, -t / 25, '#a07a1a', '#6a4a1a'); gear(K, lk.b.x - 6, B.y - 2, 6, t / 25, '#a07a1a', '#6a4a1a'); }
    }
    if (lk.type === 'ladder') { const A = level.platforms.find(p => p.id === lk.a.p), B = level.platforms.find(p => p.id === lk.b.p); glow(K, lk.a.x, (A.y + B.y) / 2, 14 + pulse * 3, 'rgba(255,224,138,' + (0.06 + pulse * 0.10).toFixed(3) + ')'); }
  });
  // a quiet twinkle where this room's secret hides
  if (st.egg && level.egg) {
    const [hx, hy, hw, hh] = level.egg.hit, ph = (t % 150) / 150, a = ph < 0.3 ? Math.sin(ph / 0.3 * Math.PI) : 0, cx = hx + hw / 2, cy = hy + hh / 2;
    if (a > 0) { const c = sun ? 'rgba(150,60,200,' : 'rgba(255,240,255,'; glow(K, cx, cy, 6 + a * 4, (sun ? 'rgba(190,100,255,' : 'rgba(255,220,255,') + (a * 0.35).toFixed(2) + ')'); if (hd) hdTwinkle(K, cx, cy, a, sun ? '#9a3cc8' : '#fff0ff'); else { r(cx - 1, cy - 4, 2, 8, c + a.toFixed(2) + ')'); r(cx - 4, cy - 1, 8, 2, c + a.toFixed(2) + ')');  }}
  }
  // the way out
  const ex = level.exit, ep = level.platforms.find(p => p.id === ex.p);
  if (st.doorOpen) {
    const p = 0.6 + 0.4 * Math.sin(t / 12), [hx, hy, hw] = ex.hit, mid = hx + hw / 2;
    if (ex.kind === 'door') {
      const dy = ep.y - 72;
      if (hd) hdExitDoor(K, ex.x, dy, 30, 62, t, sun);
      else { arch(r, ex.x, dy, 30, 62, sun ? '#ffffff' : '#2a2048', 2); arch(r, ex.x + 2, dy + 2, 26, 58, '#ffe9a8', 0); }
      glow(K, ex.x + 15, dy + 38, 30 + p * 4, 'rgba(255,233,168,0.12)');
      if (!hd) { r(ex.x + 13, dy + 32 + (t >> 4 & 1), 4, 4, '#fff'); r(ex.x + 7, dy + 18, 1, 1, '#fff'); r(ex.x + 22, dy + 42, 1, 1, '#fff'); }
    } else glow(K, mid, hy + 30, 34 + p * 5, 'rgba(255,233,168,0.18)');
    const by = hy - 16 + Math.round(Math.sin(t / 8) * 3);
    const ac = sun ? '#d6287a' : '#ffd25a'; if (hd) { hdArrow(K, mid, by, ac); return; } r(mid - 4, by, 8, 3, ac); r(mid - 3, by + 3, 6, 3, ac); r(mid - 2, by + 6, 4, 2, ac); r(mid - 1, by + 8, 2, 2, ac);
  }
}

export function drawFog(K, f, camX) { fog(K, f, camX); }
