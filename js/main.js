// Boot, screen router and the title and hero-select screens.
import { R, W, bricks, glow, cobweb, fog, spr } from './render.js';
import { chibi, bat, HEROES, HERO_NAMES, drawHero } from './sprites.js';
import { buildRoom } from './rooms.js';
import { LEVELS } from './levels.js';
import { fitCanvas } from './engine.js';
import { startLevel, stopLevel, stats } from './game.js';
import { data, kid, save, resetLevel, levelState } from './save.js';
import { say, sfx, prefs, stopSay } from './audio.js';
import { S as sparkleS } from './puzzles/sparkle.js';

const $ = id => document.getElementById(id);
const screens = ['title', 'select', 'game'];
let current = '', timer = 0;
prefs.sound = data.sound !== false; prefs.voice = data.voice !== false;
sparkleS.seen = kid().seen;

const qs = new URLSearchParams(location.search);
if (['easy', 'medium', 'hard'].includes(qs.get('d'))) { kid().diff = qs.get('d'); save(); }

function show(name) {
  current = name; clearInterval(timer);
  screens.forEach(s => { $(s).hidden = s !== name; });
  if (name === 'title') { fitTitle(); drawTitle(0); let f = 0; timer = setInterval(() => drawTitle(++f), 450); }
  if (name === 'select') { fitSelect(); drawSelect(0); let f = 0; timer = setInterval(() => drawSelect(++f), 450); }
}

/* ---------- title ---------- */
const tcv = $('titleCv'), tK = tcv.getContext('2d');
let hall = null;
function fitTitle() { fitCanvas(tcv, $('titleWell')); }
function drawTitle(f) {
  hall = hall || buildRoom(LEVELS[0]);
  const r = R(tK); tK.imageSmoothingEnabled = false;
  tK.drawImage(hall, 0, 0, 256, 144, 0, 0, 256, 144);
  tK.fillStyle = 'rgba(8,4,16,0.35)'; tK.fillRect(0, 0, 256, 144);
  const heroes = ['gh', kid().hero || 'vp', 'wi'];
  drawHero(tK, 60, 82, 'gh', f, false); drawHero(tK, 128, 82, heroes[1] === 'gh' ? 'co' : heroes[1], f, false); drawHero(tK, 196, 82, 'wa', f, true);
  spr(tK, rr => bat(rr, 118, 56 + (f % 2) * 2, f));
  fog(tK, f * 3, 0);
  const g = tK.createLinearGradient(0, 0, 0, 144); g.addColorStop(0, 'rgba(8,4,16,0.0)'); g.addColorStop(1, 'rgba(8,4,16,0.35)'); tK.fillStyle = g; tK.fillRect(0, 0, 256, 144);
}
$('playBtn').onclick = () => { sfx.pop(); if (!kid().hero) { show('select'); } else play(); };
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
    r(x - 4, 52, 26, 6, '#3d3466'); r(x - 4, 52, 26, 1, '#6a5f99'); spr(C, rr => chibi(rr, x, 24, t, f));
  });
  $('heroName').textContent = HERO_NAMES[HEROES[picked]];
  [...$('selBtns').children].forEach((b, i) => b.classList.toggle('on', i === picked));
}
$('selBack').onclick = () => { sfx.pop(); show('title'); };
$('selGo').onclick = () => { sfx.pop(); kid().hero = HEROES[picked]; save(); play(); };

/* ---------- game ---------- */
function play() {
  show('game'); clearInterval(timer);
  startLevel(1, { onComplete, onHome: () => show('title') });
}
function onComplete(level) {
  $('doneTxt').textContent = 'You made the ' + level.item + ' and opened the door! More rooms are still being built. Come back soon!';
  $('done').hidden = false;
  say('Level complete! You made the ' + level.item + '! More rooms are coming soon.', { rate: 0.8 });
}
$('doneAgain').onclick = () => { sfx.pop(); $('done').hidden = true; resetLevel(1); play(); };
$('doneTitle').onclick = () => { sfx.pop(); $('done').hidden = true; show('title'); };

addEventListener('resize', () => { if (current === 'title') fitTitle(); if (current === 'select') fitSelect(); });
buildSelBtns();
show('title');
window.__lmm = { stats, kid, data };
