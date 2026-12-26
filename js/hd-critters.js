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
