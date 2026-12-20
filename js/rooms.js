// Room builder: draws a level's static background once to an offscreen canvas, then dynamic glows per frame.
import { R, W, H, arch, bricks, win, glow, sconceStatic, flame, cobweb, fog } from './render.js';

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
    const x = d.x;
    K.fillStyle = 'rgba(190,200,255,0.07)'; K.beginPath(); K.moveTo(x, 84); K.lineTo(x + 32, 84); K.lineTo(x + 86, 144); K.lineTo(x + 32, 144); K.fill();
    win(r, x, 14, 32, 70, '#4a4268', '#1a2050', ['#3a2a6a', '#1f4a5a', '#5a2a4a', '#2a3a6a'], '#120e20');
    r(x + 13, 21, 6, 6, '#f2ecd0'); r(x + 12, 22, 8, 4, '#f2ecd0'); r(x + 15, 22, 2, 2, '#d8d0b0'); r(x - 4, 84, 40, 3, '#4a4268');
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

export function buildRoom(level) {
  const cv = makeCanvas(level.w, H), K = cv.getContext('2d'), r = R(K);
  r(0, 0, level.w, H, '#16122a'); bricks(r, level.w, 100, '#2b2448', '#362e58', '#231d3d', '#3a3260');
  r(0, 98, level.w, 3, '#3d3466'); r(0, 101, level.w, 43, '#120f22');
  for (let y = 101; y < 144; y += 11) { const o = (y % 2) ? 12 : 0; for (let x = -24; x < level.w; x += 24) { r(x + o, y, 23, 10, '#1d1934'); r(x + o, y, 23, 1, '#272244'); } }
  r(0, 108, level.w, 12, '#5a1424'); r(0, 108, level.w, 1, '#c89a3a'); r(0, 119, level.w, 1, '#c89a3a');
  for (let x = 4; x < level.w; x += 16) { r(x + 1, 112, 2, 4, '#8a2a3a'); r(x, 113, 4, 2, '#8a2a3a'); }
  // order matters little; sconces go first so the bigger pieces sit on top
  level.decor.filter(d => d.t === 'window' || d.t === 'banner').forEach(d => DRAW[d.t](r, K, d));
  level.decor.filter(d => d.t !== 'window' && d.t !== 'banner').forEach(d => DRAW[d.t](r, K, d));
  cobweb(K, false, 0); cobweb(K, true, level.w - 256);
  return cv;
}

// Dynamic layer drawn in world space (camera translate already applied).
// st = { t (frames), doneHs:{}, monsterDone, doorOpen }
export function drawDynamic(K, level, st) {
  const r = R(K), f = Math.floor(st.t / 18); // candle flicker
  level.decor.filter(d => d.t === 'sconce').forEach(d => flame(K, r, d.x, d.y, f + (d.x >> 3)));
  // candelabra flames
  const cd = level.decor.find(d => d.t === 'candelabra');
  if (cd) [cd.x + 2, cd.x + 11, cd.x + 20].forEach((cx, i) => { glow(K, cx + 1, 44, 10, 'rgba(255,170,70,0.09)'); r(cx, 45, 2, 3, (f + i) % 2 ? '#ffb347' : '#ffd27a'); r(cx, 44, 1, 1, '#fff3b0'); });
  // hotspot pulse: soft gold glow every 0.9 s (54 frames)
  const pulse = (Math.sin(st.t / 54 * Math.PI * 2) + 1) / 2;
  level.hotspots.forEach(h => {
    if (st.doneHs[h.id]) return;
    const [gx, gy, gr] = h.glow;
    glow(K, gx, gy, gr + pulse * 5, 'rgba(255,224,138,' + (0.10 + pulse * 0.16).toFixed(3) + ')');
    K.strokeStyle = 'rgba(255,226,140,' + (0.35 + pulse * 0.55).toFixed(3) + ')'; K.lineWidth = 1;
    const [hx, hy, hw, hh] = h.hit; K.strokeRect(hx + 4.5, hy + 4.5, hw - 9, hh - 9);
    // sparkle dots
    const sp = Math.floor(st.t / 9) % 4; const ox = [0, 1, 0, -1][sp], oy = [-1, 0, 1, 0][sp];
    r(gx + gr * 0.6 | 0, gy - gr * 0.6 + oy | 0, 1, 1, '#fff3b0'); r(gx - gr * 0.7 + ox | 0, gy + gr * 0.4 | 0, 1, 1, '#fff3b0');
  });
  // door
  const ex = level.exit;
  if (st.doorOpen) {
    const p = 0.6 + 0.4 * Math.sin(st.t / 12);
    arch(r, ex.x, 38, 30, 62, '#2a2048', 2); arch(r, ex.x + 2, 40, 26, 58, '#ffe9a8', 0);
    glow(K, ex.x + 15, 76, 30 + p * 4, 'rgba(255,233,168,0.12)');
    const by = 22 + Math.round(Math.sin(st.t / 8) * 3); r(ex.x + 11, by, 8, 3, '#ffd25a'); r(ex.x + 12, by + 3, 6, 3, '#ffd25a'); r(ex.x + 13, by + 6, 4, 2, '#ffd25a'); r(ex.x + 14, by + 8, 2, 2, '#ffd25a');
    r(ex.x + 13, 70 + (st.t >> 4 & 1), 4, 4, '#fff'); r(ex.x + 7, 56, 1, 1, '#fff'); r(ex.x + 22, 80, 1, 1, '#fff');
  }
}

export function drawFog(K, f, camX) { fog(K, f, camX); }
