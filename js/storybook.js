// "Storybook" look: a painted version of Moonlit Hall (Dark Manor, room 1) with its own layout, hero and bat.
// Off unless chosen in Settings. The pixel look stays the default, and old iPads always use it.
import { glow } from './render.js';
import { data } from './save.js';
import { sunny } from './world.js';

export const canStory = !/\/legacy\//.test(location.pathname);
export const storyOn = id => canStory && id === 1 && data.look === 'story' && !sunny();
// backing pixels per world unit. The painting is 6 pixels per unit, so this is its full sharpness.
export const SS = 6;

const ART = {};
function art(name) {
  if (!ART[name]) { ART[name] = new Image(); ART[name].src = 'art/storybook/' + name; }
  return ART[name];
}
const ready = i => i.complete && i.naturalWidth > 0;
export function preload() { ['room1.jpg', 'hero.png', 'bat.png'].forEach(art); }
if (canStory && data.look === 'story') preload();

// Same puzzles and progress as the pixel room, placed where the painting shows them. World is 380 by 144.
export function storyRoom(L) {
  preload();
  const at = (id, o) => Object.assign({}, L.hotspots.find(h => h.id === id), o);
  return Object.assign({}, L, {
    w: 380, story2: true, decor: [], start: { p: 'a', x: 30 },
    egg: Object.assign({}, L.egg, { hit: [16, 100, 30, 18], cx: 30 }),
    platforms: [{ id: 'a', x1: 16, x2: 364, y: 126 }],
    hotspots: [
      at('cat', { hit: [10, 28, 37, 51], cx: 28, glow: [28, 54, 26] }),
      at('book', { hit: [95, 16, 54, 98], cx: 122, glow: [120, 62, 26] }),
      at('candles', { hit: [176, 58, 46, 62], cx: 196, glow: [196, 68, 18] }),
      at('armor', { hit: [265, 42, 32, 76], cx: 282, glow: [282, 80, 22] })
    ],
    monster: Object.assign({}, L.monster, { x: 320, y: 66, blockX: 306, patrol: [210, 336] }),
    exit: { kind: 'door', p: 'a', cx: 345, hit: [322, 26, 46, 96], x: 320 }
  });
}

export function drawRoom(K, L, st) {
  const img = art('room1.jpg'), t = st.t;
  if (ready(img)) K.drawImage(img, 0, 0, L.w, 144);
  // the candles on the table and the lamp by the door breathe a little
  [[195, 62, 16], [190, 68, 9], [200, 68, 9], [310, 67, 14], [190, 17, 16]].forEach(([x, y, r], i) => glow(K, x, y, r, 'rgba(255,180,80,' + (0.10 + Math.sin(t / 11 + i * 2.1) * 0.035).toFixed(3) + ')'));
  const pulse = (Math.sin(t / 54 * Math.PI * 2) + 1) / 2;
  L.hotspots.forEach(h => {
    if (st.doneHs[h.id]) return;
    const [gx, gy, gr] = h.glow, [x, y, w, hh] = h.hit;
    glow(K, gx, gy, gr + pulse * 5, 'rgba(255,224,138,' + (0.10 + pulse * 0.16).toFixed(3) + ')');
    K.strokeStyle = 'rgba(255,226,140,' + (0.35 + pulse * 0.5).toFixed(3) + ')'; K.lineWidth = 0.7; K.lineCap = 'round';
    const c = 6; K.beginPath();
    [[x + 2, y + 2, 1, 1], [x + w - 2, y + 2, -1, 1], [x + 2, y + hh - 2, 1, -1], [x + w - 2, y + hh - 2, -1, -1]].forEach(([px, py, dx, dy]) => { K.moveTo(px, py + dy * c); K.lineTo(px, py); K.lineTo(px + dx * c, py); });
    K.stroke();
  });
  if (st.egg) { const [x, y, w, h] = L.egg.hit, ph = (t % 150) / 150, a = ph < 0.3 ? Math.sin(ph / 0.3 * Math.PI) : 0; if (a > 0) glow(K, x + w / 2, y + h / 2, 5 + a * 5, 'rgba(255,225,255,' + (a * 0.6).toFixed(2) + ')'); }
  if (st.doorOpen) {
    const [x, y, w, h] = L.exit.hit, mid = x + w / 2, p = 0.6 + 0.4 * Math.sin(t / 12), by = y - 12 + Math.sin(t / 8) * 2.5;
    glow(K, mid, y + h * 0.55, 34 + p * 6, 'rgba(255,233,168,' + (0.22 + p * 0.1).toFixed(3) + ')');
    K.fillStyle = '#ffd25a'; K.strokeStyle = '#3a1a0a'; K.lineWidth = 0.8; K.beginPath();
    [[-3, 0], [3, 0], [3, 6], [6, 6], [0, 13], [-6, 6], [-3, 6]].forEach(([dx, dy], i) => i ? K.lineTo(mid + dx, by + dy) : K.moveTo(mid + dx, by + dy));
    K.closePath(); K.stroke(); K.fill();
  }
}

// x = middle of the body, feet = floor line. One painted pose, so walking is shown with a bounce and lean.
export function drawHeroArt(K, x, feet, kind, t, left) {
  const img = art('hero.png'); if (!ready(img)) return;
  const h = 52, w = h * img.naturalWidth / img.naturalHeight;
  let lift = 0, lean = 0, sy = 1;
  if (kind === 'walk') { lift = Math.abs(Math.sin(t / 7)) * 2.2; lean = Math.sin(t / 7) * 0.045; }
  else if (kind === 'cheer') lift = Math.abs(Math.sin(t / 8)) * 7;
  else sy = 1 + Math.sin(t / 30) * 0.008;
  K.fillStyle = 'rgba(10,4,20,0.35)'; K.beginPath(); K.ellipse(x, feet, 11 - lift * 0.4, 2.4, 0, 0, 7); K.fill();
  K.save(); K.translate(x, feet - lift); if (left) K.scale(-1, 1); K.rotate(lean); K.scale(1, sy);
  K.drawImage(img, -w * 0.52, -h + 0.5, w, h); K.restore();
}

// The wings are cut from the body and flap around the shoulders.
export function drawBatArt(K, x, y, t) {
  const img = art('bat.png'); if (!ready(img)) return;
  const W = img.naturalWidth, H = img.naturalHeight, w = 44, k = w / W, l = 0.33, r = 0.67, flap = Math.sin(t / 6);
  K.save(); K.translate(x - w / 2, y - H * k / 2);
  const wing = (sx, sw, pivot, dir) => {
    K.save(); K.translate(pivot * W * k, H * k * 0.55); K.rotate(dir * flap * 0.22); K.scale(1 - Math.abs(flap) * 0.07, 1);
    K.drawImage(img, sx * W, 0, sw * W, H, (sx - pivot) * W * k, -H * k * 0.55, sw * W * k, H * k); K.restore();
  };
  wing(0, l + 0.012, l, 1); wing(r - 0.012, 1 - r + 0.012, r, -1);
  K.drawImage(img, l * W, 0, (r - l) * W, H, l * W * k, 0, (r - l) * W * k, H * k);
  K.restore();
}
