// Boot, screen router and the title and hero-select screens.
import { R, W, bricks, glow, cobweb, fog, spr } from './render.js';
import { chibi, bat, HEROES, HERO_NAMES, drawHero, drawMon } from './sprites.js';
import { buildRoom } from './rooms.js';
import { LEVELS } from './levels.js';
import { fitCanvas } from './engine.js';
import { startLevel, stopLevel, stats, debugState } from './game.js';
import { data, kid, save, resetLevel, levelState, addKid, switchKid, MAX_KIDS } from './save.js';
import { say, sfx, prefs, stopSay, setMusic, setTrack } from './audio.js';
import { paintIcons, ic } from './icons.js';
import { watchForUpdates } from './update.js';
import { S as sparkleS } from './puzzles/sparkle.js';

const $ = id => document.getElementById(id);
const screens = ['title', 'who', 'settings', 'name', 'select', 'game'];
let current = '', timer = 0;
prefs.sound = data.sound !== false; prefs.music = data.music !== false; prefs.voice = data.voice === true; const TRACKS_OK = ['lullaby', 'waltz', 'calm', 'sunshine'];
if (!TRACKS_OK.includes(data.track)) data.track = 'waltz';
prefs.world = data.world === 'sunny' ? 'sunny' : 'dark';
prefs.track = prefs.world === 'sunny' ? 'sunshine' : data.track; // the Sunny Kingdom always plays its own tune
paintIcons();
sparkleS.seen = kid().seen;

const qs = new URLSearchParams(location.search);
if (['easy', 'medium', 'hard', 'expert'].includes(qs.get('d'))) { kid().diff = qs.get('d'); save(); }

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
    b.onclick = () => { sfx.pop(); switchKid(i); sparkleS.seen = kid().seen; paintTitleIcons(); show(kid().hero ? 'title' : 'select'); };
    box.appendChild(b);
  });
  if (data.kids.length < MAX_KIDS) {
    const b = document.createElement('button'); b.className = 'pcard'; b.setAttribute('aria-label', 'New player'); b.innerHTML = ic('plus');
    b.onclick = () => { sfx.pop(); addKid(); sparkleS.seen = kid().seen; picked = 0; paintTitleIcons(); show('select'); };
    box.appendChild(b);
  }
}
$('whoBtn').onclick = () => { sfx.pop(); show('who'); };
$('whoBack').onclick = () => { sfx.pop(); show('title'); };

/* ---------- settings ---------- */
function paintSettings() {
  document.querySelectorAll('#diffRow .diff').forEach(b => b.classList.toggle('on', b.dataset.d === kid().diff));
  $('nameLbl').textContent = kid().name || 'Name';
  document.querySelectorAll('#trkSeg button').forEach(b => { const on = b.dataset.t === prefs.track; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  $('trkSeg').classList.toggle('sunlock', prefs.world === 'sunny');
  $('worldDark').classList.toggle('on', prefs.world !== 'sunny'); $('worldSunny').classList.toggle('on', prefs.world === 'sunny');
  document.querySelectorAll('#settings .tog').forEach(b => {
    const on = !!prefs[b.dataset.k]; b.classList.toggle('on', on); b.setAttribute('aria-checked', on);
  });
}
document.querySelectorAll('#diffRow .diff').forEach(b => b.onclick = () => { kid().diff = b.dataset.d; save(); sfx.chime(); say(b.getAttribute('aria-label'), { rate: 0.85 }); paintSettings(); });
document.querySelectorAll('#settings .tog').forEach(b => b.onclick = () => {
  const k = b.dataset.k; prefs[k] = !prefs[k]; data[k] = prefs[k]; save();
  if (k === 'music') setMusic(prefs.music);
  if (prefs[k]) { if (k === 'sound') sfx.chime(); if (k === 'voice') say('Hello, little one!'); } else if (k === 'voice') stopSay();
  paintSettings();
});
document.querySelectorAll('#trkSeg button').forEach(b => b.onclick = () => {
  if (prefs.world === 'sunny') { sfx.pop(); return; } // the Sunny Kingdom keeps its own music
  data.track = prefs.track = b.dataset.t; data.music = prefs.music = true; save(); setMusic(true); setTrack(prefs.track); sfx.pop(); paintSettings();
});
// Picking a world swaps the music: Sunny Kingdom plays "sunshine", Dark Manor goes back to the player's own choice.
function chooseWorld(w) {
  data.world = prefs.world = w; prefs.track = w === 'sunny' ? 'sunshine' : data.track; save(); setTrack(prefs.track); sfx.pop(); paintSettings();
}
$('worldDark').onclick = () => chooseWorld('dark');
$('worldSunny').onclick = () => chooseWorld('sunny'); // the button is switched off until the Sunny Kingdom is built
$('nameBtn').onclick = () => { sfx.pop(); openName('settings'); };
$('gearBtn').onclick = () => { sfx.pop(); show('settings'); };
$('sparkLink').addEventListener('click', () => sfx.pop());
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
// A name saved in Sparkle Candy Kingdom (same site) comes along, so children are not asked twice.
function importName() {
  if (kid().name) return;
  try { const o = JSON.parse(localStorage.getItem('sparkle-candy-kingdom-v4') || '{}'); const n = String(o.name || '').trim().slice(0, 12); if (n) { kid().name = n.charAt(0).toUpperCase() + n.slice(1); save(); } } catch (e) { /* none */ }
}
importName();
$('playBtn').onclick = () => { sfx.pop(); importName(); if (!kid().hero) show('select'); else if (!kid().name) openName('play'); else play(); };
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
    el.onclick = () => { picked = i; sfx.hero(t); say(HERO_NAMES[t], { rate: 0.85 }); drawSelect(0); };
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
$('selGo').onclick = () => { sfx.pop(); kid().hero = HEROES[picked]; save(); paintTitleIcons(); importName(); if (!kid().name) openName('play'); else play(); };

/* ---------- game ---------- */
let lvlId = 1;
function play() {
  lvlId = kid().lvl || 1; if (!LEVELS.find(l => l.id === lvlId)) lvlId = 1;
  show('game'); clearInterval(timer);
  startLevel(lvlId, { onComplete, onEnding, onHome: () => show('title') });
}
const nextLevel = () => LEVELS.find(l => l.id === lvlId + 1);
function onComplete(level) {
  const nx = nextLevel(), stars = levelState(level.id).stars || 1;
  $('rating').innerHTML = [1, 2, 3].map(i => '<span class="' + (i <= stars ? 'on' : '') + '">' + ic('star') + '</span>').join('');
  [0, 1, 2].forEach(i => { if (i < stars) setTimeout(() => sfx.ping(i * 3 + 4), 300 + i * 350); });
  $('doneTxt').textContent = (kid().name ? 'Congratulations, ' + kid().name + '! ' : '') + 'You made the ' + level.item + ' and found the way on!' + (levelState(level.id).quick && stars === 1 ? ' (Quick pass. Play again to find every piece and earn more stars.)' : '') + ' Secrets found: ' + Object.keys(kid().eggs || {}).length + ' of 7.' + (nx ? '' : ' More rooms are coming soon.');
  $('doneNext').classList.toggle('locked', !nx); $('doneAgain').classList.remove('nudge');
  $('done').hidden = false;
  say((kid().name ? 'Congratulations, ' + kid().name + '! ' : '') + (stars === 3 ? 'Three stars! ' : stars === 2 ? 'Two stars! ' : 'One star! ') + 'You made the ' + level.item + '! ' + (nx ? 'Tap the big arrow for the next room, or the round arrows to play again with new puzzles.' : 'The next room is not ready yet. Tap the round arrows to play again with new puzzles.'), { rate: 0.8 });
}
$('doneAgain').onclick = () => { sfx.pop(); $('done').hidden = true; resetLevel(lvlId); play(); };
$('doneNext').onclick = () => {
  const nx = nextLevel(); sfx.pop();
  if (!nx) { say('The next room is not ready yet. Play this one again with new puzzles!', { rate: 0.8 }); $('doneAgain').classList.add('nudge'); return; }
  $('done').hidden = true; kid().lvl = nx.id; save(); play();
};
/* ---------- the ending: sunrise, then everyone waves ---------- */
let endRaf = 0, endT = 0, endOn = false;
const endHops = {};
const END_LINES = {
  vp: ['Squeak! I love my bat friends!', 'Eek! We did it!'], wi: ['Hee hee hee! Abracadabra!', 'Look, I can cackle!'], gh: ['Woooo! Boo! Just kidding!', 'I can float right through walls!'],
  co: ['One! Two! Three! I love counting!', 'Bleh! Hello, friend!'], fr: ['Zap! Hello, friend!', 'Frankie is happy!'], wa: ['Poof! Magic time!', 'Hocus pocus, we did it!'],
  bat: ['Flap flap! Squeak!', 'Wheee! I can fly!'], worm: ['Wiggle wiggle! Boing!', 'Hello from the bookshelf!'], knight: ['Clank clank! At your service!', 'A brave knight says hooray!'],
  gargoyle: ['Rooar! I am a friendly rock!', 'Hee hee, I can wiggle my wings!'], owl: ['Hoo hoo! Who is that? You!', 'Hoo! What a good night!'], skeleton: ['Rattle rattle! I am so bony!', 'I have a funny bone!'],
  dracula: ['Ha ha ha! My glasses look great!', 'Thank you for finding my sunglasses!']
};
const endTap = ev => {
  if (!endOn) return;
  const cv = $('endCv'), rc = cv.getBoundingClientRect(), sc = Math.max(rc.width / 256, rc.height / 144);
  const ox = (rc.width - 256 * sc) / 2, oy = (rc.height - 144 * sc) / 2;
  const px = (ev.clientX - rc.left - ox) / sc, py = (ev.clientY - rc.top - oy) / sc;
  const boxes = [['dracula', 'd', 108, 8, 40, 46], ...['bat', 'worm', 'knight', 'gargoyle', 'owl', 'skeleton'].map((m, i) => [m, 'm' + i, 44 + i * 40 - 15, 40 + (m === 'bat' || m === 'gargoyle' ? -16 : 0), 30, 44]), ...HEROES.map((h, i) => [h, 'h' + i, 24 + i * 40 - 11, 66, 22, 38])];
  const hit = boxes.find(b => px >= b[2] && px <= b[2] + b[4] && py >= b[3] && py <= b[3] + b[5]);
  if (!hit) return;
  const [id, key, bx, by, bw] = hit;
  endHops[key] = endT;
  if (HEROES.includes(id)) sfx.hero(id); else sfx.mon(id);
  const n = (endHops[key + 'n'] = ((endHops[key + 'n'] || 0) + 1)), lines = END_LINES[id], line = lines[(n - 1) % lines.length];
  const bub = $('endBubble'); bub.textContent = line; const below = key === 'd'; bub.style.left = Math.max(rc.width * 0.22, Math.min(rc.width * 0.78, ox + (bx + bw / 2) * sc)) + 'px'; bub.style.top = (oy + (below ? by + 50 : by) * sc) + 'px'; bub.style.transform = below ? 'translate(-50%,0)' : '';
  bub.classList.remove('show'); void bub.offsetWidth; bub.classList.add('show');
  clearTimeout(endTap.h); endTap.h = setTimeout(() => bub.classList.remove('show'), 2600);
  say(line, { rate: 0.85 });
};
$('endCv').addEventListener('click', endTap);
const hopOf = key => { const s = endHops[key]; if (s == null) return 0; const d = endT - s; return d > 28 ? 0 : -Math.round(Math.abs(Math.sin(d / 28 * Math.PI * 2)) * 9); };
function onEnding(level) {
  const stars = levelState(level.id).stars || 1;
  const cv = $('endCv'), E = cv.getContext('2d'); E.imageSmoothingEnabled = false;
  $('ending').hidden = false; $('endText').classList.remove('show'); $('endHint').classList.remove('show'); $('endBubble').classList.remove('show'); Object.keys(endHops).forEach(k => delete endHops[k]);
  const all = Object.keys(kid().eggs || {}).length >= 7, nm = kid().name || 'little one';
  if (all) kid().golden = true; save();
  $('endTitle').textContent = all ? 'The Secret Ending!' : 'The sun is up!';
  $('endSub').textContent = all ? 'You found every secret, ' + nm + '! Grandpa Dracula gives you the Golden Sunglasses and names you Guardian of the Manor.' : 'Thank you for playing, ' + nm + '! Grandpa Dracula has his sunglasses. (Secrets found: ' + Object.keys(kid().eggs || {}).length + ' of 7. Can you find them all?)';
  say(all ? 'You found every secret, ' + nm + '! You are the Guardian of the Manor!' : 'The sun is up! Thank you for playing, ' + nm + '. Grandpa Dracula has his sunglasses!', { rate: 0.8 });
  let t = 0; endOn = true; sfx.fanfare();
  const r = R(E), mons = ['bat', 'worm', 'knight', 'gargoyle', 'owl', 'skeleton'];
  cancelAnimationFrame(endRaf);
  const draw = () => {
    t++; endT = t; const p = Math.min(1, t / 420);
    const g = E.createLinearGradient(0, 0, 0, 144);
    const mix = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * p));
    g.addColorStop(0, 'rgb(' + mix([14, 12, 36], [90, 150, 220]).join(',') + ')'); g.addColorStop(1, 'rgb(' + mix([42, 36, 80], [255, 190, 120]).join(',') + ')');
    E.fillStyle = g; E.fillRect(0, 0, 256, 144);
    const sy = 112 - p * 62; glow(E, 128, sy, 40, 'rgba(255,220,140,' + (0.2 + p * 0.2).toFixed(2) + ')'); E.fillStyle = '#ffd25a'; E.beginPath(); E.arc(128, sy, 16, 0, 7); E.fill();
    for (let i = 0; i < 40; i++) r((i * 61) % 256, (i * 37) % 80, 1, 1, 'rgba(255,255,255,' + (0.8 * (1 - p)).toFixed(2) + ')');
    r(0, 100, 256, 44, '#241a3c'); r(0, 100, 256, 2, '#46345a'); for (let x = 0; x < 256; x += 10) r(x, 106 + (x % 20 ? 4 : 0), 8, 3, '#2e2248');
    HEROES.forEach((h, i) => drawHero(E, 24 + i * 40, 68 + hopOf('h' + i), h, 'cheer', Math.floor((t + i * 7) / 10), i > 2));
    mons.forEach((m, i) => drawMon(E, m, 44 + i * 40, 56 - (m === 'bat' || m === 'gargoyle' ? 16 : 0) + hopOf('m' + i) + Math.round(Math.sin((t + i * 9) / 12) * 2), Math.floor(t / 10 + i), {}));
    drawMon(E, 'dracula', 128, 16 + hopOf('d') + Math.round(Math.sin(t / 14) * 2), Math.floor(t / 12), { shades: true });
    if (all) { for (let i = 0; i < 26; i++) { const cx = (i * 47 + t * (1 + i % 3)) % 256, cy = (i * 31 + t * (1 + i % 2) * 1.5) % 144; r(cx, cy, 2, 2, ['#ffd25a', '#ff9ac0', '#7fe0ff', '#b992ff'][i % 4]); } glow(E, 128, 30, 26 + Math.sin(t / 10) * 3, 'rgba(255,210,90,0.35)'); r(118, 26, 20, 4, '#ffd25a'); r(120, 22, 16, 4, '#14101c'); r(122, 23, 5, 2, '#ffd25a'); r(129, 23, 5, 2, '#ffd25a'); }
    if (t === 360) $('endText').classList.add('show');
    if (t === 200) { $('endHint').classList.add('show'); }
    endRaf = requestAnimationFrame(draw);
  };
  draw();
  $('endHome').onclick = () => { sfx.pop(); cancelAnimationFrame(endRaf); endOn = false; $('ending').hidden = true; show('title'); };
  $('endAgain').onclick = () => { sfx.pop(); cancelAnimationFrame(endRaf); endOn = false; $('ending').hidden = true; resetLevel(lvlId); play(); };
}
$('doneTitle').onclick = () => { sfx.pop(); $('done').hidden = true; show('title'); };

addEventListener('resize', () => { if (current === 'title') fitTitle(); if (current === 'select') fitSelect(); });
buildSelBtns();
show('title');
window.__lmm = { stats, kid, data, go: id => { kid().lvl = id; if (!kid().name) kid().name = 'Tester'; if (!kid().hero) kid().hero = 'vp'; save(); play(); }, state: debugState, ending: () => { kid().name = kid().name || 'Tester'; onEnding({ id: 7 }); } };

if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', () => { navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {}); });
if (location.protocol !== 'file:') watchForUpdates();
