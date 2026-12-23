// Maze puzzle: a lantern-lit crypt in the Manor, a hedge maze in the Sunny Kingdom. Walk to the goal: tap along an open path or use the big arrows.
// No timer and no way to lose. A hint glows if the child has been stuck for a while.
import { HX, cur } from './sparkle.js';
import { drawHero } from '../sprites.js';
import { R } from '../render.js';
import { kid } from '../save.js';
import { wk, sunny } from '../world.js';
import { glow } from '../render.js';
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
    const STEP = 180; let leg = 0, t0 = 0, cells = [], pending = null, ghostWhen = 0;
    let at = 0, face = 1, walking = false, bumps = 0, idle = 0, hint = [], flash = 0, done = false, got = 0;
    const trail = new Set([0]), dark = !sunny();
    // Manor only: a friendly ghost drifts about and pairs of eyes blink in far corners.
    let ghost = goal - cols + (rows > 1 ? 0 : cols), ghostFrom = ghost, ghostT = 0, booed = false;
    const lairs = shuffle(open.map((o, i) => i).filter(i => i !== 0 && i !== goal && i !== key && !petals.has(i))).slice(0, 3);

    const W0 = cols * C + 4, H0 = rows * C + 4, HI = 2; // drawn at double size so it stays crisp
    const cv = el('canvas', 'mazecv'); cv.width = W0 * HI; cv.height = H0 * HI;
    cv.setAttribute('aria-label', dark ? 'Crypt maze. Walk to the door.' : 'Hedge maze. Walk to the flower.');
    if (dark) cv.className += ' crypt';
    let K = cv.getContext('2d'), r = R(K); K.setTransform(HI, 0, 0, HI, 0, 0);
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
    const hedge = (x, y, w, h) => { r(x - 2, y - 2, w + 4, h + 4, '#3a9a3a'); r(x - 1, y - 1, w + 2, 2, '#7fd86a'); };
    const stone = (x, y, w, h) => { r(x - 3, y - 3, w + 6, h + 6, '#6e6690'); r(x - 3, y - 3, w + 6, 1, '#a89ec8'); r(x - 3, y + h + 2, w + 6, 1, '#2a2440'); for (let i = 8; i < w; i += 11) r(x + i, y - 2, 1, 5, '#3a3458'); for (let i = 8; i < h; i += 11) r(x - 2, y + i, 5, 1, '#3a3458'); if ((x + y) % 3 === 0) r(x - 2, y - 2, 5, 2, '#4a7a4a'); };
    const walls = wall => {
      for (let c = 0; c < cols * rows; c++) {
        const x = 2 + (c % cols) * C, y = 2 + Math.floor(c / cols) * C;
        if (!open[c][0]) wall(x, y, C, 0);
        if (!open[c][3]) wall(x, y, 0, C);
        if (c % cols === cols - 1) wall(x + C, y, 0, C);
        if (c >= cols * (rows - 1)) wall(x, y + C, C, 0);
      }
    };
    const floor = () => {
      if (!dark) { r(0, 0, W0, H0, '#fdf0c8'); return; }
      r(0, 0, W0, H0, '#453c62');
      for (let y = 2, j = 0; y < H0; y += 17, j++) for (let x = (j % 2 ? -9 : 2), i = 0; x < W0; x += 22, i++) { r(x, y, 21, 16, (i * 5 + j * 3) % 7 === 0 ? '#4e456e' : '#4a4168'); r(x, y, 21, 1, '#584e7a'); }
      lairs.forEach((c, i) => { const [x, y] = mid(c); if (i === 0) { r(x - 6, y - 4, 12, 9, '#e8e4d4'); r(x - 4, y + 5, 8, 4, '#d8d4c4'); r(x - 4, y - 1, 3, 3, '#1a1028'); r(x + 1, y - 1, 3, 3, '#1a1028'); } else { K.strokeStyle = 'rgba(220,220,245,0.5)'; K.lineWidth = 1; K.beginPath(); for (let a = 0; a < 5; a++) { K.moveTo(x - C / 2 + 2, y - C / 2 + 2); K.lineTo(x - C / 2 + 2 + Math.cos(a * 0.39) * 22, y - C / 2 + 2 + Math.sin(a * 0.39) * 22); } K.moveTo(x - 4, y - C / 2 + 2); K.quadraticCurveTo(x - 8, y - 8, x - C / 2 + 2, y - 4); K.stroke(); } });
    };
    const door = (x, y) => {
      r(x - 10, y - 8, 20, 22, '#2a1c14'); r(x - 8, y - 12, 16, 4, '#2a1c14'); r(x - 8, y - 8, 16, 22, hasKey ? '#ffd27a' : '#6a4a2a'); r(x - 6, y - 10, 12, 2, hasKey ? '#ffd27a' : '#6a4a2a');
      if (hasKey) r(x - 3, y - 2, 6, 16, '#fff3c0'); else { [-4, 0, 4].forEach(dx => r(x + dx, y - 8, 1, 22, '#3a2818')); r(x + 3, y + 3, 3, 4, '#c89a3a'); }
    };
    const eyesAndGhost = () => {
      lairs.forEach((c, i) => { if (c === at || (t + i * 23) % 60 > 34) return; const [x, y] = mid(c), ey = y - 9; r(x - 7, ey, 4, 3, i ? '#ffd23a' : '#9ff06a'); r(x + 3, ey, 4, 3, i ? '#ffd23a' : '#9ff06a'); r(x - 6, ey, 1, 3, '#1a1028'); r(x + 4, ey, 1, 3, '#1a1028'); });
      const k = Math.min(1, (performance.now() - ghostWhen) / 1100), [ax, ay] = mid(ghostFrom), [bx, by] = mid(ghost), x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k + Math.sin(t / 3) * 2);
      glow(K, x, y, 16, 'rgba(180,220,255,0.30)'); K.globalAlpha = 0.85;
      r(x - 6, y - 12, 12, 2, '#eef2ff'); r(x - 8, y - 10, 16, 18, '#eef2ff'); r(x - 8, y + 8, 4, 3, '#eef2ff'); r(x - 2, y + 8, 4, 3, '#eef2ff'); r(x + 4, y + 8, 4, 3, '#c9d2f2'); r(x + 4, y - 9, 4, 17, '#c9d2f2'); r(x - 5, y - 6, 3, 4, '#1a1028'); r(x + 2, y - 6, 3, 4, '#1a1028'); r(x - 1, y + 1, 3, booed && ghost === at ? 5 : 2, '#4a2a5a');
      K.globalAlpha = 1;
    };
    // Darkness with a pool of lantern light around the hero. Easy stays brighter.
    const night = (hx, hy) => {
      const dim = diff === 'easy' ? 0.32 : diff === 'medium' ? 0.42 : diff === 'hard' ? 0.5 : 0.56, near = C * (diff === 'easy' ? 2.2 : 1.7) + Math.sin(t / 2) * 2;
      const g = K.createRadialGradient(hx, hy, C * 0.6, hx, hy, near); g.addColorStop(0, 'rgba(10,6,22,0)'); g.addColorStop(1, 'rgba(10,6,22,' + dim + ')'); K.fillStyle = g; K.fillRect(0, 0, W0, H0);
      glow(K, hx, hy, C * 1.1, 'rgba(255,170,70,0.20)');
      const bp = (t % 70) / 34; if (bp < 1) { const x = W0 * bp, y = H0 * 0.3 + Math.sin(bp * 9) * 14, up = t & 1; r(x - 2, y, 4, 3, '#0c0712'); r(x - 8, y - (up ? 3 : 0), 6, 3, '#0c0712'); r(x + 2, y - (up ? 3 : 0), 6, 3, '#0c0712'); }
    };
    // the floor and walls never change, so paint them once and reuse them: that keeps the motion smooth
    const layer = fn => { const c = document.createElement('canvas'), was = K; c.width = cv.width; c.height = cv.height; K = c.getContext('2d'); K.setTransform(HI, 0, 0, HI, 0, 0); r = R(K); fn(); K = was; r = R(K); return c; };
    let ground = null, fence = null;
    const where = () => { if (!walking) return mid(at); const [ax, ay] = mid(at), [bx, by] = mid(leg), p = Math.min(1, (performance.now() - t0) / STEP); return [ax + (bx - ax) * p, ay + (by - ay) * p]; };
    const draw = () => {
      ground = ground || layer(floor); fence = fence || layer(() => walls(dark ? stone : hedge));
      K.drawImage(ground, 0, 0, W0, H0);
      trail.forEach(c => { const [x, y] = mid(c); if (dark) { r(x - 5, y + 8, 3, 2, '#8a82b8'); r(x + 2, y + 11, 3, 2, '#8a82b8'); } else r(x - 3, y + 6, 6, 4, '#ff9ac0'); });
      petals.forEach(c => { const [x, y] = mid(c); if (dark) { r(x - 5, y - 4, 10, 8, '#ff8a2a'); r(x - 9, y - 3, 4, 6, '#b992ff'); r(x + 5, y - 3, 4, 6, '#b992ff'); r(x - 2, y - 4, 2, 8, '#ffd27a'); } else { r(x - 5, y - 3, 6, 7, '#ff7fb0'); r(x + 1, y - 5, 5, 6, '#b992ff'); } });
      const [hx, hy] = where(), [gx, gy] = mid(goal), shake = flash > 0 ? (flash % 4 < 2 ? 2 : -2) : 0;
      if (dark) { door(gx, gy); K.drawImage(fence, 0, 0, W0, H0); night(hx, hy); eyesAndGhost(); if (hasKey) glow(K, gx, gy, 18 + Math.sin(t / 4) * 3, 'rgba(255,220,130,0.35)'); }
      else { flower(gx, gy, hasKey ? '#ff5a9a' : '#b8b0b8'); K.drawImage(fence, 0, 0, W0, H0); }
      // the key and the next steps stay easy to see, even in the dark
      if (!hasKey) { const [x, y] = mid(key); if (dark) glow(K, x, y, 16, 'rgba(255,220,130,0.40)'); const k = dark ? '#ffd25a' : '#c87a1a'; r(x - 8, y - 4, 8, 8, k); r(x - 6, y - 2, 4, 4, dark ? '#453c62' : '#fdf0c8'); r(x, y - 1, 10, 3, k); r(x + 6, y + 2, 3, 4, k); }
      hint.forEach((c, i) => { const [x, y] = mid(c), a = 0.35 + 0.3 * Math.sin(t / 3 - i); K.fillStyle = (dark ? 'rgba(160,255,120,' : 'rgba(255,190,40,') + a.toFixed(2) + ')'; K.beginPath(); K.arc(x, y, 11, 0, 7); K.fill(); });
      drawHero(K, Math.round(hx + shake), Math.round(hy - 14), wk().hero || (dark ? 'vp' : 'ro'), walking ? 'walk' : done ? 'cheer' : 'idle', walking ? Math.floor(performance.now() / 100) % 4 : Math.floor(t / 6), face < 0);
    };
    const boo = () => {
      if (!dark) return;
      if (ghost === at && !booed) { booed = true; sfx.hero('gh'); setPrompt('Boo! Hee hee!', 'Boo! Hee hee! I am a friendly ghost.'); }
      else if (ghost !== at) booed = false;
    };
    const haunt = () => { // the ghost wanders one step at a time; the crypt creaks now and then
      ghostT++;
      if (ghostT >= 14) { const ways = [0, 1, 2, 3].map(d => step(ghost, d)).filter(n => n >= 0); let n = ways[rnd(ways.length)]; if (n === ghostFrom && ways.length > 1) n = ways.find(w => w !== ghostFrom); ghostFrom = ghost; ghost = n; ghostT = 0; ghostWhen = performance.now(); boo(); }
      if (t % 75 === 40) { if (rnd(2)) sfx.creak(); else sfx.mon(rnd(2) ? 'owl' : 'bat'); }
    };
    const arrive = c => {
      at = c; trail.add(c); hint = hint.filter(h => h !== c);
      if (petals.delete(c)) { got++; sfx.ping(6 + got * 2); }
      boo();
      if (c === key && !hasKey) { hasKey = true; hint = []; sfx.piece(); setPrompt('You found the key! Now find the ' + (dark ? 'door.' : 'flower.'), 'You found the key! Now walk to the ' + (dark ? 'door.' : 'flower.')); }
      if (c === goal) {
        if (hasKey) { done = true; const goalName = dark ? 'the way out' : 'the flower'; win(cv, got ? 'You found ' + goalName + ', and ' + got + ' ' + (dark ? got === 1 ? 'candy' : 'candies' : got === 1 ? 'petal' : 'petals') : 'You found ' + goalName); }
        else setPrompt('Find the key first!', (dark ? 'The door' : 'The flower') + ' is locked. Find the key first.');
      }
    };
    const walk = list => { cells = list.slice(); walking = true; idle = 0; t0 = performance.now(); nextLeg(); };
    const nextLeg = () => {
      if (!cells.length || done) {
        walking = false;
        if (pending !== null) { const d = pending; pending = null; move(d); } // an arrow tapped mid-step happens next
        return;
      }
      leg = cells.shift(); face = (leg % cols) < (at % cols) ? -1 : (leg % cols) > (at % cols) ? 1 : face;
    };
    let frames = 0;
    const frame = () => {
      if (tok !== cur.tok || !cv.parentNode) return;
      if (walking && performance.now() - t0 >= STEP) { t0 += STEP; if (performance.now() - t0 > STEP) t0 = performance.now(); sfx.step(); arrive(leg); nextLeg(); }
      if (walking || !(++frames % 3)) draw();
      requestAnimationFrame(frame);
    };
    const bump = () => { bumps++; flash = 8; sfx.soft(); if (bumps >= 6) showHint(); };
    const showHint = () => { bumps = 0; hint = path(at, hasKey ? goal : key).slice(0, 3); };
    const move = d => { if (done || cur.locked) return; if (walking) { pending = d; return; } const n = step(at, d); if (n < 0) { bump(); return; } if (d === 3) face = -1; if (d === 1) face = 1; walk([n]); };
    cv.onclick = e => {
      if (walking || done || cur.locked) return;
      const rc = cv.getBoundingClientRect(), x = Math.floor(((e.clientX - rc.left) / rc.width * W0 - 2) / C), y = Math.floor(((e.clientY - rc.top) / rc.height * H0 - 2) / C);
      if (x < 0 || y < 0 || x >= cols || y >= rows) return;
      const to = y * cols + x; if (to === at) return;
      const way = path(at, to), straight = way.every(c => c % cols === at % cols) || way.every(c => Math.floor(c / cols) === Math.floor(at / cols));
      if (straight || way.length <= 3) walk(way); else bump();
    };
    cv.route = () => path(at, hasKey ? goal : key); // used by the tests
    stage().append(box);
    if (dark) { sfx.creak(); setPrompt(hasKey ? 'Find the way out of the crypt!' : 'Find the key, then the door!', hasKey ? 'Take your lantern through the spooky crypt and find the door.' : 'Find the key in the crypt, then walk to the door.'); }
    else setPrompt(hasKey ? 'Walk to the flower!' : 'Find the key, then the flower!', hasKey ? 'Help me through the hedge maze. Walk to the flower.' : 'Find the key in the maze, then walk to the flower.');
    size(); draw(); requestAnimationFrame(() => { size(); frame(); });
    const timer = setInterval(() => {
      if (tok !== cur.tok || !cv.parentNode) { clearInterval(timer); removeEventListener('resize', size); return; }
      t++; if (flash > 0) flash -= 2; if (dark && !done) haunt(); if (!walking && !done && ++idle > 100) { idle = 0; showHint(); }
    }, 120);
    addEventListener('resize', size);
  }
};
