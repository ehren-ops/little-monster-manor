// Boot, screen router and the title and hero-select screens.
import { R, W, bricks, glow, cobweb, fog, spr } from './render.js';
import { bat, drawChibi, HEROES, SUN_HEROES, HERO_NAMES, drawHero, drawMon } from './sprites.js';
import { critters } from './rooms-sunny.js';
import { SUNNY } from './levels-sunny.js';
import { sunny, wk } from './world.js';
import { buildRoom } from './rooms.js';
import { hiCanvas } from './hires.js';
import { LEVELS } from './levels.js';
import { fitCanvas } from './engine.js';
import { startLevel, stopLevel, stats, debugState } from './game.js';
import { data, kid, save, resetLevel, levelState, addKid, switchKid, MAX_KIDS } from './save.js';
import { say, sfx, prefs, stopSay, setMusic, setTrack } from './audio.js';
import { paintIcons, ic } from './icons.js';
import { watchForUpdates } from './update.js';
import { S as sparkleS } from './puzzles/sparkle.js';
import { setNameSource, warmSfx, saveForOffline } from './audio.js';
import { canHD, hdOn, onCharsReady, preloadChars, preloadRooms, saveHDForOffline } from './hd.js';
import { HI } from './hires.js';
import { roomScale } from './rooms.js';
setNameSource(() => kid().name);
setTimeout(saveForOffline, 15000);
warmSfx(['chime', 'pop', 'oops', 'fanfare', 'piece', 'sparkle', 'creak', 'doorOpen', 'whoosh']);

const $ = id => document.getElementById(id);
const rooms = () => sunny() ? SUNNY : LEVELS;
const heroes = () => sunny() ? SUN_HEROES : HEROES;
const myHero = () => wk().hero || heroes()[0];
// The look of the menus follows the world being played.
function paintWorld() {
  document.body.classList.toggle('sunny', sunny());
  document.querySelector('.titleui h1').textContent = sunny() ? 'Sparkle Magic Kingdom' : 'Little Monster Manor';
  document.querySelector('.mission').textContent = sunny() ? 'Princess Sunbeam lost her crown! Follow the petals, solve puzzles and find it before the Flower Festival.' : 'Grandpa Dracula lost his sunglasses! Explore the manor, solve puzzles and find them before sunrise.';
  hall = null;
  [['titleDark', !sunny()], ['titleSunny', sunny()]].forEach(([id, on]) => { $(id).classList.toggle('on', on); $(id).setAttribute('aria-checked', on); });
}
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
  if (name === 'select') { buildSelBtns(); picked = Math.max(0, heroes().indexOf(myHero())); drawSelect(0); }
  if (name === 'who') buildWho();
  if (name === 'settings') paintSettings();
  if (name === 'title') offerResume();
}

/* ---------- keep playing, or start over ---------- */
const asked = {}; // once per player and world each time the game is opened
const askKey = () => data.cur + ':' + (sunny() ? 'sunny' : 'dark');
const inProgress = () => { const k = wk(); return (k.lvl || 1) > 1 || Object.keys(k.levels || {}).some(id => { const l = k.levels[id]; return l.done || l.monster || Object.keys(l.hs || {}).length; }); };
// Finished means the last room is done: then the choice is a fresh start, or that room once more.
const lastRoom = () => rooms()[rooms().length - 1];
const finished = () => { const l = (wk().levels || {})[lastRoom().id]; return !!(l && l.done); };
function resumeCard(confirming) {
  const world = sunny() ? 'Sunny Kingdom' : 'Dark Manor', k = wk(), room = rooms().find(l => l.id === (k.lvl || 1)) || rooms()[0], end = finished(), nm = kid().name ? ', ' + kid().name : '';
  $('resume').dataset.step = confirming ? 'confirm' : 'ask';
  $('resumeTitle').textContent = confirming ? 'Start over?' : end ? 'You finished the game' + nm + '!' : 'Welcome back' + nm + '!';
  $('resumeTxt').textContent = confirming ? 'This clears the rooms and stars in the ' + world + '.' : end ? 'Start a new game from the first room, or play the last room again?' : 'You were in the ' + room.name + '. Keep playing, or start a new game?';
  $('resumeNew').querySelector('.lbl').textContent = confirming ? 'Start over' : 'New game';
  $('resumeGo').querySelector('.lbl').textContent = confirming ? 'Keep my game' : end ? 'Last room' : 'Resume';
}
function openResume(confirming) {
  asked[askKey()] = true; resumeCard(confirming); $('resume').hidden = false;
  say($('resumeTitle').textContent + ' ' + $('resumeTxt').textContent, { rate: 0.85 });
}
function offerResume() { if (!asked[askKey()] && inProgress()) openResume(false); }
$('resumeGo').onclick = () => {
  sfx.pop(); stopSay(); $('resume').hidden = true;
  if (finished()) { if ($('resume').dataset.step === 'confirm') return; resetLevel(lastRoom().id); wk().lvl = lastRoom().id; save(); }
  startPlay();
};
$('resumeLater').onclick = () => { sfx.pop(); stopSay(); $('resume').hidden = true; };
$('resumeNew').onclick = () => {
  sfx.pop();
  if ($('resume').dataset.step !== 'confirm') { openResume(true); return; } // a second tap, so it is never an accident
  newGame();
};
// Every room, star and secret in this world goes back to the beginning. Name, hero and difficulty stay.
function newGame() {
  const k = wk(); k.levels = {}; k.eggs = {}; k.lvl = 1; k.x = null; k.p = null; k.golden = false; save();
  $('resume').hidden = true; startPlay();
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
  if (nameNext === 'play') { if (wk().hero) play(); else show('select'); } else show(nameNext);
}
$('nameGo').onclick = finishName;
$('nameIn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); finishName(); } });
$('nameBack').onclick = () => { sfx.pop(); $('nameIn').blur(); show(kid().name ? (nameNext === 'settings' ? 'settings' : 'title') : 'title'); };

/* ---------- small hero portraits ---------- */
function portrait(cv, heroes) {
  const K = hiCanvas(cv, heroes.length > 1 ? 66 : 30, 40);
  heroes.forEach((t, i) => drawChibi(K, 6 + i * 32, 16, t));
  cv.style.imageRendering = hdOn ? 'auto' : ''; // painted art shrinks smoothly; pixel art stays crisp
  if (cv.id === 'whoCv') centerArt(cv);
}
// Nudge the corner portrait so the character itself (not her canvas) sits in the middle of the circle.
function centerArt(cv) {
  try {
    const w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return;
    const dx = 0.5 - (x0 + x1 + 1) / 2 / w, dy = 0.5 - (y0 + y1 + 1) / 2 / h;
    cv.style.transform = 'translate(' + (dx * 100).toFixed(1) + '%,' + (dy * 100).toFixed(1) + '%)';
  } catch (e) { /* leave it where it is */ }
}
function paintTitleIcons() {
  const icons = sunny() ? ['lu', 'so'] : ['wi', 'co'];
  portrait($('whoCv'), [myHero()]);
  portrait($('heroIc'), icons);
  onCharsReady(['h_' + myHero(), ...icons.map(h => 'h_' + h)], () => { portrait($('whoCv'), [myHero()]); portrait($('heroIc'), sunny() ? ['lu', 'so'] : ['wi', 'co']); });
}

/* ---------- who is playing (two child profiles) ---------- */
function buildWho() {
  const box = $('whoCards'); box.innerHTML = '';
  data.kids.forEach((k, i) => {
    const b = document.createElement('button'); b.className = 'pcard' + (i === data.cur ? ' on' : ''); b.setAttribute('aria-label', 'Player ' + (i + 1));
    const c = document.createElement('canvas'); portrait(c, [sunny() ? (k.sunny && k.sunny.hero) || 'ro' : k.hero || 'vp']);
    const n = document.createElement('span'); n.className = 'num'; n.textContent = k.name || String(i + 1);
    b.append(c, n);
    b.onclick = () => { sfx.pop(); switchKid(i); sparkleS.seen = kid().seen; paintTitleIcons(); show(wk().hero ? 'title' : 'select'); };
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
  $('gfxSeg').hidden = !canHD;
  document.querySelectorAll('#gfxSeg button').forEach(b => { const on = b.dataset.g === (hdOn ? 'hd' : 'classic'); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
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
// Graphics: HD (painted, the default) or Classic (the original pixel art). The whole game redraws, so it restarts on the settings screen.
document.querySelectorAll('#gfxSeg button').forEach(b => b.onclick = () => {
  const want = b.dataset.g; if ((want === 'hd') === hdOn) return;
  data.gfx = want; save(); sfx.pop(); location.hash = 'settings'; setTimeout(() => location.reload(), 150);
});
// Picking a world swaps the music: Sunny Kingdom plays "sunshine", Dark Manor goes back to the player's own choice.
function chooseWorld(w) {
  data.world = prefs.world = w; prefs.track = w === 'sunny' ? 'sunshine' : data.track; save(); setTrack(prefs.track); paintWorld(); sfx.chime(); say(w === 'sunny' ? 'Sunny Kingdom!' : 'Dark Manor!', { rate: 0.85 }); paintSettings();
}
$('worldDark').onclick = () => chooseWorld('dark');
$('worldSunny').onclick = () => chooseWorld('sunny');
// The same choice on the title screen: the whole screen changes to that world straight away.
[['titleDark', 'dark'], ['titleSunny', 'sunny']].forEach(([id, w]) => { $(id).onclick = () => { if ((w === 'sunny') === sunny()) { sfx.pop(); return; } chooseWorld(w); show('title'); }; });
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
  hall = buildRoom(rooms()[0]); // the painted hall takes over as soon as it has loaded
  if (tcv.width !== 256 * HI) hiCanvas(tcv, 256, 144);
  const r = R(tK), hs = roomScale(hall, rooms()[0]); tK.imageSmoothingEnabled = !(hall instanceof HTMLCanvasElement); tK.imageSmoothingQuality = 'high';
  tK.drawImage(hall, 0, 0, 256 * hs, 144 * hs, 0, 0, 256, 144);
  if (sunny()) {
    drawHero(tK, 60, 82, 'cl', 'idle', f, false); drawHero(tK, 128, 82, myHero() === 'cl' ? 'so' : myHero(), 'idle', f, false); drawHero(tK, 196, 82, myHero() === 'br' ? 'sp' : 'br', 'idle', f, true);
    // two friends come to greet you: beside the heroes on wide screens, above them on squarer ones
    const wide = innerWidth / innerHeight > 1.65, bob = (f % 2) * 2;
    drawMon(tK, 'flora', wide ? 26 : 94, (wide ? 74 : 50) + bob, f, {}); drawMon(tK, 'chirp', wide ? 230 : 162, (wide ? 76 : 52) - bob, f, {});
    critters(tK, f * 26, 0, 256, 34, hdOn); return;
  }
  tK.fillStyle = 'rgba(8,4,16,0.35)'; tK.fillRect(0, 0, 256, 144);
  drawHero(tK, 60, 82, 'gh', 'idle', f, false); drawHero(tK, 128, 82, myHero() === 'gh' ? 'co' : myHero(), 'idle', f, false); drawHero(tK, 196, 82, 'wa', 'idle', f, true);
  if (hdOn) drawMon(tK, 'bat', 103, 70 + (f % 2) * 2, f, {}); else spr(tK, rr => bat(rr, 92, 68 + (f % 2) * 2, f));
  fog(tK, f * 3, 0);
  const g = tK.createLinearGradient(0, 0, 0, 144); g.addColorStop(0, 'rgba(8,4,16,0.0)'); g.addColorStop(1, 'rgba(8,4,16,0.35)'); tK.fillStyle = g; tK.fillRect(0, 0, 256, 144);
}
// A name saved in Sparkle Candy Kingdom (same site) comes along, so children are not asked twice.
function importName() {
  if (kid().name) return;
  try { const o = JSON.parse(localStorage.getItem('sparkle-candy-kingdom-v4') || '{}'); const n = String(o.name || '').trim().slice(0, 12); if (n) { kid().name = n.charAt(0).toUpperCase() + n.slice(1); save(); } } catch (e) { /* none */ }
}
importName();
function startPlay() { importName(); if (!wk().hero) show('select'); else if (!kid().name) openName('play'); else play(); }
$('playBtn').onclick = () => { sfx.pop(); if (finished()) openResume(false); else startPlay(); };
$('heroBtn').onclick = () => { sfx.pop(); show('select'); };

/* ---------- hero select ---------- */
const scv = $('selCv'), sK = scv.getContext('2d');
let picked = 0;
function fitSelect() {
  const s = Math.max(1, Math.floor(Math.min($('selWell').clientWidth / 256, $('selWell').clientHeight / 64)));
  scv.style.width = 256 * s + 'px'; scv.style.height = 64 * s + 'px';
  const b = $('selBtns'); b.style.width = 256 * s + 'px'; b.style.height = 64 * s + 'px';
}
function buildSelBtns() {
  const b = $('selBtns'); b.innerHTML = '';
  heroes().forEach((t, i) => {
    const el = document.createElement('button'); el.setAttribute('aria-label', HERO_NAMES[t]);
    el.onclick = () => { picked = i; sfx.hero(t); say(HERO_NAMES[t], { rate: 0.85 }); drawSelect(0); };
    b.appendChild(el);
  });
}
function drawSelect(f) {
  if (scv.width !== 256 * HI) hiCanvas(scv, 256, 64);
  const C = sK, r = R(C); C.imageSmoothingEnabled = hdOn;
  if (sunny()) { r(0, 0, 256, 64, '#fff1b8'); for (let x = 6; x < 256; x += 24) r(x, 0, 10, 56, '#ffe89a'); r(0, 56, 256, 8, '#ff9ac0'); }
  else { r(0, 0, 256, 64, '#16122a'); bricks(r, 256, 56, '#241e3e', '#2e2750', '#1c1834', '#302a54'); r(0, 56, 256, 8, '#120f22'); }
  heroes().forEach((t, i) => {
    const x = 14 + i * 41;
    if (i === picked) { C.fillStyle = sunny() ? 'rgba(255,255,255,0.75)' : 'rgba(255,220,150,0.13)'; C.beginPath(); C.moveTo(x + 4, 0); C.lineTo(x + 14, 0); C.lineTo(x + 24, 56); C.lineTo(x - 6, 56); C.fill(); }
    r(x - 4, 52, 26, 6, sunny() ? '#ffffff' : '#3d3466'); r(x - 4, 52, 26, 1, sunny() ? '#ffd25a' : '#6a5f99'); drawChibi(C, x, 24, t, f, f % 2 ? { bob: 0 } : {});
  });
  $('heroName').textContent = HERO_NAMES[heroes()[picked]];
  [...$('selBtns').children].forEach((b, i) => b.classList.toggle('on', i === picked));
}
$('selBack').onclick = () => { sfx.pop(); paintTitleIcons(); show('title'); };
$('selGo').onclick = () => { sfx.pop(); wk().hero = heroes()[picked]; save(); paintTitleIcons(); importName(); if (!kid().name) openName('play'); else play(); };

/* ---------- game ---------- */
let lvlId = 1;
function play() {
  asked[askKey()] = true;
  lvlId = wk().lvl || 1; if (!rooms().find(l => l.id === lvlId)) lvlId = 1;
  show('game'); clearInterval(timer);
  startLevel(lvlId, { onComplete, onEnding, onHome: () => show('title') });
}
const nextLevel = () => rooms().find(l => l.id === lvlId + 1);
function onComplete(level) {
  const nx = nextLevel(), stars = levelState(level.id).stars || 1;
  $('rating').innerHTML = [1, 2, 3].map(i => '<span class="' + (i <= stars ? 'on' : '') + '">' + ic('star') + '</span>').join('');
  [0, 1, 2].forEach(i => { if (i < stars) setTimeout(() => sfx.ping(i * 3 + 4), 300 + i * 350); });
  $('doneTxt').textContent = (kid().name ? 'Congratulations, ' + kid().name + '! ' : '') + 'You made the ' + level.item + ' and found the way on!' + (levelState(level.id).quick && stars === 1 ? ' (Quick pass. Play again to find every piece and earn more stars.)' : '') + ' Secrets found: ' + Object.keys(wk().eggs || {}).length + ' of 7.' + (sunny() ? ' Butterflies: ' : ' Fireflies: ') + Object.keys(levelState(level.id).ff || {}).length + ' of 5.' + (nx ? '' : ' More rooms are coming soon.');
  $('doneNext').classList.toggle('locked', !nx); $('doneAgain').classList.remove('nudge');
  $('done').hidden = false;
  say((kid().name ? 'Congratulations, ' + kid().name + '! ' : '') + (stars === 3 ? 'Three stars! ' : stars === 2 ? 'Two stars! ' : 'One star! ') + 'You made the ' + level.item + '! ' + (nx ? 'Tap the big arrow for the next room, or the round arrows to play again with new puzzles.' : 'The next room is not ready yet. Tap the round arrows to play again with new puzzles.'), { rate: 0.8 });
}
$('doneAgain').onclick = () => { sfx.pop(); $('done').hidden = true; resetLevel(lvlId); play(); };
$('doneNext').onclick = () => {
  const nx = nextLevel(); sfx.pop();
  if (!nx) { say('The next room is not ready yet. Play this one again with new puzzles!', { rate: 0.8 }); $('doneAgain').classList.add('nudge'); return; }
  $('done').hidden = true; wk().lvl = nx.id; save(); play();
};
/* ---------- the ending: sunrise, then everyone waves ---------- */
let endRaf = 0, endT = 0, endOn = false;
const endHops = {};
const END_LINES = {
  vp: ['Squeak! I love my bat friends!', 'Eek! We did it!'], wi: ['Hee hee hee! Abracadabra!', 'Look, I can cackle!'], gh: ['Woooo! Boo! Just kidding!', 'I can float right through walls!'],
  co: ['One! Two! Three! I love counting!', 'Bleh! Hello, friend!'], fr: ['Zap! Hello, friend!', 'Frankie is happy!'], wa: ['Poof! Magic time!', 'Hocus pocus, we did it!'],
  bat: ['Flap flap! Squeak!', 'Wheee! I can fly!'], worm: ['Wiggle wiggle! Boing!', 'Hello from the bookshelf!'], knight: ['Clank clank! At your service!', 'A brave knight says hooray!'],
  gargoyle: ['Rooar! I am a friendly rock!', 'Hee hee, I can wiggle my wings!'], owl: ['Hoo hoo! Who is that? You!', 'Hoo! What a good night!'], skeleton: ['Rattle rattle! I am so bony!', 'I have a funny bone!'],
  dracula: ['Ha ha ha! My glasses look great!', 'Thank you for finding my sunglasses!'],
  ro: ['My crown chime says hooray!', 'Let us twirl!'], lu: ['Twinkle, twinkle! I can fly!', 'A wish for you!'], cl: ['Boing, boing! Hee hee!', 'I love carrots and hugs!'],
  so: ['Ta da! I play the trumpet!', 'At the festival we go!'], br: ['Grr! That is my happy growl!', 'Bear hugs for everyone!'], sp: ['Pop! A new leaf!', 'I helped the flowers grow!'],
  flora: ['Flutter, flutter!', 'The flowers smell so sweet!'], chirp: ['Tweet tweet! Story time!', 'You are a great reader!'], ladybug: ['At your service!', 'Cake for everyone!'],
  swan: ['Splish, splash!', 'Come and dance by the pond!'], unicorn: ['Neigh! Follow me!', 'Hop on for a rainbow ride!'], twinkle: ['Ting, ting!', 'I am all sparkly today!'],
  sunbeam: ['You found it! My crown!', 'Happy Flower Festival, my friend!']
};
const FRIENDS = ['flora', 'chirp', 'ladybug', 'swan', 'unicorn', 'twinkle'];
const MANOR_MONS = ['bat', 'worm', 'knight', 'gargoyle', 'owl', 'skeleton'];
const MX = [24, 56, 88, 168, 200, 232]; // three friends each side of the star
const up = m => m === 'bat' || m === 'gargoyle' || m === 'flora' || m === 'chirp' || m === 'twinkle' ? -16 : 0; // the flyers hover higher
const endTap = ev => {
  if (!endOn) return;
  const cv = $('endCv'), rc = cv.getBoundingClientRect(), sc = Math.max(rc.width / 256, rc.height / 144);
  const ox = (rc.width - 256 * sc) / 2, oy = (rc.height - 144 * sc) / 2;
  const px = (ev.clientX - rc.left - ox) / sc, py = (ev.clientY - rc.top - oy) / sc;
  const star = sunny() ? 'sunbeam' : 'dracula', boxes = [[star, 'd', 108, sunny() ? 23 : 8, 40, 46], ...(sunny() ? FRIENDS : MANOR_MONS).map((m, i) => [m, 'm' + i, MX[i] - 16, 30 + up(m), 32, 40]), ...heroes().map((h, i) => [h, 'h' + i, 28 + i * 40 - 11, 70, 22, 32])];
  const hit = boxes.find(b => px >= b[2] && px <= b[2] + b[4] && py >= b[3] && py <= b[3] + b[5]);
  if (!hit) return;
  const [id, key, bx, by, bw] = hit;
  endHops[key] = endT;
  if (heroes().includes(id)) sfx.hero(id); else sfx.mon(id);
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
  const cv = $('endCv'), E = hiCanvas(cv, 256, 144);
  $('ending').hidden = false; $('endText').classList.remove('show'); $('endHint').classList.remove('show'); $('endBubble').classList.remove('show'); Object.keys(endHops).forEach(k => delete endHops[k]);
  const found = Object.keys(wk().eggs || {}).length, all = found >= 7, nm = kid().name || 'little one', S = sunny();
  if (all) wk().golden = true; save();
  delete asked[askKey()]; // the home screen offers a fresh start again
  $('endTitle').textContent = S ? (all ? 'The Rainbow Ride!' : 'The Flower Festival!') : all ? 'The Secret Ending!' : 'The sun is up!';
  $('endSub').textContent = S
    ? (all ? 'You found every secret, ' + nm + '! Starlight takes you on a rainbow ride over the whole kingdom.' : 'The princess wears her crown and everyone celebrates. Thank you, ' + nm + '! (Secrets found: ' + found + ' of 7. Find them all for a rainbow ride.)')
    : all ? 'You found every secret, ' + nm + '! Grandpa Dracula gives you the Golden Sunglasses and names you Guardian of the Manor.' : 'Thank you for playing, ' + nm + '! Grandpa Dracula has his sunglasses. (Secrets found: ' + found + ' of 7. Can you find them all?)';
  say(S ? (all ? 'You found every secret, ' + nm + '! Starlight takes you on a rainbow ride!' : 'Happy Flower Festival! The princess has her crown. Thank you, ' + nm + '!') : all ? 'You found every secret, ' + nm + '! You are the Guardian of the Manor!' : 'The sun is up! Thank you for playing, ' + nm + '. Grandpa Dracula has his sunglasses!', { rate: 0.8 });
  let t = 0; endOn = true; sfx.fanfare();
  const r = R(E), mons = S ? FRIENDS : MANOR_MONS;
  cancelAnimationFrame(endRaf);
  // the Sunny Kingdom finale: a bright garden, a rainbow that paints itself in, and drifting petals
  const festival = () => {
    const g = E.createLinearGradient(0, 0, 0, 144); g.addColorStop(0, '#7ecbff'); g.addColorStop(1, '#fff1d8'); E.fillStyle = g; E.fillRect(0, 0, 256, 144);
    const p = Math.min(1, t / 240);
    ['#ff8aa0', '#ffb86a', '#ffe47a', '#9fe08a', '#8fd4ff'].forEach((c, i) => { E.strokeStyle = c; E.lineWidth = 4; E.beginPath(); E.arc(128, 116, 112 - i * 4, Math.PI, Math.PI * (1 + p)); E.stroke(); });
    E.fillStyle = '#ffe14a'; E.beginPath(); E.arc(30, 26, 12, 0, 7); E.fill();
    r(0, 100, 256, 44, '#8fdc7a'); r(0, 100, 256, 2, '#c0f0a0'); for (let x = 4; x < 256; x += 17) r(x, 106 + (x % 34 ? 8 : 0), 3, 3, ['#ff7fb0', '#ffd25a', '#b992ff', '#ffffff'][x % 4]);
    heroes().forEach((h, i) => drawHero(E, 28 + i * 40, 74 + hopOf('h' + i), h, 'cheer', Math.floor((t + i * 7) / 10), i > 2));
    mons.forEach((m, i) => drawMon(E, m, MX[i], 31 + up(m) + hopOf('m' + i) + Math.round(Math.sin((t + i * 9) / 12) * 2), Math.floor(t / 10 + i), {}));
    drawMon(E, 'sunbeam', 128, 25 + hopOf('d') + Math.round(Math.sin(t / 14) * 2), Math.floor(t / 12), { shades: true });
    for (let i = 0; i < 14; i++) r((i * 53 + Math.sin(t / 40 + i) * 12 + 256) % 256, (i * 41 + t * (0.3 + (i % 3) * 0.1)) % 144, 2, 2, ['#ff7fb0', '#ffffff', '#ffd25a'][i % 3]);
    if (all) { const rx = (t * 0.7) % 320 - 30, ry = 30 + Math.sin(t / 20) * 8; drawMon(E, 'unicorn', rx, ry, Math.floor(t / 8), {}); drawHero(E, rx - 6, ry - 8 + Math.round(Math.sin(t / 20) * 1), myHero(), 'cheer', Math.floor(t / 10), false); }
  };
  const tick = () => { if (t === 360) $('endText').classList.add('show'); if (t === 200) $('endHint').classList.add('show'); };
  const draw = () => {
    t++; endT = t; if (S) { festival(); tick(); endRaf = requestAnimationFrame(draw); return; }
    const p = Math.min(1, t / 420);
    const g = E.createLinearGradient(0, 0, 0, 144);
    const mix = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * p));
    g.addColorStop(0, 'rgb(' + mix([14, 12, 36], [90, 150, 220]).join(',') + ')'); g.addColorStop(1, 'rgb(' + mix([42, 36, 80], [255, 190, 120]).join(',') + ')');
    E.fillStyle = g; E.fillRect(0, 0, 256, 144);
    const sy = 112 - p * 62; glow(E, 128, sy, 40, 'rgba(255,220,140,' + (0.2 + p * 0.2).toFixed(2) + ')'); E.fillStyle = '#ffd25a'; E.beginPath(); E.arc(128, sy, 16, 0, 7); E.fill();
    for (let i = 0; i < 40; i++) r((i * 61) % 256, (i * 37) % 80, 1, 1, 'rgba(255,255,255,' + (0.8 * (1 - p)).toFixed(2) + ')');
    r(0, 100, 256, 44, '#241a3c'); r(0, 100, 256, 2, '#46345a'); for (let x = 0; x < 256; x += 10) r(x, 106 + (x % 20 ? 4 : 0), 8, 3, '#2e2248');
    HEROES.forEach((h, i) => drawHero(E, 28 + i * 40, 74 + hopOf('h' + i), h, 'cheer', Math.floor((t + i * 7) / 10), i > 2));
    mons.forEach((m, i) => drawMon(E, m, MX[i], 31 + up(m) + hopOf('m' + i) + Math.round(Math.sin((t + i * 9) / 12) * 2), Math.floor(t / 10 + i), {}));
    drawMon(E, 'dracula', 128, 16 + hopOf('d') + Math.round(Math.sin(t / 14) * 2), Math.floor(t / 12), { shades: true });
    if (all) { for (let i = 0; i < 26; i++) { const cx = (i * 47 + t * (1 + i % 3)) % 256, cy = (i * 31 + t * (1 + i % 2) * 1.5) % 144; r(cx, cy, 2, 2, ['#ffd25a', '#ff9ac0', '#7fe0ff', '#b992ff'][i % 4]); } glow(E, 128, 30, 26 + Math.sin(t / 10) * 3, 'rgba(255,210,90,0.35)'); r(118, 26, 20, 4, '#ffd25a'); r(120, 22, 16, 4, '#14101c'); r(122, 23, 5, 2, '#ffd25a'); r(129, 23, 5, 2, '#ffd25a'); }
    tick();
    endRaf = requestAnimationFrame(draw);
  };
  draw();
  $('endHome').onclick = () => { sfx.pop(); cancelAnimationFrame(endRaf); endOn = false; $('ending').hidden = true; show('title'); };
  $('endAgain').onclick = () => { sfx.pop(); cancelAnimationFrame(endRaf); endOn = false; $('ending').hidden = true; asked[askKey()] = true; show('title'); openResume(true); };
}
$('doneTitle').onclick = () => { sfx.pop(); $('done').hidden = true; show('title'); };

addEventListener('resize', () => { if (current === 'title') fitTitle(); if (current === 'select') fitSelect(); });
paintWorld();
buildSelBtns();
if (hdOn) { preloadRooms([LEVELS[0], SUNNY[0]]); preloadChars([...HEROES, ...SUN_HEROES].map(h => 'h_' + h).concat(['bat', 'flora', 'chirp', 'dracula', 'sunbeam'].map(m => 'm_' + m))); setTimeout(saveHDForOffline, 25000); }
if (location.hash === '#settings') { history.replaceState(null, '', location.pathname); show('settings'); } else show('title');
window.__lmm = { stats, kid, data, go: id => { wk().lvl = id; if (!kid().name) kid().name = 'Tester'; if (!wk().hero) wk().hero = heroes()[0]; save(); play(); }, state: debugState, ending: () => { kid().name = kid().name || 'Tester'; onEnding({ id: 7 }); } };

if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', () => { navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {}); });
if (location.protocol !== 'file:') watchForUpdates();
