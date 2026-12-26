// HD graphics: painted, high-resolution versions of the rooms and characters, drawn exactly where the
// pixel art would be. HD is the default. Settings > Graphics switches back to Classic (the pixel art).
// The old-iPad build always uses Classic, because the big pictures need more memory than it has.
import { data } from './save.js';
import { HD_ROOMS, HD_CHARS } from './hd-assets.js';
import { trickle } from './audio.js';
import { HD_FRAMES } from './hd-frames.js';

export const canHD = !/\/legacy\//.test(location.pathname);
export const hdOn = canHD && data.gfx !== 'classic';
export const HD_PPU = 5; // painted pixels per world unit, matches HI in hires.js

const cache = {};
const BY_FILE = {}; Object.values(HD_CHARS).forEach(m => { BY_FILE['art/hd/chars/' + m.file] = m; });
function load(src, onReady) {
  let i = cache[src];
  if (!i) {
    i = cache[src] = new Image(); i.decoding = 'async'; i.waiting = [];
    const done = () => { if (cache[src] !== i) return; const m = BY_FILE[src]; if (m) i.small = shrink(i, m); i.ok = true; i.waiting.forEach(f => f()); i.waiting = []; };
    // decode off the main thread first, so the first frame that shows a big room does not stall
    i.onload = () => { if (i.decode) i.decode().then(done, done); else done(); };
    i.src = src;
  }
  if (!i.ok && onReady) i.waiting.push(onReady);
  return i;
}
const roomKey = level => (level.sunny ? 's' : 'd') + level.id;
export const hasRoom = level => hdOn && !!HD_ROOMS[roomKey(level)];
// The painted room, or null while it loads (the pixel room shows meanwhile) or when there is none.
export function roomImg(level, onReady) {
  if (!hasRoom(level)) return null;
  const i = load('art/hd/rooms/' + HD_ROOMS[roomKey(level)], onReady);
  return i.ok ? i : null;
}
// Keeps only the rooms asked for (this room and the next) in memory. Each painted room is 7 to 20 MB once
// decoded, so holding all 14 could run a phone or tablet out of memory partway through the game.
export function preloadRooms(levels, drop) {
  if (!hdOn) return;
  const keep = levels.filter(hasRoom).map(l => 'art/hd/rooms/' + HD_ROOMS[roomKey(l)]);
  if (drop) Object.keys(cache).forEach(src => { if (src.startsWith('art/hd/rooms/') && !keep.includes(src)) { cache[src].src = ''; delete cache[src]; } });
  keep.forEach(src => load(src));
}

// Characters come as one row of frames. meta: { n, cw, ch, box: [x, y, w, h] } where box is where a cell
// lands in world units, measured from the same origin the pixel sprite uses.
export function charArt(key) {
  if (!hdOn || !HD_CHARS[key]) return null;
  const i = load('art/hd/chars/' + HD_CHARS[key].file), meta = HD_CHARS[key];
  if (!i.ok) return null;
  if (!i.small) i.small = shrink(i, meta);
  return { img: i.small, meta: { ...meta, cw: i.small.cw, ch: i.small.ch } };
}
// The sheets are painted at 10 pixels per world unit; the screen shows 5. Shrinking each sheet once, carefully,
// means every frame after is a cheap 1:1 copy, and it needs a quarter of the memory.
function shrink(img, meta) {
  const k = HD_PPU / (meta.cw / meta.box[2]);
  if (!(k < 0.99)) { const c = img; c.cw = meta.cw; c.ch = meta.ch; return c; }
  const cw = Math.round(meta.cw * k), ch = Math.round(meta.ch * k), c = document.createElement('canvas');
  c.width = cw * meta.n; c.height = ch; const X = c.getContext('2d'); X.imageSmoothingEnabled = true; X.imageSmoothingQuality = 'high';
  for (let f = 0; f < meta.n; f++) X.drawImage(img, f * meta.cw, 0, meta.cw, meta.ch, f * cw, 0, cw, ch);
  c.cw = cw; c.ch = ch; img.removeAttribute('src'); return c;
}
// Run fn once (again) when any of these sheets finishes loading, so one-off drawings can upgrade to HD.
export function onCharsReady(keys, fn) { if (hdOn) keys.forEach(k => { if (HD_CHARS[k]) { load('art/hd/chars/' + HD_CHARS[k].file, fn); } }); }
export function preloadChars(keys) { if (hdOn) keys.forEach(k => { if (HD_CHARS[k]) load('art/hd/chars/' + HD_CHARS[k].file); }); }
// Draw frame f of a character with its cell box offset from (ox, oy).
export function drawCharFrame(K, art, f, ox, oy, flipAbout) {
  const { img, meta } = art, [bx, by, bw, bh] = meta.box, fr = Math.min(f, meta.n - 1);
  const was = K.imageSmoothingEnabled; K.imageSmoothingEnabled = true; K.imageSmoothingQuality = 'low';
  if (flipAbout != null) { K.save(); K.translate(flipAbout * 2, 0); K.scale(-1, 1); }
  K.drawImage(img, fr * meta.cw, 0, meta.cw, meta.ch, ox + bx, oy + by, bw, bh);
  if (flipAbout != null) K.restore();
  K.imageSmoothingEnabled = was;
}
// Bring every painted picture into the offline copy, a little at a time, so the game looks the same with no signal.
export function saveHDForOffline() {
  if (!hdOn || !('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return;
  const urls = Object.values(HD_ROOMS).map(f => 'art/hd/rooms/' + f).concat(Object.values(HD_CHARS).map(m => 'art/hd/chars/' + m.file));
  trickle(urls, 'lmm-offline-hd');
}
// In HD, point each puzzle object's brackets, glow, tap area and walk-to spot at where the painting shows it.
export function applyFrames(level) {
  if (!hdOn || level.framed || !hasRoom(level)) return;
  level.framed = true;
  const key = (level.sunny ? 's' : 'd') + level.id;
  level.hotspots.forEach(h => {
    const f = HD_FRAMES[key + '/' + h.id]; if (!f) return;
    const [x, y, w, hh] = f, cx = x + w / 2, cy = y + hh / 2;
    h.frame = f;
    h.glow = [Math.round(cx), Math.round(cy), h.glow[2]];
    const x0 = Math.min(h.hit[0], x - 3), y0 = Math.min(h.hit[1], y - 3), x1 = Math.max(h.hit[0] + h.hit[2], x + w + 3), y1 = Math.max(h.hit[1] + h.hit[3], y + hh + 3);
    h.hit = [x0, y0, x1 - x0, y1 - y0];
    h.cx = Math.round(cx);
  });
}
