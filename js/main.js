// Boot, screen router and the title and hero-select screens.
import { R, W, bricks, glow, cobweb, fog, spr } from './render.js';
import { chibi, bat, HEROES, HERO_NAMES, drawHero } from './sprites.js';
import { buildRoom } from './rooms.js';
import { LEVELS } from './levels.js';
import { fitCanvas } from './engine.js';
import { startLevel, stopLevel, stats } from './game.js';
import { data, kid, save, resetLevel, levelState, addKid, switchKid, MAX_KIDS } from './save.js';
import { say, sfx, prefs, stopSay, setMusic, setTrack } from './audio.js';
import { paintIcons, ic } from './icons.js';
import { S as sparkleS } from './puzzles/sparkle.js';

const $ = id => document.getElementById(id);
const screens = ['title', 'who', 'settings', 'name', 'select', 'game'];
let current = '', timer = 0;
prefs.sound = data.sound !== false; prefs.music = data.music !== false; prefs.voice = data.voice !== false; prefs.track = data.track === 'waltz' ? 'waltz' : 'lullaby';
paintIcons();
sparkleS.seen = kid().seen;

const qs = new URLSearchParams(location.search);
if (['easy', 'medium', 'hard'].includes(qs.get('d'))) { kid().diff = qs.get('d'); save(); }

function show(name) {
  current = name; clearInterval(timer);
  screens.forEach(s => { $(s).hidden = s !== name; });
  if (name === 'title') { fitTitle(); drawTitle(0); let f = 0; timer = setInterval(() => drawTitle(++f), 450); }
  if (name === 'select') { fitSelect(); drawSelect(0); let f = 0; timer = setInterval(() => drawSelect(++f), 450); }
  if (name === 'select') picked = Math.max(0, HEROES.indexOf(kid().hero || 'vp'));
  if (name === 'who') buildWho();
  if (name === 'settings') paintSettings();
}

/* ---------- name entry ---------- */
let nameNext = 'title';
function openName(next) {
  nameNext = next; $('nameIn').value = kid().name || ''; show('name'); $('nameIn').focus();
  say('What is your name?', { rate: 0.85 });
}
function finishName() {
  const v = $('nameIn').value.trim().replace(/\s+/g, ' ');
  if (!v) { const e = $('nameIn'); e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); sfx.oops(); e.focus(); return; }
  $('nameIn').blur(); kid().name = v.charAt(0).toUpperCase() + v.slice(1); save(); sfx.chime();
  say('Nice to meet you, ' + kid().name + '!', { rate: 0.85 });
  if (nameNext === 'play') { if (kid().hero) play(); else show('select'); } else show(nameNext);
}
$('nameGo').onclick = finishName;
$('nameIn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); finishName(); } });
$('nameBack').onclick = () => { sfx.pop(); $('nameIn').blur(); show(kid().name ? (nameNext === 'settings' ? 'settings' : 'title') : 'title'); };

/* ---------- small hero portraits ---------- */
function portrait(cv, heroes) {
  const K = cv.getContext('2d'); K.clearRect(0, 0, cv.width, cv.height); K.imageSmoothingEnabled = false;
  heroes.forEach((t, i) => { const x = 6 + i * 32; spr(K, rr => chibi(rr, x, 16, t, 0)); });
}
function paintTitleIcons() {
  portrait($('whoCv'), [kid().hero || 'vp']);
  $('heroIc').width = 66; portrait($('heroIc'), ['wi', 'co']);
}

/* ---------- who is playing (two child profiles) ---------- */
function buildWho() {
  const box = $('whoCards'); box.innerHTML = '';
  data.kids.forEach((k, i) => {
    const b = document.createElement('button'); b.className = 'pcard' + (i === data.cur ? ' on' : ''); b.setAttribute('aria-label', 'Player ' + (i + 1));
    const c = document.createElement('canvas'); c.width = 30; c.height = 40; portrait(c, [k.hero || 'vp']);
    const n = document.createElement('span'); n.className = 'num'; n.textContent = k.name || String(i + 1);
    b.append(c, n);
    b.onclick = () => { sfx.pop(); switchKid(i); sparkleS.seen = kid().seen; paintTitleIcons(); if (!kid().name) openName('title'); else show(kid().hero ? 'title' : 'select'); };
    box.appendChild(b);
  });
  if (data.kids.length < MAX_KIDS) {
    const b = document.createElement('button'); b.className = 'pcard'; b.setAttribute('aria-label', 'New player'); b.innerHTML = ic('plus');
    b.onclick = () => { sfx.pop(); addKid(); sparkleS.seen = kid().seen; picked = 0; paintTitleIcons(); openName('select'); };
    box.appendChild(b);
  }
}
$('whoBtn').onclick = () => { sfx.pop(); show('who'); };
$('whoBack').onclick = () => { sfx.pop(); show('title'); };

/* ---------- settings ---------- */
function paintSettings() {
  document.querySelectorAll('#diffRow .diff').forEach(b => b.classList.toggle('on', b.dataset.d === kid().diff));
  $('nameLbl').textContent = kid().name || 'Name';
  document.querySelectorAll('#moreRow .trk').forEach(b => b.classList.toggle('on', b.dataset.t === prefs.track));
  document.querySelectorAll('#togRow .tog').forEach(b => {
    const on = prefs[b.dataset.k]; b.classList.toggle('off', !on); b.querySelector('.badge').innerHTML = ic(on ? 'check' : 'x');
  });
}
document.querySelectorAll('#diffRow .diff').forEach(b => b.onclick = () => { kid().diff = b.dataset.d; save(); sfx.chime(); say(b.getAttribute('aria-label'), { rate: 0.85 }); paintSettings(); });
document.querySelectorAll('#togRow .tog').forEach(b => b.onclick = () => {
  const k = b.dataset.k; prefs[k] = !prefs[k]; data[k] = prefs[k]; save();
  if (k === 'music') setMusic(prefs.music);
  if (prefs[k]) { if (k === 'sound') sfx.chime(); if (k === 'voice') say('Hello, little one!'); } else if (k === 'voice') stopSay();
  paintSettings();
});
document.querySelectorAll('#moreRow .trk').forEach(b => b.onclick = () => { prefs.track = b.dataset.t; data.track = prefs.track; save(); if (!prefs.music) { prefs.music = true; data.music = true; save(); } setMusic(true); setTrack(prefs.track); sfx.pop(); paintSettings(); });
$('nameBtn').onclick = () => { sfx.pop(); openName('settings'); };
$('gearBtn').onclick = () => { sfx.pop(); show('settings'); };
$('setBack').onclick = () => { sfx.pop(); show('title'); };

/* ---------- title ---------- */
const tcv = $('titleCv'), tK = tcv.getContext('2d');
let hall = null;
function fitTitle() { fitCanvas(tcv, $('titleWell')); }
function drawTitle(f) {
  if (f === 0) paintTitleIcons();
  hall = hall || buildRoom(LEVELS[0]);
  const r = R(tK); tK.imageSmoothingEnabled = false;
  tK.drawImage(hall, 0, 0, 256, 144, 0, 0, 256, 144);
  tK.fillStyle = 'rgba(8,4,16,0.35)'; tK.fillRect(0, 0, 256, 144);
  const heroes = ['gh', kid().hero || 'vp', 'wi'];
  drawHero(tK, 60, 82, 'gh', 'idle', f, false); drawHero(tK, 128, 82, heroes[1] === 'gh' ? 'co' : heroes[1], 'idle', f, false); drawHero(tK, 196, 82, 'wa', 'idle', f, true);
  spr(tK, rr => bat(rr, 118, 56 + (f % 2) * 2, f));
  fog(tK, f * 3, 0);
  const g = tK.createLinearGradient(0, 0, 0, 144); g.addColorStop(0, 'rgba(8,4,16,0.0)'); g.addColorStop(1, 'rgba(8,4,16,0.35)'); tK.fillStyle = g; tK.fillRect(0, 0, 256, 144);
}
$('playBtn').onclick = () => { sfx.pop(); if (!kid().name) openName('play'); else if (!kid().hero) show('select'); else play(); };
$('heroBtn').onclick = () => { sfx.pop(); show('select'); };

/* ---------- hero select ---------- */
const scv = $('selCv'), sK = scv.getContext('2d');
let picked = Math.max(0, HEROES.indexOf(kid().hero || 'vp'));
function fitSelect() {
  const s = Math.max(1, Math.floor(Math.min($('selWell').clientWidth / 256, $('selWell').clientHeight / 64)));
  scv.style.width = 256 * s + 'px'; scv.style.height = 64 * s + 'px';
  const b = $('selBtns'); b.style.width = 256 * s + 'px'; b.style.height = 64 * s + 'px';
}
function buildSelBtns() {
  const b = $('selBtns'); b.innerHTML = '';
  HEROES.forEach((t, i) => {
    const el = document.createElement('button'); el.setAttribute('aria-label', HERO_NAMES[t]);
    el.onclick = () => { picked = i; sfx.pop(); say(HERO_NAMES[t], { rate: 0.85 }); drawSelect(0); };
    b.appendChild(el);
  });
}
function drawSelect(f) {
  const C = sK, r = R(C); C.imageSmoothingEnabled = false;
  r(0, 0, 256, 64, '#16122a'); bricks(r, 256, 56, '#241e3e', '#2e2750', '#1c1834', '#302a54'); r(0, 56, 256, 8, '#120f22');
  HEROES.forEach((t, i) => {
    const x = 14 + i * 41;
    if (i === picked) { C.fillStyle = 'rgba(255,220,150,0.13)'; C.beginPath(); C.moveTo(x + 4, 0); C.lineTo(x + 14, 0); C.lineTo(x + 24, 56); C.lineTo(x - 6, 56); C.fill(); }
    r(x - 4, 52, 26, 6, '#3d3466'); r(x - 4, 52, 26, 1, '#6a5f99'); spr(C, rr => chibi(rr, x, 24, t, f, f % 2 ? { bob: 0 } : {}));
  });
  $('heroName').textContent = HERO_NAMES[HEROES[picked]];
  [...$('selBtns').children].forEach((b, i) => b.classList.toggle('on', i === picked));
}
$('selBack').onclick = () => { sfx.pop(); paintTitleIcons(); show('title'); };
$('selGo').onclick = () => { sfx.pop(); kid().hero = HEROES[picked]; save(); paintTitleIcons(); play(); };

/* ---------- game ---------- */
let lvlId = 1;
function play() {
  lvlId = kid().lvl || 1; if (!LEVELS.find(l => l.id === lvlId)) lvlId = 1;
  show('game'); clearInterval(timer);
  startLevel(lvlId, { onComplete, onHome: () => show('title') });
}
const nextLevel = () => LEVELS.find(l => l.id === lvlId + 1);
function onComplete(level) {
  const nx = nextLevel(), stars = levelState(level.id).stars || 1;
  $('rating').innerHTML = [1, 2, 3].map(i => '<span class="' + (i <= stars ? 'on' : '') + '">' + ic('star') + '</span>').join('');
  [0, 1, 2].forEach(i => { if (i < stars) setTimeout(() => sfx.ping(i * 3 + 4), 300 + i * 350); });
  $('doneTxt').textContent = 'You made the ' + level.item + ' and opened the door!' + (nx ? '' : ' More rooms are coming soon.');
  $('doneNext').classList.toggle('locked', !nx); $('doneAgain').classList.remove('nudge');
  $('done').hidden = false;
  say((stars === 3 ? 'Three stars! ' : stars === 2 ? 'Two stars! ' : 'One star! ') + 'You made the ' + level.item + '! ' + (nx ? 'Tap the big arrow for the next room, or the round arrows to play again with new puzzles.' : 'The next room is not ready yet. Tap the round arrows to play again with new puzzles.'), { rate: 0.8 });
}
$('doneAgain').onclick = () => { sfx.pop(); $('done').hidden = true; resetLevel(lvlId); play(); };
$('doneNext').onclick = () => {
  const nx = nextLevel(); sfx.pop();
  if (!nx) { say('The next room is not ready yet. Play this one again with new puzzles!', { rate: 0.8 }); $('doneAgain').classList.add('nudge'); return; }
  $('done').hidden = true; kid().lvl = nx.id; save(); play();
};
$('doneTitle').onclick = () => { sfx.pop(); $('done').hidden = true; show('title'); };

addEventListener('resize', () => { if (current === 'title') fitTitle(); if (current === 'select') fitSelect(); });
buildSelBtns();
show('title');
window.__lmm = { stats, kid, data };
