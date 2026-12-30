// HD versions of the small moving extras (butterflies, birds, bees, the swing, spiders, the bat, drips).
// Drawn with soft shapes so they sit naturally on the painted rooms. Classic keeps the pixel versions.
const ell = (K, x, y, rx, ry, c, a = 0) => { K.fillStyle = c; K.beginPath(); K.ellipse(x, y, rx, ry, a, 0, 7); K.fill(); };
const line = (K, x0, y0, x1, y1, c, w) => { K.strokeStyle = c; K.lineWidth = w; K.lineCap = 'round'; K.beginPath(); K.moveTo(x0, y0); K.lineTo(x1, y1); K.stroke(); };

export function hdButterfly(K, x, y, c, flap) {
  const s = flap ? 0.45 : 1;
  K.save(); K.translate(x, y);
  [-1, 1].forEach(d => {
    K.save(); K.scale(d * s, 1);
    ell(K, 2.2, -1.4, 2.4, 1.9, c, -0.5); ell(K, 1.8, 1.4, 1.6, 1.2, c, 0.5);
    ell(K, 2.4, -1.6, 0.8, 0.6, 'rgba(255,255,255,0.55)');
    K.restore();
  });
  ell(K, 0, 0, 0.55, 2.6, '#4a2350');
  line(K, 0, -2.4, -1, -3.8, '#4a2350', 0.35); line(K, 0, -2.4, 1, -3.8, '#4a2350', 0.35);
  K.restore();
}

export function hdBird(K, x, y, flap) {
  ell(K, x, y + 1.5, 3.8, 2.2, '#4aa8f0');
  ell(K, x + 3.4, y - 0.2, 1.9, 1.8, '#4aa8f0');
  ell(K, x + 0.2, y + 2.4, 2.4, 1, '#bfe2ff');
  K.fillStyle = '#ffb03a'; K.beginPath(); K.moveTo(x + 5, y - 0.6); K.lineTo(x + 6.8, y); K.lineTo(x + 5, y + 0.5); K.fill();
  ell(K, x + 3.9, y - 0.5, 0.45, 0.45, '#1a1028');
  ell(K, x - 3.6, y + 1.2, 1.6, 0.7, '#2a80c8', 0.3);
  ell(K, x - 0.6, flap ? y - 1.2 : y + 2.6, 2.4, 1.2, '#2a80c8', flap ? -0.6 : 0.4);
}

export function hdBee(K, x, y, flap) {
  ell(K, x - 1, y - (flap ? 2 : 2.6), 1.6, 1.1, 'rgba(255,255,255,0.85)', -0.5);
  ell(K, x + 1.2, y - (flap ? 2.6 : 2), 1.6, 1.1, 'rgba(255,255,255,0.85)', 0.5);
  ell(K, x + 0.5, y + 1.6, 2.8, 2, '#ffd25a');
  K.save(); K.beginPath(); K.ellipse(x + 0.5, y + 1.6, 2.8, 2, 0, 0, 7); K.clip();
  K.fillStyle = '#3a2a2a'; K.fillRect(x - 0.8, y - 1, 0.9, 6); K.fillRect(x + 1.2, y - 1, 0.9, 6);
  K.restore();
}

export function hdSwing(K, mx, my, sw) {
  line(K, mx - 7 + sw * 0.6, my - 6, mx - 7 + sw, my + 9, '#3f9a4a', 0.8);
  line(K, mx + 7 + sw * 0.6, my - 6, mx + 7 + sw, my + 9, '#3f9a4a', 0.8);
  K.fillStyle = '#c8884a'; K.beginPath(); K.roundRect ? K.roundRect(mx - 9 + sw, my + 8, 18, 4, 1.5) : K.rect(mx - 9 + sw, my + 8, 18, 4); K.fill();
  K.fillStyle = 'rgba(255,255,255,0.25)'; K.fillRect(mx - 8 + sw, my + 8.5, 16, 0.8);
  [0, 1.3, 2.6, 3.9, 5.2].forEach(a => ell(K, mx + sw + Math.cos(a) * 1.4, my + 11.5 + Math.sin(a) * 1.4, 1, 1, '#ff7fb0'));
  ell(K, mx + sw, my + 11.5, 0.8, 0.8, '#ffd25a');
}

export function hdSpider(K, x, len, odd) {
  line(K, x, 0, x, len, 'rgba(220,220,245,0.4)', 0.4);
  [-1, 1].forEach(s => { [0, 1, 2].forEach(j => { const y = len + 1 + j; line(K, x + s * 1.5, y, x + s * 4, y - 1.5 + j * 1.5 + (odd ? 0.5 : 0), '#0c0712', 0.5); }); });
  ell(K, x, len + 2.2, 2.6, 2.2, '#0c0712');
  ell(K, x - 0.9, len + 2.6, 0.45, 0.45, '#ff6a8a'); ell(K, x + 0.9, len + 2.6, 0.45, 0.45, '#ff6a8a');
}

export function hdBat(K, x, y, up) {
  ell(K, x + 1.5, y + 1, 1.8, 1.3, '#0c0a1c');
  K.fillStyle = '#0c0a1c';
  [-1, 1].forEach(s => { K.beginPath(); K.moveTo(x + 1.5, y + 0.6); K.quadraticCurveTo(x + 1.5 + s * 3, y + (up ? -2.5 : 0.5), x + 1.5 + s * 6, y + (up ? -1.5 : 1.5)); K.quadraticCurveTo(x + 1.5 + s * 3.5, y + 1.2, x + 1.5, y + 1.8); K.fill(); });
}

export function hdDrip(K, x, y) { ell(K, x + 0.5, y + 1.5, 0.6, 1.3, '#8fd8ff'); }
export function hdSplash(K, x) { ell(K, x + 0.5, 253.5, 3.5, 0.6, 'rgba(143,216,255,0.6)'); }

// Small effects, smooth for HD: sparkles on puzzle objects, the secret's twinkle, the open exit, the vine, hearts.
export function hdSpark(K, x, y, sun) {
  const c = sun ? '#ffffff' : '#fff3b0', s = sun ? 2.6 : 1.6;
  K.fillStyle = c; K.beginPath();
  K.moveTo(x, y - s); K.quadraticCurveTo(x, y, x + s, y); K.quadraticCurveTo(x, y, x, y + s); K.quadraticCurveTo(x, y, x - s, y); K.quadraticCurveTo(x, y, x, y - s); K.fill();
  if (sun) ell(K, x, y, 0.6, 0.6, '#f0a400');
}
export function hdTwinkle(K, x, y, a, c) {
  K.globalAlpha = a; K.fillStyle = c; K.beginPath();
  K.moveTo(x, y - 4.5); K.quadraticCurveTo(x, y, x + 4.5, y); K.quadraticCurveTo(x, y, x, y + 4.5); K.quadraticCurveTo(x, y, x - 4.5, y); K.quadraticCurveTo(x, y, x, y - 4.5); K.fill();
  K.globalAlpha = 1;
}
export function hdExitDoor(K, x, y, w, h, t, sun) {
  const arc = (ox, oy, ww, hh) => { K.beginPath(); K.moveTo(ox, oy + hh); K.lineTo(ox, oy + ww / 2); K.arc(ox + ww / 2, oy + ww / 2, ww / 2, Math.PI, 0); K.lineTo(ox + ww, oy + hh); K.closePath(); };
  const g = K.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fff8d8'); g.addColorStop(1, '#ffd98a');
  arc(x + 2, y + 2, w - 4, h - 4); K.fillStyle = g; K.fill();
  K.lineWidth = 2; K.strokeStyle = sun ? '#ffffff' : '#2a2048'; arc(x + 1, y + 1, w - 2, h - 2); K.stroke();
  ell(K, x + w / 2, y + 34 + Math.sin(t / 16) * 1.5, 2.2, 2.2, '#ffffff');
  ell(K, x + 7, y + 18, 0.6, 0.6, '#ffffff'); ell(K, x + w - 8, y + 42, 0.6, 0.6, '#ffffff');
}
export function hdArrow(K, mid, by, c) {
  K.fillStyle = c; K.beginPath(); K.moveTo(mid - 5, by); K.lineTo(mid + 5, by); K.lineTo(mid + 5, by + 2); K.lineTo(mid + 2, by + 2); K.lineTo(mid + 2, by + 4);
  K.lineTo(mid + 4.5, by + 4); K.lineTo(mid, by + 10); K.lineTo(mid - 4.5, by + 4); K.lineTo(mid - 2, by + 4); K.lineTo(mid - 2, by + 2); K.lineTo(mid - 5, by + 2); K.closePath();
  K.lineJoin = 'round'; K.strokeStyle = 'rgba(0,0,0,0.25)'; K.lineWidth = 0.6; K.fill(); K.stroke();
}
export function hdVine(K, x, top, bottom) {
  K.strokeStyle = '#3fa864'; K.lineWidth = 2.4; K.lineCap = 'round'; K.beginPath(); K.moveTo(x, bottom);
  for (let y = bottom; y > top; y -= 4) K.lineTo(x + Math.sin(y / 9) * 1.2, Math.max(top, y - 4)); K.stroke();
  for (let y = bottom - 6; y > top; y -= 10) { ell(K, x - 3.5, y, 3, 1.5, '#5fd08a', -0.5); ell(K, x + 3.5, y - 4, 3, 1.5, '#5fd08a', 0.5); }
}
export function hdHeart(K, x, y, c) {
  K.fillStyle = c; K.beginPath(); K.moveTo(x, y + 3.2);
  K.bezierCurveTo(x - 4, y + 0.5, x - 2.6, y - 2.6, x, y - 0.6); K.bezierCurveTo(x + 2.6, y - 2.6, x + 4, y + 0.5, x, y + 3.2); K.fill();
}
// A brass gear with painted-style shading (the gear lifts in the clock tower), for HD.
export function hdGear(K, x, y, rad, ang) {
  const n = rad >= 10 ? 10 : 8, ri = rad + 0.5, ro = rad + Math.min(5, rad * 0.6);
  K.save(); K.translate(x, y); K.rotate(ang);
  K.beginPath();
  for (let i = 0; i < n; i++) {
    const a0 = i / n * Math.PI * 2, s = Math.PI / n;
    K.lineTo(Math.cos(a0 - s * 0.55) * ri, Math.sin(a0 - s * 0.55) * ri); K.lineTo(Math.cos(a0 - s * 0.35) * ro, Math.sin(a0 - s * 0.35) * ro);
    K.lineTo(Math.cos(a0 + s * 0.35) * ro, Math.sin(a0 + s * 0.35) * ro); K.lineTo(Math.cos(a0 + s * 0.55) * ri, Math.sin(a0 + s * 0.55) * ri);
  }
  K.closePath();
  K.restore();
  const g = K.createRadialGradient(x - rad * 0.35, y - rad * 0.4, rad * 0.1, x, y, rad * 1.05);
  g.addColorStop(0, '#f3d27a'); g.addColorStop(0.55, '#c8963a'); g.addColorStop(1, '#7a5216');
  K.fillStyle = g; K.fill(); K.lineWidth = Math.max(0.5, rad * 0.06); K.strokeStyle = '#4a300c'; K.stroke();
  K.save(); K.translate(x, y); K.rotate(ang);
  K.lineWidth = rad * 0.08; K.strokeStyle = 'rgba(74,48,12,0.55)'; K.beginPath(); K.arc(0, 0, rad * 0.58, 0, 7); K.stroke();
  for (let i = 0; i < 4; i++) { K.rotate(Math.PI / 2); K.fillStyle = 'rgba(74,48,12,0.35)'; K.fillRect(rad * 0.22, -rad * 0.06, rad * 0.34, rad * 0.12); }
  K.restore();
  ell(K, x, y, rad * 0.24, rad * 0.24, '#6a4614'); ell(K, x - rad * 0.06, y - rad * 0.07, rad * 0.12, rad * 0.12, '#f6dc8a');
}
