// Fixed-step loop (60 fps), input (touch + keyboard), camera, canvas fit.
import { W, H } from './render.js';

export function fitCanvas(canvas, well) {
  const bw = well.clientWidth, bh = well.clientHeight;
  const s = Math.max(1, Math.floor(Math.min(bw / W, bh / H)));
  canvas.style.width = W * s + 'px'; canvas.style.height = H * s + 'px';
  return s;
}

export class Loop {
  constructor(update, render) { this.update = update; this.render = render; this.run = false; this.acc = 0; this.last = 0; this.raf = 0; this.paused = false; this.maxFrame = 0; this.slow = 0; }
  start() { if (this.run) return; this.run = true; this.last = 0; this.raf = requestAnimationFrame(t => this.frame(t)); }
  stop() { this.run = false; cancelAnimationFrame(this.raf); }
  frame(t) {
    if (!this.run) return;
    if (!this.last) this.last = t;
    let dt = t - this.last; this.last = t;
    if (dt > 250) dt = 16.7; // tab was hidden
    if (dt > this.maxFrame) this.maxFrame = dt;
    if (dt > 50) this.slow++;
    if (!this.paused) {
      this.acc += dt; let n = 0;
      while (this.acc >= 1000 / 60 && n < 5) { this.update(); this.acc -= 1000 / 60; n++; }
      if (n === 5) this.acc = 0;
    } else this.acc = 0;
    this.render();
    this.raf = requestAnimationFrame(t2 => this.frame(t2));
  }
}

export const input = { left: false, right: false, act: false };
const keyL = new Set(['ArrowLeft', 'a', 'A']), keyR = new Set(['ArrowRight', 'd', 'D']), keyA = new Set([' ', 'Enter', 'e', 'E']);
let held = { l: new Set(), r: new Set() };
export function bindKeys(onAct) {
  addEventListener('keydown', e => {
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.repeat) { if (keyL.has(e.key) || keyR.has(e.key) || keyA.has(e.key)) e.preventDefault(); return; }
    if (keyL.has(e.key)) { input.left = true; e.preventDefault(); }
    if (keyR.has(e.key)) { input.right = true; e.preventDefault(); }
    if (keyA.has(e.key)) { onAct(); e.preventDefault(); }
  });
  addEventListener('keyup', e => {
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (keyL.has(e.key)) input.left = false;
    if (keyR.has(e.key)) input.right = false;
  });
  addEventListener('blur', () => { input.left = input.right = false; });
}
// Hold-to-walk button (pointer events, works for touch and mouse).
export function holdButton(el, key) {
  const on = e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } input[key] = true; el.classList.add('down'); };
  const off = e => { input[key] = false; el.classList.remove('down'); };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
  el.addEventListener('contextmenu', e => e.preventDefault());
}

export function camFollow(cam, x, worldW, viewW = W) {
  const target = Math.max(0, Math.min(worldW - viewW, Math.round(x - viewW / 2)));
  cam.x += (target - cam.x) * 0.15; if (Math.abs(target - cam.x) < 0.5) cam.x = target;
  return cam;
}
