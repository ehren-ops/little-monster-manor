// Lists every sentence the narrator can say, per world, into tools/voice-lines.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
const lineKey = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); // same rule as js/clips.js
const sentences = t => String(t).match(/[^.!?]+[.!?]*/g) || [];
const load = f => import('data:text/javascript,' + encodeURIComponent(src(f).replace(/^import .*$/gm, '')));
const grab = (f, re) => { const m = src(f).match(re); if (!m) throw new Error('not found in ' + f + ': ' + re); return Function('return ' + m[1])(); };

const NW = grab('js/puzzles/sparkle.js', /const NW=(\[[^\]]*\])/);
const SND = grab('js/puzzles/sparkle.js', /const SND=(\{[^}]*\})/);
const HINT = grab('js/puzzles/sparkle.js', /const HINT=(\{[^}]*\})/);
const WORDS = grab('js/puzzles/sparkle.js', /const WORDLIST=(\[[\s\S]*?\])\s*;/);
const words = WORDS.map(w => ({ word: w[1].split('.').join(''), t: w[1].split('.') }));
const list = (f, name) => grab(f, new RegExp('const ' + name + '=(\\[[\\s\\S]*?\\])\\s*;'));
const PICS = list('js/puzzles/sparkle.js', 'PICS0'), SIGHT = list('js/puzzles/sparkle.js', 'SIGHT'), TRICKY = grab('js/puzzles/manor.js', /const TRICKY = (\[[^\]]*\])/);
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const num = n => n <= 20 ? NW[n] : n === 100 ? 'one hundred' : TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + NW[n % 10] : '');
const { ITEMS } = await load('js/pieces.js');
const { LEVELS } = await load('js/levels.js');

const common = [];
const add = (...x) => common.push(...x);
NW.forEach(n => add(n + '.', 'Give me ' + n, 'I need ' + n + '.', 'Find the group with ' + n + '.', 'Please give me ' + n + ' on the plate.', 'Take away ' + n + '.'));
for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) { add(NW[a] + ' and ' + NW[b] + '.', NW[a] + ' plus ' + NW[b] + '.'); if (b <= a) add(NW[a] + ' minus ' + NW[b] + '.'); }
Object.values(SND).forEach(s => add(s + '.', 'Which one starts with ' + s + '?', 'Which one ends with ' + s + '?'));
words.forEach(w => { add(w.word + '.', 'Let us spell ' + w.word + '.'); w.t.forEach((t, i) => { const s = SND[t] || t; add(s + ', ' + w.word + '.'); if (i === w.t.length - 1) add(s + ' at the end, ' + w.word + '.'); }); });
Object.entries(HINT).forEach(([w, h]) => add(w + '.', h + '.'));
// numbers, sums, clock times and the tricky words
for (let n = 0; n <= 100; n++) add(num(n) + '.', 'Yes, ' + num(n) + '.');
add('plus.', 'minus.', 'is.', 'and.', 'makes.', 'leaves.', 'take away.', 'What is the answer?', 'What is the sum?', 'What is the difference?', 'Yes, the pattern keeps going.');
['two', 'three', 'four', 'five', 'ten'].forEach(n => add('Count by ' + n + 's.'));
for (let n = 1; n <= 20; n++) add('You gave me ' + NW[n] + '.');
for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) { add(NW[a] + ' and ' + NW[b] + ' makes ' + NW[a + b] + '.'); if (b < a) add(NW[a] + ' take away ' + NW[b] + ' leaves ' + NW[a - b] + '.'); }
for (let a = 1; a <= 5; a++) add(NW.slice(1, a + 1).join(', ') + '.');
for (let h = 1; h <= 12; h++) { const H = NW[h], next = NW[h % 12 + 1]; add('It is ' + H + " o'clock.", 'It is half past ' + H + '.', 'It is quarter past ' + H + '.', 'It is quarter to ' + next + '.'); ['five', 'ten', 'twenty', 'twenty five'].forEach(m => add('It is ' + m + ' past ' + H + '.', 'It is ' + m + ' to ' + next + '.')); }
for (const w of [...SIGHT.map(s => s[0].toLowerCase()), ...TRICKY]) add(w + '.', 'Let us spell ' + w + '.');
PICS.forEach(p => add(p[2] + '.', (SND[p[0]] || p[0]) + ', ' + p[2] + '.'));
add('Tap them to pop them away.', 'Tap the first letter.', 'Yes!', 'It grows by one.', 'That is the princess crown!');
for (let a = 1; a <= 16; a++) add(NW.slice(a, a + 5).join(', ') + '.');
for (let a = 11; a <= 20; a++) for (let b = 1; b <= 10; b++) add(NW[a] + ' take away ' + NW[b] + ' leaves ' + NW[a - b] + '.');
// every plain sentence written out in the code
for (const f of ['js/main.js', 'js/game.js', 'js/update.js', 'js/puzzles/core.js', 'js/puzzles/sparkle.js', 'js/puzzles/manor.js', 'js/puzzles/maze.js', 'js/reactions.js', 'js/sprites.js', 'js/sprites-sunny.js']) {
  for (const m of src(f).matchAll(/'((?:[^'\\\n]|\\.){2,200})'|"((?:[^"\\\n]|\\.){4,200})"/g)) {
    const t = (m[1] || m[2]).replace(/\\'/g, "'");
    if (/^[A-Z][^<>{}=#$]*[.!?]\s*$/.test(t)) add(...sentences(t));
  }
}
add('The door is open!', 'The way is open!', 'Dark Manor!', 'Sunny Kingdom!', 'Which one is different?', 'You found a secret!', 'You found every secret!', 'Well done!', 'Three stars!', 'Two stars!', 'One star!', 'Nice to meet you!', 'Hello!', 'Congratulations!', 'Thank you!', 'Five!', 'You caught all the fireflies!', 'You caught all the butterflies!');
const { HERO_NAMES } = await load('js/sprites.js').catch(() => ({ HERO_NAMES: {} }));
Object.values(HERO_NAMES).forEach(n => add(n + '.'));

const out = {};
for (const world of ['dark', 'sunny']) {
  const lv = world === 'dark' ? LEVELS : LEVELS.map(l => l); const list = [...common];
  const text = src(world === 'dark' ? 'js/levels.js' : 'js/levels-sunny.js');
  for (const m of text.matchAll(/\b(story|intro|mid|thanks|clue|name|item|line|say):\s*('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")/g)) list.push(...sentences(Function('return ' + m[2])()));
  for (const [k, parts] of Object.entries(ITEMS)) if (k[0] === world[0]) parts.forEach(p => list.push('You found the ' + p.name + '!'));
  lv.forEach((l, i) => { const k = world[0] + (i + 1); if (ITEMS[k]) { const item = (text.match(/item:\s*'([^']+)'/g) || [])[i]; if (item) { const n = item.split("'")[1]; list.push('You made the ' + n + '!', 'Find the glowing things to make the ' + n + ', or say hello to the guard for a quick pass with one star.'); } } });
  const seen = new Map();
  for (const l of list) for (const s of sentences(l)) { const k = lineKey(s); if (k && !seen.has(k)) seen.set(k, s.trim()); }
  out[world] = [...seen.values()];
}
fs.writeFileSync(path.join(root, 'tools/voice-lines.json'), JSON.stringify(out, null, 1) + '\n');
for (const w of Object.keys(out)) console.log(w, out[w].length, 'sentences,', out[w].join('').length, 'characters');
