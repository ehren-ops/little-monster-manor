// Hedge maze (Sunny Kingdom). Walk to the flower: tap along an open path or use the big arrows.
// No timer and no way to lose. A hint glows if the child has been stuck for a while.
import { HX, cur } from './sparkle.js';
import { drawHero } from '../sprites.js';
import { R } from '../render.js';
import { kid } from '../save.js';
import { wk } from '../world.js';
const { el, rnd, shuffle, setPrompt, win, stage, sfx } = HX;

const SIZES = { easy: [4, 3], medium: [5, 4], hard: [7, 5], expert: [8, 6] };
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up, right, down, left
const C = 34;

// Depth first carve: every cell is reachable and there is exactly one way between any two.
function carve(cols, rows) {
  const open = Array.from({ length: cols * rows }, () => [false, false, false, false]), seen = new Set([0]), st = [0];
  while (st.length) {
    const c = st[st.length - 1], x = c % cols, y = Math.floor(c / cols);
    const next = shuffle([0, 1, 2, 3]).find(d => { const nx = x + DIRS[d][0], ny = y + DIRS[d][1]; return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen.has(ny * cols + nx); });
    if (next === undefined) { st.pop(); continue; }
    const n = c + DIRS[next][0] + DIRS[next][1] * cols; open[c][next] = true; open[n][(next + 2) % 4] = true; seen.add(n); st.push(n);
  }
  return open;
}

export const maze = {
  w: 'math', make(L, tok) {
    const diff = kid().diff, [cols, rows] = SIZES[diff] || SIZES.easy, open = carve(cols, rows);
    const step = (c, d) => open[c][d] ? c + DIRS[d][0] + DIRS[d][1] * cols : -1;
    const path = (from, to) => { const prev = new Map([[from, from]]), q = [from]; while (q.length) { const c = q.shift(); if (c === to) break; for (let d = 0; d < 4; d++) { const n = step(c, d); if (n >= 0 && !prev.has(n)) { prev.set(n, c); q.push(n); } } } const out = []; for (let c = to; c !== from; c = prev.get(c)) out.unshift(c); return out; };
    const goal = cols * rows - 1;
    const ends = shuffle(open.map((o, i) => i).filter(i => i !== 0 && i !== goal && open[i].filter(Boolean).length === 1));
    let key = diff === 'expert' ? (ends.length ? ends.shift() : cols - 1) : -1, hasKey = key < 0;
    const petals = new Set(ends.slice(0, 2));
    let at = 0, face = 1, walking = false, bumps = 0, idle = 0, hint = [], flash = 0, done = false, got = 0;
    const trail = new Set([0]);

    const cv = el('canvas', 'mazecv'); cv.width = cols * C + 4; cv.height = rows * C + 4;
    cv.setAttribute('aria-label', 'Hedge maze. Walk to the flower.');
    const K = cv.getContext('2d'), r = R(K);
    const pad = el('div', 'mazepad');
    [['up', 0, 'M12 5l8 13H4z'], ['left', 3, 'M5 12l13-8v16z'], ['right', 1, 'M19 12L6 20V4z'], ['down', 2, 'M12 19L4 6h16z']].forEach(([n, d, p]) => {
      const b = el('button', 'mz ' + n, '<svg viewBox="0 0 24 24"><path d="' + p + '"/></svg>'); b.setAttribute('aria-label', 'Go ' + n);
      b.onclick = () => move(d); pad.appendChild(b);
    });
    const box = el('div', 'mazebox'); box.append(cv, pad);

    const size = () => {
      const s = stage().getBoundingClientRect(); if (!s.width) return;
      const padW = pad.getBoundingClientRect().width + 24, k = Math.min((s.width - padW - 40) / cv.width, (s.height - 12) / cv.height);
      cv.style.width = Math.floor(cv.width * k) + 'px'; cv.style.height = Math.floor(cv.height * k) + 'px';
    };
    const flower = (x, y, c) => { [[-6, 0], [6, 0], [0, -6], [0, 6]].forEach(([dx, dy]) => { K.fillStyle = c; K.beginPath(); K.arc(x + dx, y + dy, 5, 0, 7); K.fill(); }); K.fillStyle = '#ffe14a'; K.beginPath(); K.arc(x, y, 4, 0, 7); K.fill(); };
    const mid = c => [2 + (c % cols) * C + C / 2, 2 + Math.floor(c / cols) * C + C / 2];
    let t = 0;
    const draw = () => {
      r(0, 0, cv.width, cv.height, '#fdf0c8');
      trail.forEach(c => { const [x, y] = mid(c); r(x - 3, y + 6, 6, 4, '#ff9ac0'); });
      hint.forEach((c, i) => { const [x, y] = mid(c), a = 0.35 + 0.3 * Math.sin(t / 3 - i); K.fillStyle = 'rgba(255,190,40,' + a.toFixed(2) + ')'; K.beginPath(); K.arc(x, y, 11, 0, 7); K.fill(); });
      petals.forEach(c => { const [x, y] = mid(c); r(x - 5, y - 3, 6, 7, '#ff7fb0'); r(x + 1, y - 5, 5, 6, '#b992ff'); });
      if (!hasKey) { const [x, y] = mid(key); r(x - 8, y - 4, 8, 8, '#c87a1a'); r(x - 6, y - 2, 4, 4, '#fdf0c8'); r(x, y - 1, 10, 3, '#c87a1a'); r(x + 6, y + 2, 3, 4, '#c87a1a'); }
      const [gx, gy] = mid(goal); flower(gx, gy, hasKey ? '#ff5a9a' : '#b8b0b8');
      // hedges
      const hedge = (x, y, w, h) => { r(x - 2, y - 2, w + 4, h + 4, '#3a9a3a'); r(x - 1, y - 1, w + 2, 2, '#7fd86a'); };
      for (let c = 0; c < cols * rows; c++) {
        const x = 2 + (c % cols) * C, y = 2 + Math.floor(c / cols) * C;
        if (!open[c][0]) hedge(x, y, C, 0);
        if (!open[c][3]) hedge(x, y, 0, C);
        if (c % cols === cols - 1) hedge(x + C, y, 0, C);
        if (c >= cols * (rows - 1)) hedge(x, y + C, C, 0);
      }
      const [hx, hy] = mid(at), shake = flash > 0 ? (flash % 4 < 2 ? 2 : -2) : 0;
      drawHero(K, Math.round(hx + shake), Math.round(hy - 14), wk().hero || 'ro', walking ? 'walk' : done ? 'cheer' : 'idle', walking ? t % 4 : Math.floor(t / 6), face < 0);
    };
    const arrive = c => {
      at = c; trail.add(c); hint = hint.filter(h => h !== c);
      if (petals.delete(c)) { got++; sfx.ping(6 + got * 2); }
      if (c === key && !hasKey) { hasKey = true; hint = []; sfx.piece(); setPrompt('You found the key! Now find the flower.', 'You found the key! Now walk to the flower.'); }
      if (c === goal) {
        if (hasKey) { done = true; win(cv, got ? 'You found the flower, and ' + got + (got === 1 ? ' petal' : ' petals') : 'You found the flower'); }
        else setPrompt('Find the key first!', 'The flower is locked. Find the key first.');
      }
      draw();
    };
    const walk = cells => {
      walking = true; idle = 0;
      const next = () => {
        if (tok !== cur.tok) return;
        if (!cells.length || done) { walking = false; draw(); return; }
        const c = cells.shift(); face = (c % cols) < (at % cols) ? -1 : (c % cols) > (at % cols) ? 1 : face;
        sfx.step(); arrive(c); setTimeout(next, 130);
      };
      next();
    };
    const bump = () => { bumps++; flash = 8; sfx.soft(); if (bumps >= 6) showHint(); };
    const showHint = () => { bumps = 0; hint = path(at, hasKey ? goal : key).slice(0, 3); };
    const move = d => { if (walking || done || cur.locked) return; const n = step(at, d); if (n < 0) { bump(); return; } if (d === 3) face = -1; if (d === 1) face = 1; walk([n]); };
    cv.onclick = e => {
      if (walking || done || cur.locked) return;
      const rc = cv.getBoundingClientRect(), x = Math.floor(((e.clientX - rc.left) / rc.width * cv.width - 2) / C), y = Math.floor(((e.clientY - rc.top) / rc.height * cv.height - 2) / C);
      if (x < 0 || y < 0 || x >= cols || y >= rows) return;
      const to = y * cols + x; if (to === at) return;
      const way = path(at, to), straight = way.every(c => c % cols === at % cols) || way.every(c => Math.floor(c / cols) === Math.floor(at / cols));
      if (straight || way.length <= 3) walk(way); else bump();
    };
    cv.route = () => path(at, hasKey ? goal : key); // used by the tests
    stage().append(box);
    setPrompt(hasKey ? 'Walk to the flower!' : 'Find the key, then the flower!', hasKey ? 'Help me through the hedge maze. Walk to the flower.' : 'Find the key in the maze, then walk to the flower.');
    size(); draw(); requestAnimationFrame(() => { size(); draw(); });
    const timer = setInterval(() => {
      if (tok !== cur.tok || !cv.parentNode) { clearInterval(timer); removeEventListener('resize', size); return; }
      t++; if (flash > 0) flash -= 2; if (!walking && !done && ++idle > 100) { idle = 0; showHint(); } draw();
    }, 120);
    addEventListener('resize', size);
  }
};
