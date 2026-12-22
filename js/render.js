// Canvas helpers, ported from reference/mockup.js. Logical canvas is 256x144.
export const W = 256, H = 144;
export const R = cx => (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(x, y, w, h); };

// 1 px outline pass: the sprite's silhouette offset in 4 directions, then the sprite.
// s = draw scale, so a scaled sprite still gets a 1 px outline.
export function spr(cx, fn, oc = '#0c0712', s = 1) {
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    fn((x, y, w, h, c) => { cx.fillStyle = oc; cx.fillRect(x + dx / s, y + dy / s, w, h); });
  }
  fn(R(cx));
}
const soft = {};
function softDot(rgb) {
  if (soft[rgb]) return soft[rgb];
  const c = document.createElement('canvas'); c.width = c.height = 64; const K = c.getContext('2d'), g = K.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(' + rgb + ',1)'); g.addColorStop(0.45, 'rgba(' + rgb + ',0.55)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); K.fillStyle = g; K.fillRect(0, 0, 64, 64);
  return (soft[rgb] = c);
}
export function glow(cx, x, y, rad, c) {
  const m = /rgba\((\d+,\s*\d+,\s*\d+),\s*([\d.]+)\)/.exec(c); if (!m) return;
  const R2 = rad * 1.35, was = cx.imageSmoothingEnabled, a = cx.globalAlpha;
  cx.imageSmoothingEnabled = true; cx.globalAlpha = a * Math.min(1, m[2] * 1.7); cx.drawImage(softDot(m[1]), x - R2, y - R2, R2 * 2, R2 * 2);
  cx.globalAlpha = a; cx.imageSmoothingEnabled = was;
}

// Gothic pointed arch filled with color c, p = padding (use for frames).
export function arch(r, x, y, w, h, c, p = 0) {
  const ah = Math.round(w * 0.75);
  for (let i = 0; i < ah; i++) { const t = (i + 1) / ah, hw = Math.round(w / 2 * (1 - Math.pow(1 - t, 1.8))); r(x + w / 2 - hw - p, y + i - p, 2 * hw + 2 * p, 1, c); }
  r(x - p, y + ah - p, w + 2 * p, h - ah + 2 * p, c);
  return ah;
}
export function bricks(r, w, h, b, hi, dk, top, ox = 0) {
  for (let y = 0; y < h; y += 8) { const o = (y / 8) % 2 ? 8 : 0; for (let x = -16; x < w; x += 16) { const xx = x + o, v = (((xx + ox) * 3 + y * 5) >> 3) % 7; r(xx, y, 15, 7, v === 0 ? hi : v === 3 ? dk : b); r(xx, y, 15, 1, top); } }
}
// Stained glass window.
export function win(r, x, y, w, h, fr, gl, pal, lead) {
  arch(r, x, y, w, h, fr, 2); const ah = arch(r, x, y, w, h, gl, 0);
  for (let cy = 0; y + ah + cy * 10 < y + h - 2; cy++) for (let cx = 0; cx < w / 8; cx++) r(x + cx * 8 + 1, y + ah + cy * 10 + 1, 6, 8, pal[(cx * 3 + cy) % pal.length]);
  r(x + w / 2, y + 2, 1, h - 2, lead); for (let yy = y + ah; yy < y + h; yy += 10) r(x, yy, w, 1, lead);
  return ah;
}
export function sconceStatic(r, x, y) {
  r(x, y + 8, 4, 10, '#7a6a40'); r(x - 2, y + 8, 8, 2, '#a08a50'); r(x + 1, y + 2, 2, 6, '#efe6cc');
}
export function flame(cx, r, x, y, f, glowOn = true) {
  if (glowOn) glow(cx, x + 2, y, 16, 'rgba(255,170,70,0.10)');
  r(x + 1, y - 2, 2, 4, f % 2 ? '#ffb347' : '#ffd27a'); r(x + 1, y - 3, 1, 1, '#fff3b0');
}
export function cobweb(K, flip, ox = 0) {
  K.save(); K.translate(ox, 0); if (flip) { K.translate(256, 0); K.scale(-1, 1); }
  K.strokeStyle = 'rgba(200,200,235,0.30)'; K.lineWidth = 1; K.beginPath();
  for (let i = 0; i < 5; i++) { K.moveTo(0, 0); K.lineTo(28 - i * 5, i * 6); }
  for (let k = 1; k < 4; k++) { K.moveTo(0, k * 7); K.quadraticCurveTo(k * 5, k * 5, k * 7, 0); }
  K.stroke(); K.restore();
}
export function fog(K, f, camX = 0) {
  K.fillStyle = 'rgba(180,170,230,0.07)';
  for (let i = 0; i < 6; i++) { K.beginPath(); K.ellipse((((i * 52 + f * 0.4 - camX * 0.3) % 300) + 300) % 300 - 20, 102 + (i % 2) * 6, 30, 5, 0, 0, 7); K.fill(); }
}
