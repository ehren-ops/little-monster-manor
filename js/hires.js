// Sharper graphics. The art is drawn small, doubled with the Scale2x pixel-art method (which rounds off
// staircase edges instead of just making blocks bigger), then given a little light from above.
import { hdOn, HD_PPU } from './hd.js';
// HD draws everything at 5 backing pixels per world unit (to match the painted art). Classic stays at 2.
export const HI = hdOn ? HD_PPU : 2;

const blank = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// Give a screen canvas twice the pixels while the drawing code keeps using its small coordinates.
export function hiCanvas(cv, w, h) {
  cv.width = w * HI; cv.height = h * HI;
  const K = cv.getContext('2d'); K.setTransform(HI, 0, 0, HI, 0, 0); K.imageSmoothingEnabled = false; return K;
}
function scale2x(src) {
  const w = src.width, h = src.height, s = src.getContext('2d').getImageData(0, 0, w, h), out = blank(w * 2, h * 2), K = out.getContext('2d'), d = K.createImageData(w * 2, h * 2);
  const a = new Uint32Array(s.data.buffer), b = new Uint32Array(d.data.buffer), W = w * 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, p = a[i], up = y ? a[i - w] : p, dn = y < h - 1 ? a[i + w] : p, lf = x ? a[i - 1] : p, rt = x < w - 1 ? a[i + 1] : p, o = y * 2 * W + x * 2;
    let e0 = p, e1 = p, e2 = p, e3 = p;
    if (up !== dn && lf !== rt) { if (lf === up) e0 = lf; if (up === rt) e1 = rt; if (lf === dn) e2 = lf; if (dn === rt) e3 = rt; }
    b[o] = e0; b[o + 1] = e1; b[o + W] = e2; b[o + W + 1] = e3;
  }
  K.putImageData(d, 0, 0); return out;
}
const luma = (d, i) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
const tint = (d, i, k) => { for (let j = 0; j < 3; j++) d[i + j] = k > 0 ? d[i + j] + (255 - d[i + j]) * k : d[i + j] * (1 + k); };
// Characters: a highlight just inside the top of each shape, a shadow just inside the bottom.
function shadeSprite(c, rows) {
  const w = c.width, h = c.height, K = c.getContext('2d'), img = K.getImageData(0, 0, w, h), d = img.data, src = new Uint8ClampedArray(d);
  const edge = (x, y) => { if (y < 0 || y >= h) return true; const i = (y * w + x) * 4; return src[i + 3] < 128 || luma(src, i) < 48; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (src[i + 3] < 128 || luma(src, i) < 48) continue;
    for (let n = 1; n <= rows; n++) {
      if (edge(x, y - n)) { tint(d, i, 0.3 / n); break; }
      if (edge(x, y + n)) { tint(d, i, -0.26 / n); break; }
    }
  }
  K.putImageData(img, 0, 0); return c;
}
// Scenery: the same idea wherever brightness changes sharply, plus a fine grain so flat walls have some texture.
export function hiRoom(src, sunny) {
  const c = scale2x(src), w = c.width, h = c.height, K = c.getContext('2d'), img = K.getImageData(0, 0, w, h), d = img.data, src2 = new Uint8ClampedArray(d);
  const hi = sunny ? 0.16 : 0.13, lo = sunny ? -0.12 : -0.2, grain = sunny ? 0.012 : 0.035;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, me = luma(src2, i), up = y ? luma(src2, i - w * 4) : me, dn = y < h - 1 ? luma(src2, i + w * 4) : me;
    if (me - up > 14) tint(d, i, hi); else if (me - dn > 14) tint(d, i, lo);
    else { const n = ((x * 73 + y * 151 + ((x * y) % 13) * 37) % 17) - 8; tint(d, i, n * grain / 8); }
  }
  K.putImageData(img, 0, 0); return c;
}
const cache = {};
// A character picture, built once per pose: draw(cx) paints it at 1x in a w by h box.
export function sprite(key, w, h, draw, doubles = 1) {
  if (cache[key]) return cache[key];
  let c = blank(w, h); draw(c.getContext('2d'));
  for (let i = 0; i < doubles; i++) c = scale2x(c);
  return (cache[key] = shadeSprite(c, doubles * 2));
}
