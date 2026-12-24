// Manor puzzles (castle themed). Same contract as Sparkle: { w, make(L, tok) }.
// pattern, oddOneOut, clock, add2, minus2, sight, plus the three boss questions.
import { HX, cur } from './sparkle.js';
import { maze } from './maze.js';
import { kid } from '../save.js';
import { sunny } from '../world.js';
const { el, rnd, pick, shuffle, sleep, setPrompt, slip, win, stage, say, sfx, burst, fresh, NW, numChoices, tokCls, SND, SIGHT } = HX;

const $ = s => document.querySelector(s);
const numWord = n => { if (n >= 100) return 'one hundred' + (n > 100 ? ' ' + numWord(n - 100) : ''); if (n <= 20) return NW[n]; const T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'], t = Math.floor(n / 10), o = n % 10; return T[t] + (o ? ' ' + NW[o] : ''); };

/* ---------- shapes for patterns ---------- */
const COLORS = ['#e0364f', '#3a7ad0', '#ffd25a', '#3fb86a', '#a05ae0', '#ff8a3a'];
const SHAPES = ['circle', 'star', 'square', 'moon'];
function shapeEl(shape, color, size) {
  const e = el('span', 'pshape ' + shape); e.style.background = color; if (size) e.style.setProperty('--sz', size); return e;
}
const sameTok = (a, b) => a.shape === b.shape && a.color === b.color;
const tokEl = t => shapeEl(t.shape, t.color);
const NAME = { '#e0364f': 'red', '#3a7ad0': 'blue', '#ffd25a': 'yellow', '#3fb86a': 'green', '#a05ae0': 'purple', '#ff8a3a': 'orange' };

function distinctToks(n, byShape) {
  const cs = shuffle(COLORS), ss = shuffle(SHAPES), out = [];
  for (let i = 0; i < n; i++) out.push({ shape: byShape ? ss[i] : 'circle', color: cs[i] });
  return out;
}

const pattern = {
  w: 'math', make(L, tok) {
    let seq, answer, opts, prompt = 'What comes next?';
    if (L >= 5 && Math.random() < 0.4) { // growing pattern: 1, 2, 3 ... then what?
      const t = { shape: pick(SHAPES), color: pick(COLORS) }, start = pick([1, 2]), n = 3;
      seq = []; for (let i = 0; i < n; i++) seq.push({ grow: start + i, t });
      const next = start + n;
      stage().append(el('div', 'patrow'));
      const row = stage().lastChild;
      seq.forEach(s => { const g = el('div', 'pgroup'); for (let i = 0; i < s.grow; i++) g.appendChild(tokEl(s.t)); row.appendChild(g); });
      row.appendChild(el('div', 'pgroup q', '?'));
      const ch = el('div', 'choices');
      numChoices(next, 1, 9, 3).forEach(k => { const b = el('button', 'choice'); const g = el('div', 'pgroup'); for (let i = 0; i < k; i++) g.appendChild(tokEl(t)); b.appendChild(g); if (k === next) b.dataset.ok = '1'; b.setAttribute('aria-label', NW[k]); b.onclick = () => { if (cur.locked) return; if (k === next) win(b, 'It grows by one. ' + NW[k]); else slip(b); }; ch.appendChild(b); });
      stage().append(ch); setPrompt('How many come next?', 'The pattern grows. How many come next?'); return;
    }
    if (L >= 6) { // number patterns
      const kind = pick(['add', 'add', 'sub', 'dbl']); let a, st, seq6 = [];
      if (kind === 'dbl') { a = pick([1, 2, 3]); for (let i = 0; i < 5; i++) seq6.push(a * Math.pow(2, i)); }
      else { st = pick([2, 3, 4, 5, 10]); a = kind === 'add' ? 1 + rnd(20) : 40 + rnd(30); for (let i = 0; i < 5; i++) seq6.push(kind === 'add' ? a + st * i : a - st * i); }
      const ans = seq6[4], row = el('div', 'patrow'); seq6.slice(0, 4).forEach(n => row.appendChild(el('div', 'pgroup num', String(n)))); row.appendChild(el('div', 'pgroup q', '?'));
      const ch = el('div', 'choices'), step = seq6[1] - seq6[0];
      const set = new Set([ans]); [ans + 1, ans - 1, ans + 10, ans - 10, ans + 2, ans - 2, ans * 2].forEach(v => { if (set.size < 4 && v > 0) set.add(v); });
      shuffle([...set]).forEach(n => { const b = el('button', 'choice num', String(n)); if (n === ans) b.dataset.ok = '1'; b.onclick = () => { if (cur.locked) return; if (n === ans) win(b, 'Yes! ' + numWord(ans)); else slip(b); }; ch.appendChild(b); });
      stage().append(row, ch); setPrompt('What number comes next?', 'Find the rule. What number comes next?'); return;
    }
    let unit;
    const byShape = L >= 3 && Math.random() < 0.5;
    if (L <= 2) { const [a, b] = distinctToks(2, false); unit = [a, b]; }
    else if (L <= 4) { const [a, b] = distinctToks(2, byShape); unit = pick([[a, b], [a, a, b], [a, b, b]]); }
    else { const [a, b, c] = distinctToks(3, byShape); unit = pick([[a, b, c], [a, a, b, c], [a, b, a, c]]); }
    const reps = L <= 2 ? 2 : 2, show = unit.length * reps + (L <= 2 ? 1 : (unit.length === 2 ? 1 : 0));
    seq = []; for (let i = 0; i < show; i++) seq.push(unit[i % unit.length]);
    answer = unit[show % unit.length];
    const pool = []; unit.forEach(u => { if (!pool.some(p => sameTok(p, u))) pool.push(u); });
    opts = pool.slice(); const nOpt = L >= 3 ? 4 : 3;
    while (opts.length < nOpt) { const x = { shape: byShape || L >= 5 ? pick(SHAPES) : 'circle', color: pick(COLORS) }; if (!opts.some(p => sameTok(p, x))) opts.push(x); }
    opts = shuffle(opts);
    const row = el('div', 'patrow'); seq.forEach(s => { const g = el('div', 'pgroup'); g.appendChild(tokEl(s)); row.appendChild(g); }); row.appendChild(el('div', 'pgroup q', '?'));
    const ch = el('div', 'choices');
    opts.forEach(o => { const b = el('button', 'choice'); b.appendChild(tokEl(o)); const ok = sameTok(o, answer); if (ok) b.dataset.ok = '1'; b.setAttribute('aria-label', NAME[o.color] + ' ' + o.shape); b.onclick = () => { if (cur.locked) return; if (ok) win(b, 'Yes, the pattern keeps going.'); else slip(b); }; ch.appendChild(b); });
    stage().append(row, ch);
    setPrompt(prompt, 'Look at the pattern. What comes next?');
  }
};

/* ---------- odd one out ---------- */
const ODD = [['🦇', '🕷️'], ['🌙', '⭐'], ['🎃', '👻'], ['🍎', '🍌'], ['🐱', '🐶'], ['🔑', '🔔'], ['🕯️', '🔮'], ['🍄', '🌹']];
function oddGame(L, pairs, prompt, spoken, fixed) {
  const n = L <= 2 ? 3 : L <= 4 ? 4 : L === 5 ? 6 : 8, pr = pick(fixed ? pairs : sunny() ? (L >= 6 ? SUN_SIMILAR : SUN_ODD) : (L >= 6 ? SIMILAR : pairs)), [same, diff] = Math.random() < 0.5 ? pr : [pr[1], pr[0]];
  const idx = rnd(n), ch = el('div', 'choices odd');
  for (let i = 0; i < n; i++) {
    const isOdd = i === idx, b = el('button', 'choice', isOdd ? diff : same);
    if (isOdd) b.dataset.ok = '1';
    b.onclick = () => { if (cur.locked) return; if (isOdd) win(b, 'That one is different!'); else slip(b); };
    ch.appendChild(b);
  }
  stage().append(ch); setPrompt(prompt, spoken || prompt);
}
const SIMILAR = [['\u{1F339}', '\u{1F337}'], ['\u{1F34E}', '\u{1F345}'], ['\u{1F319}', '\u{1F31B}'], ['\u{1F514}', '\u{1F6CE}\uFE0F'], ['\u{1F987}', '\u{1F989}'], ['\u2B50', '\u{1F31F}'], ['\u{1F383}', '\u{1F34A}']];
const SUN_ODD = [['\u{1F98B}', '\u{1F41D}'], ['\u2600\uFE0F', '\u2B50'], ['\u{1F338}', '\u{1F33B}'], ['\u{1F34E}', '\u{1F34C}'], ['\u{1F431}', '\u{1F436}'], ['\u{1F511}', '\u{1F514}'], ['\u{1F41E}', '\u{1F422}'], ['\u{1F353}', '\u{1F347}']];
const SUN_SIMILAR = [['\u{1F339}', '\u{1F337}'], ['\u{1F34E}', '\u{1F345}'], ['\u{1F338}', '\u{1F33A}'], ['\u{1F33B}', '\u{1F33C}'], ['\u{1F424}', '\u{1F425}'], ['\u2B50', '\u{1F31F}'], ['\u{1F353}', '\u{1F352}']];
const oddOneOut = { w: 'math', make(L) { oddGame(L, ODD, 'Which one is different?'); } };
const glasses = { w: 'math', make(L) { oddGame(5, [['🕶️', '👓'], ['👓', '🕶️']], 'Which glasses are different?', null, true); } };

/* ---------- clock ---------- */
function clockSvg(h, m) {
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6, num = [];
  for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; num.push('<text x="' + (50 + Math.sin(a) * 36).toFixed(1) + '" y="' + (54 - Math.cos(a) * 36).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#2a1a3a" font-family="Fredoka,sans-serif">' + i + '</text>'); }
  return '<svg viewBox="0 0 100 100" class="clk"><circle cx="50" cy="50" r="47" fill="#f6efd8" stroke="#c89a3a" stroke-width="5"/>' + num.join('') +
    '<line x1="50" y1="50" x2="' + (50 + Math.sin(ha * Math.PI / 180) * 21).toFixed(1) + '" y2="' + (50 - Math.cos(ha * Math.PI / 180) * 21).toFixed(1) + '" stroke="#5a1430" stroke-width="5" stroke-linecap="round"/>' +
    '<line x1="50" y1="50" x2="' + (50 + Math.sin(ma * Math.PI / 180) * 31).toFixed(1) + '" y2="' + (50 - Math.cos(ma * Math.PI / 180) * 31).toFixed(1) + '" stroke="#1f4a5a" stroke-width="3.5" stroke-linecap="round"/><circle cx="50" cy="50" r="3.5" fill="#c89a3a"/></svg>';
}
const fmt = (h, m) => h + ':' + (m < 10 ? '0' : '') + m;
const MW = { 5: 'five', 10: 'ten', 20: 'twenty', 25: 'twenty five' };
const sayTime = (h, m) => (m % 5 === 0 && m !== 0 && m !== 15 && m !== 30 && m !== 45) ? (m < 30 ? MW[m] + ' past ' + numWord(h) : MW[60 - m] + ' to ' + numWord(h % 12 + 1)) : m === 0 ? numWord(h) + " o'clock" : m === 30 ? 'half past ' + numWord(h) : m === 15 ? 'quarter past ' + numWord(h) : 'quarter to ' + numWord(h % 12 + 1);
const clock = {
  w: 'math', make(L, tok) {
    const mins = L <= 2 ? [0] : L <= 4 ? [0, 30] : L === 5 ? [0, 15, 30, 45] : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    const key = fresh(Array.from({ length: 12 }, (_, i) => i + 1).flatMap(h => mins.map(m => [h, m])), q => q[0] + ':' + q[1], 'clock' + L);
    const [h, m] = key; cur.last = fmt(h, m);
    const opts = [[h, m]];
    const tries = shuffle([...(L >= 6 && m % 5 === 0 ? [[Math.max(1, (m / 5) || 12), h * 5 % 60]] : []), [h % 12 + 1, m], [(h + 10) % 12 + 1, m], [h, m === 0 ? 30 : 0], [h, 30 - m < 0 ? 0 : 30], [(h + 1) % 12 + 1, m], [h, m === 45 ? 15 : 45]]);
    const nOpt = L >= 3 ? 4 : 3;
    tries.forEach(t => { if (opts.length < nOpt && !opts.some(o => o[0] === t[0] && o[1] === t[1])) opts.push(t); });
    const face = el('div', 'clockbox', clockSvg(h, m));
    const ch = el('div', 'choices');
    shuffle(opts).forEach(o => { const ok = o[0] === h && o[1] === m, b = el('button', 'choice time', fmt(o[0], o[1])); if (ok) b.dataset.ok = '1'; b.onclick = () => { if (cur.locked) return; if (ok) win(b, 'It is ' + sayTime(h, m) + '.'); else slip(b); }; ch.appendChild(b); });
    stage().append(face, ch);
    setPrompt('What time is it?', L <= 2 ? 'The short hand points to the hour. What time is it?' : 'What time is it?');
  }
};

/* ---------- two-digit math with ten frames ---------- */
function frames(n, color) {
  const box = el('div', 'tfs');
  for (let left = n; left > 0; left -= 10) {
    const f = el('div', 'tf'), c = Math.min(10, left);
    for (let i = 0; i < 10; i++) { const d = el('i', i < c ? 'on' : ''); if (i < c) d.style.background = color; f.appendChild(d); }
    box.appendChild(f);
  }
  return box;
}
const recentQ = [];
function twoDigit(plus) {
  return {
    w: 'math', make(L, tok) {
      let a, b, ans, k;
      for (let t = 0; t < 30; t++) {
        if (plus) { a = 10 + rnd(11); b = 1 + rnd(9); ans = a + b; }
        else { a = 11 + rnd(15); b = 1 + rnd(9); if (Math.random() < 0.5 && a % 10 >= b) b = (a % 10) + 1 > 9 ? 9 : (a % 10) + 1; ans = a - b; }
        k = a + (plus ? '+' : '-') + b; if (!recentQ.includes(k)) break;
      }
      recentQ.push(k); if (recentQ.length > 6) recentQ.shift();
      cur.last = k;
      const eq = el('div', 'small eqline', a + (plus ? ' + ' : ' \u2212 ') + b + ' = ?');
      const vis = el('div', 'tfrow'); vis.append(frames(a, '#ffd25a'), el('span', 'sym', plus ? '+' : '\u2212'), frames(b, plus ? '#7fe0ff' : '#ff9ac0'));
      const ch = el('div', 'choices far');
      numChoices(ans, 1, 40, 4).forEach(n => { const bt = el('button', 'choice num', String(n)); if (n === ans) bt.dataset.ok = '1'; bt.onclick = () => { if (cur.locked) return; if (n === ans) win(bt, numWord(a) + (plus ? ' plus ' : ' minus ') + numWord(b) + ' is ' + numWord(ans)); else slip(bt); }; ch.appendChild(bt); });
      stage().append(eq, vis, ch);
      setPrompt(plus ? 'How many altogether?' : 'How many are left?', numWord(a) + (plus ? ' plus ' : ' minus ') + numWord(b) + '. What is the answer?');
    }
  };
}

/* ---------- sight-word spelling ---------- */
function spellWord(word, pic, L, tok, prompt) {
  const toks = word.split(''), n = toks.length, abc = 'abcdefghijklmnopqrstuvwxyz'.split('').filter(c => !toks.includes(c.toLowerCase()));
  const tiles = shuffle([...toks, ...shuffle(abc).slice(0, 3)]);
  const card = el('button', 'wordcard' + (n >= 4 ? ' long' : ''), pic ? pic : toks.map(t => '<b class="' + tokCls(t) + '">' + t + '</b>').join(''));
  card.setAttribute('aria-label', 'Hear the word'); card.onclick = () => say(word, { rate: 0.75 });
  const slots = el('div', 'slots'); slots.style.setProperty('--n', n);
  const sl = toks.map(() => { const s = el('div', 'slot'); slots.appendChild(s); return s; });
  const tray = el('div', 'tray'); let pos = 0;
  tiles.forEach(l => {
    const b = el('button', 'tile ' + tokCls(l), l); b.dataset.l = l;
    b.onclick = async () => {
      if (cur.locked || pos >= n || b.disabled) return;
      if (l === toks[pos]) {
        const s = sl[pos]; s.textContent = l; s.classList.add(tokCls(l)); b.disabled = true; b.classList.remove('hint'); pos++; sfx.pop();
        const rc = s.getBoundingClientRect(); burst(rc.left + rc.width / 2, rc.top + rc.height / 2, 3, 0.3);
        if (pos === n) { cur.locked = true; await say(word, { rate: 0.8 }); if (tok !== cur.tok) return; cur.locked = false; win(card, ''); }
      } else { slip(b); if (cur.q && cur.q.wrong >= 2) { const nx = [...tray.children].find(x => !x.disabled && x.dataset.l === toks[pos]); if (nx) { nx.classList.add('hint'); nx.dataset.ok = '1'; } } }
    };
    tray.appendChild(b);
  });
  stage().append(card, slots, tray);
  setPrompt(prompt || 'Spell the word. Tap the letters in order.', 'Let us spell ' + word + '. Tap the first letter.');
}
const sight = { w: 'reading', make(L, tok) { const w = fresh(SIGHT.filter(s => s[1] <= 4 && s[0].length >= 2), s => s[0], 'sight'); cur.last = w[0]; spellWord(w[0].toLowerCase(), null, L, tok); } };
const bossSun = { w: 'reading', make(L, tok) { spellWord('sun', '<span class="bigemoji">\u2600\uFE0F</span>', L, tok, 'Spell SUN to bring back the sunglasses.'); } };

/* ---------- Very hard: skip counting, big sums, tricky words ---------- */
const near = (ans, lo, hi) => { const set = new Set([ans]); shuffle([ans + 1, ans - 1, ans + 10, ans - 10, ans + 2, ans - 2, ans + 5, ans - 5]).forEach(v => { if (set.size < 4 && v >= lo && v <= hi) set.add(v); }); return shuffle([...set]); };
function numberQuiz(make, far) {
  const recent = [];
  return { w: 'math', make() {
    let q = make(), tries = 0; while (cur.last != null && recent.includes(cur.last) && tries++ < 30) q = make();
    recent.push(cur.last); if (recent.length > 6) recent.shift();
    const ch = el('div', far ? 'choices far' : 'choices');
    near(q.ans, 0, 199).forEach(n => { const b = el('button', 'choice num', String(n)); if (n === q.ans) b.dataset.ok = '1'; b.onclick = () => { if (cur.locked) return; if (n === q.ans) win(b, q.say); else slip(b); }; ch.appendChild(b); });
    stage().append(el('div', 'small eqline', q.line), ch); setPrompt(q.prompt, q.spoken);
  } };
}
const skip = numberQuiz(() => { const st = pick([2, 3, 4, 5, 10]), a = st * (1 + rnd(4)), seq = [0, 1, 2, 3].map(i => a + st * i), ans = a + st * 4; cur.last = st + ':' + a; return { ans, line: seq.join(', ') + ', ?', prompt: 'Count by ' + numWord(st) + 's. What comes next?', spoken: 'Count by ' + numWord(st) + 's. What comes next?', say: 'Yes, ' + numWord(ans) }; });
const add3 = numberQuiz(() => { const a = 12 + rnd(50), b = 11 + rnd(Math.min(39, 98 - a)); cur.last = a + '+' + b; return { ans: a + b, line: a + ' + ' + b + ' = ?', prompt: 'What is the sum?', spoken: numWord(a) + ' plus ' + numWord(b) + '. What is the sum?', say: numWord(a) + ' plus ' + numWord(b) + ' is ' + numWord(a + b) }; }, true);
const minus3 = numberQuiz(() => { const a = 40 + rnd(60), b = 11 + rnd(a - 20); cur.last = a + '-' + b; return { ans: a - b, line: a + ' \u2212 ' + b + ' = ?', prompt: 'What is the difference?', spoken: numWord(a) + ' minus ' + numWord(b) + '. What is the answer?', say: numWord(a) + ' minus ' + numWord(b) + ' is ' + numWord(a - b) }; }, true);
const TRICKY = ['because', 'friend', 'people', 'enough', 'thought', 'through', 'laugh', 'whole', 'mother', 'father', 'sister', 'brother', 'castle', 'tonight', 'together', 'different', 'favorite', 'beautiful', 'monster', 'shadow'];
const sight2 = { w: 'reading', make(L, tok) { const w = fresh(TRICKY, x => x, 'tricky'); cur.last = w; spellWord(w, null, L, tok); } };

/* ---------- Sunny Kingdom finale: the princess's crown ---------- */
const bossCrown = { w: 'reading', make(L, tok) { const w = kid().diff === 'easy' ? 'sun' : 'crown'; spellWord(w, '<span class="bigemoji">' + (w === 'sun' ? '\u2600\uFE0F' : '\u{1F451}') + '</span>', L, tok, 'Spell ' + w.toUpperCase() + ' for the princess.'); } };
const crownSvg = (gem, pts) => '<svg viewBox="0 0 60 50" class="crown"><path d="' + (pts === 3 ? 'M6 42V10l14 16L30 6l10 20 14-16v32z' : 'M6 42V10l8 14 7-18 9 18 9-18 7 18 8-14v32z') + '" fill="#ffd25a" stroke="#c87a1a" stroke-width="3" stroke-linejoin="round"/><circle cx="30" cy="33" r="6" fill="' + gem + '"/></svg>';
const crowns = { w: 'math', make(L) {
  const n = L <= 2 ? 3 : L <= 4 ? 4 : 6, idx = rnd(n), [a, b] = shuffle(['#e0366f', '#2a80c8', '#2f9a4a']), byPoints = L >= 5 && Math.random() < 0.5;
  const ch = el('div', 'choices odd');
  for (let i = 0; i < n; i++) { const isOdd = i === idx, bt = el('button', 'choice', crownSvg(isOdd && !byPoints ? b : a, isOdd && byPoints ? 5 : 3)); if (isOdd) bt.dataset.ok = '1'; bt.setAttribute('aria-label', isOdd ? 'different crown' : 'crown'); bt.onclick = () => { if (cur.locked) return; if (isOdd) win(bt, 'That is the princess crown!'); else slip(bt); }; ch.appendChild(bt); }
  stage().append(ch); setPrompt('Which crown is different?', 'One crown is different. Which one is it?');
} };

/* ---------- secret riddles, one per room ---------- */
const RIDDLES = {
  1: ['I fly at night and sleep upside down. What am I?', '\u{1F987}', ['\u{1F41F}', '\u{1F436}']],
  2: ['I have pages and a cover, and I tell stories. What am I?', '\u{1F4D6}', ['\u{1F34E}', '\u{1FA91}']],
  3: ['You climb me to go up, but I never move. What am I?', '\u{1FA9C}', ['\u{1F388}', '\u{1F41F}']],
  4: ['I shine at night and change my shape. What am I?', '\u{1F319}', ['\u{1F333}', '\u{1F355}']],
  5: ['I have a face and hands, but I cannot wave. What am I?', '\u{1F550}', ['\u{1F431}', '\u{1F36A}']],
  6: ['I bubble in a pot and I am a magic drink. What am I?', '\u{1F9EA}', ['\u{1F9F8}', '\u{1F97E}']],
  7: ['I come up in the morning and make the day bright. What am I?', '\u2600\uFE0F', ['\u{1F319}', '\u2B50']]
};
const SUN_RIDDLES = {
  1: ['I am small and brown with a little cap, and squirrels love me. What am I?', '\u{1F330}', ['\u{1F41F}', '\u{1F697}']],
  2: ['I have pretty wings and I visit flowers. What am I?', '\u{1F98B}', ['\u{1F418}', '\u{1FA91}']],
  3: ['I am red with black spots. What am I?', '\u{1F41E}', ['\u{1F438}', '\u{1F34C}']],
  4: ['I float on the pond and go quack. What am I?', '\u{1F986}', ['\u{1F431}', '\u{1F41D}']],
  5: ['I am a horse with a horn. What am I?', '\u{1F984}', ['\u{1F437}', '\u{1F422}']],
  6: ['After the rain I paint the sky with colors. What am I?', '\u{1F308}', ['\u{1F332}', '\u{1F9C0}']],
  7: ['A queen or a princess wears me on her head. What am I?', '\u{1F451}', ['\u{1F45F}', '\u{1F366}']]
};
const riddles = {};
[...Object.entries(RIDDLES).map(([k, v]) => ['riddle' + k, v]), ...Object.entries(SUN_RIDDLES).map(([k, v]) => ['sriddle' + k, v])].forEach(([id, [q, ok, bad]]) => { riddles[id] = { w: 'reading', make() {
  const ch = el('div', 'choices');
  shuffle([ok, ...bad]).forEach(e => { const b = el('button', 'choice', e); if (e === ok) b.dataset.ok = '1'; b.onclick = () => { if (cur.locked) return; if (e === ok) win(b, 'Yes!'); else slip(b); }; ch.appendChild(b); });
  stage().append(ch); setPrompt(q, q);
} }; });

export const MANOR = { ...riddles, pattern, oddOneOut, glasses, clock, add2: twoDigit(true), minus2: twoDigit(false), sight, sight2, skip, add3, minus3, bossSun, bossCrown, crowns, maze };
