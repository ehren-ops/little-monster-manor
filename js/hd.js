// HD graphics: painted, high-resolution versions of the rooms and characters, drawn exactly where the
// pixel art would be. HD is the default. Settings > Graphics switches back to Classic (the pixel art).
// The old-iPad build always uses Classic, because the big pictures need more memory than it has.
import { data } from './save.js';
import { HD_ROOMS, HD_CHARS } from './hd-assets.js';

export const canHD = !/\/legacy\//.test(location.pathname);
export const hdOn = canHD && data.gfx !== 'classic';
export const HD_PPU = 5; // painted pixels per world unit, matches HI in hires.js

const cache = {};
function load(src, onReady) {
  let i = cache[src];
  if (!i) {
    i = cache[src] = new Image(); i.decoding = 'async'; i.waiting = [];
    i.onload = () => { i.ok = true; i.waiting.forEach(f => f()); i.waiting = []; };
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
  const i = load('art/hd/chars/' + HD_CHARS[key].file);
  return i.ok ? { img: i, meta: HD_CHARS[key] } : null;
}
// Run fn once (again) when any of these sheets finishes loading, so one-off drawings can upgrade to HD.
export function onCharsReady(keys, fn) { if (hdOn) keys.forEach(k => { if (HD_CHARS[k]) { load('art/hd/chars/' + HD_CHARS[k].file, fn); } }); }
export function preloadChars(keys) { if (hdOn) keys.forEach(k => { if (HD_CHARS[k]) load('art/hd/chars/' + HD_CHARS[k].file); }); }
// Draw frame f of a character with its cell box offset from (ox, oy).
export function drawCharFrame(K, art, f, ox, oy, flipAbout) {
  const { img, meta } = art, [bx, by, bw, bh] = meta.box, fr = Math.min(f, meta.n - 1);
  const was = K.imageSmoothingEnabled; K.imageSmoothingEnabled = true; K.imageSmoothingQuality = 'high';
  if (flipAbout != null) { K.save(); K.translate(flipAbout * 2, 0); K.scale(-1, 1); }
  K.drawImage(img, fr * meta.cw, 0, meta.cw, meta.ch, ox + bx, oy + by, bw, bh);
  if (flipAbout != null) K.restore();
  K.imageSmoothingEnabled = was;
}
// Bring every painted picture into the offline copy, a little at a time, so the game looks the same with no signal.
export function saveHDForOffline() {
  if (!hdOn || !('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return;
  const urls = Object.values(HD_ROOMS).map(f => 'art/hd/rooms/' + f).concat(Object.values(HD_CHARS).map(m => 'art/hd/chars/' + m.file));
  const next = i => { if (i < urls.length) fetch(urls[i]).catch(() => {}).then(() => setTimeout(next, 400, i + 1)); }; next(0);
}
