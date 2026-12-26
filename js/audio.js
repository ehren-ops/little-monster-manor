// Narration (recorded lines, device speech as the backup) and sound effects (recordings, synth as the backup).
import { clipsReady, clipsFor, sfxFile, load, loaded, warm, withoutName, allClips } from './clips.js';
export const prefs = { sound: true, music: true, voice: true, track: 'waltz' };

let ac = null, mst = null, nb = null, voice = null, cheery = null;
function au() {
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    return ac;
  } catch (e) { return null; }
}
// iPhone mutes WebAudio when the ringer switch is on silent. Looping a silent <audio> clip makes iOS treat the page as media playback.
let silentEl = null;
function makeSilent() {
  const n = 8000, b = new Uint8Array(44 + n), dv = new DataView(b.buffer), w = (o, t) => [...t].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); dv.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); w(36, 'data'); dv.setUint32(40, n, true); b.fill(128, 44);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
let gestured = false;
export function unlock() {
  au(); gestured = true;
  try { if (!silentEl) { silentEl = new Audio(makeSilent()); silentEl.loop = true; silentEl.setAttribute('playsinline', ''); } if (silentEl.paused) silentEl.play().catch(() => {}); } catch (e) { /* no audio element */ }
 if (prefs.music && !mus.timer && !document.hidden) startMusic(); }
['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, unlock, { passive: true }));

function master() {
  const a = au();
  if (!mst) { mst = a.createDynamicsCompressor(); mst.threshold.value = -24; mst.knee.value = 20; mst.ratio.value = 8; const g = a.createGain(); g.gain.value = 0.6; mst.connect(g); g.connect(a.destination); }
  return mst;
}
function tone(f, t0, d, type, v) {
  const a = au(); if (!a || !prefs.sound || a.state !== 'running') return;
  const o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.value = f;
  const t = a.currentTime + t0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(master()); o.start(t); o.stop(t + d + 0.05);
}
function bell(f, t0, d, v) { tone(f, t0, d, 'sine', v); tone(f * 2, t0, d * 0.6, 'sine', v * 0.35); tone(f * 3.01, t0, d * 0.3, 'sine', v * 0.12); }
function noise(t0, d, v, ftype, freq) {
  const a = au(); if (!a || !prefs.sound || a.state !== 'running') return;
  if (!nb) { nb = a.createBuffer(1, a.sampleRate, a.sampleRate); const dd = nb.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(); s.buffer = nb; const f = a.createBiquadFilter(); f.type = ftype; f.frequency.value = freq;
  const g = a.createGain(); const t = a.currentTime + t0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f); f.connect(g); g.connect(master()); s.start(t); s.stop(t + d + 0.05);
}
const rnd = n => Math.floor(Math.random() * n);
export const sfx = {
  chime() { bell(784, 0, .5, .07); bell(1047, .09, .6, .06); bell(1319, .2, .8, .05); },
  hero(t) { try { if (HERO_SND[t]) HERO_SND[t](); } catch (e) { /* sound is optional */ } },
  pop() { tone(880, 0, .12, 'sine', .14); tone(1320, .05, .12, 'sine', .1); },
  oops() { tone(300, 0, .2, 'sine', .12); tone(240, .14, .25, 'sine', .1); },
  ping(i) { tone(500 + i * 50, 0, .25, 'triangle', .16); },
  boom() { bell(1100 + rnd(900), 0, .45, .07); tone(2600 + rnd(1400), .05, .25, 'sine', .035); },
  fanfare() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => bell(f, i * .13, .6, .11)); },
  piece() { [659, 784, 988, 1319].forEach((f, i) => bell(f, i * .07, .5, .09)); },
  sparkle() { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, i * .05, .35, 'sine', .05)); },
  squeak() { tone(1500, 0, .08, 'sine', .07); tone(1900, .1, .1, 'sine', .06); tone(1650, .22, .08, 'sine', .05); },
  whoosh() { noise(0, .7, .05, 'bandpass', 900); tone(520, 0, .5, 'sine', .03); tone(780, .1, .5, 'sine', .025); },
  doorOpen() { sfx.creak(); [523, 659, 784, 1047].forEach((f, i) => bell(f, .5 + i * .12, .9, .08)); },
  soft() { tone(660, 0, .1, 'sine', .06); },
  step() { noise(0, .06, .012, 'lowpass', 500 + rnd(300)); },
  creak() { if (prefs.world === 'sunny') { bell(880, 0, .4, .04); bell(1175, .1, .5, .035); return; } const a = au(); if (!a || !prefs.sound || a.state !== 'running') return; const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 500; const t = a.currentTime; o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(115, t + .35); o.frequency.linearRampToValueAtTime(85, t + .6); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .08); g.gain.exponentialRampToValueAtTime(.0001, t + .65); o.connect(f); f.connect(g); g.connect(master()); o.start(t); o.stop(t + .7); noise(0, .5, .02, 'bandpass', 900); }
};

// ---------- music: four tracks, all scheduled ahead with WebAudio ----------
// "waltz": music-box waltz (default for Dark Manor). "lullaby": slow gothic lullaby. "calm": soft major-key harp and pad, not moody.
// "sunshine": bright bouncy major tune, used automatically in the Sunny Kingdom.
const mus = { gain: null, inp: null, timer: 0, next: 0, n: 0, duck: 1, T: null };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function mnote(f, t, d, type, v, att) {
  const a = au(); if (!a || !mus.inp) return;
  const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (att || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(mus.inp); o.start(t); o.stop(t + d + 0.05);
}
function mwind(t, d, v) { // a faint breath of wind through the old hall
  const a = au(); if (!a || !mus.inp) return;
  if (!nb) { nb = a.createBuffer(1, a.sampleRate, a.sampleRate); const dd = nb.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(); s.buffer = nb; s.loop = true; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 0.7;
  const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.5); g.gain.linearRampToValueAtTime(0.0001, t + d);
  s.connect(f); f.connect(g); g.connect(mus.inp); s.start(t); s.stop(t + d + 0.1);
}
// Short character sounds for the hero picker, all made with WebAudio.
function glide(t0, d, pts, type, v, lp, vib) { // pts: [fraction of d, frequency]
  const a = au(); if (!a || !prefs.sound || a.state !== 'running') return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0; o.type = type;
  o.frequency.setValueAtTime(pts[0][1], t); pts.slice(1).forEach(p => o.frequency.linearRampToValueAtTime(p[1], t + p[0] * d));
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(0.04, d * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); let out = g;
  if (lp) { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; g.connect(f); out = f; }
  if (vib) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = vib[0]; lg.gain.value = vib[1]; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + 0.05); }
  out.connect(master()); o.start(t); o.stop(t + d + 0.05);
}
const HERO_SND = {
  vp() { glide(0, .09, [[0, 1700], [1, 2600]], 'sine', .07); glide(.13, .09, [[0, 1800], [1, 2800]], 'sine', .07); bell(1568, .3, .5, .05); bell(2093, .38, .5, .04); }, // bat squeaks and a bright bell
  wi() { for (let i = 0; i < 5; i++) glide(i * .13, .11, [[0, 430 + (i % 2) * 70], [1, 300 + (i % 2) * 60]], 'sawtooth', .05, 1500); sfx.sparkle && setTimeout(() => sfx.sparkle(), 700); }, // a cackle
  gh() { glide(0, 1.1, [[0, 330], [.4, 540], [1, 300]], 'sine', .12, null, [6, 12]); glide(0, 1.1, [[0, 660], [.4, 1080], [1, 600]], 'sine', .03, null, [6, 20]); }, // wooooo
  co() { [262, 330, 392].forEach((f, i) => tone(f, i * .17, .16, 'triangle', .12)); tone(131, .55, .7, 'sawtooth', .05); tone(196, .55, .7, 'sawtooth', .04); }, // one, two, three, dramatic chord
  fr() { noise(0, .25, .08, 'bandpass', 2500); glide(0, .3, [[0, 1400], [1, 90]], 'sawtooth', .06, 2000); glide(.35, .5, [[0, 120], [.5, 95], [1, 70]], 'sawtooth', .1, 350, [7, 6]); }, // zap and a grumble
  wa() { [392, 494, 587, 740, 988].forEach((f, i) => tone(f, i * .07, .35, 'triangle', .08)); bell(1976, .4, .6, .04); tone(110, .36, .3, 'sine', .12); }, // spell and a thump
  ro() { [1047, 1319, 1568, 2093].forEach((f, i) => bell(f, i * .1, .6, .06)); }, // crown chime
  lu() { [1760, 2349, 1976, 2637, 2217].forEach((f, i) => tone(f, i * .09, .5, 'sine', .045)); }, // wind chime
  cl() { glide(0, .28, [[0, 220], [1, 700]], 'sine', .13); [0, 1, 2].forEach(i => glide(.34 + i * .11, .08, [[0, 900 - i * 60], [1, 1150 - i * 60]], 'sine', .07)); }, // boing and giggle
  so() { [[523, 0, .12], [523, .14, .12], [659, .28, .12], [784, .42, .5]].forEach(([f, t, d]) => tone(f, t, d, 'sawtooth', .06)); }, // trumpet
  br() { glide(0, .5, [[0, 160], [.4, 240], [1, 150]], 'sawtooth', .09, 600, [11, 14]); }, // happy growl
  sp() { glide(0, .09, [[0, 500], [1, 1100]], 'sine', .12); glide(.13, .09, [[0, 700], [1, 1400]], 'sine', .1); bell(1568, .28, .4, .05); } // leafy pop
};
const MON_SND = {
  bat() { sfx.squeak(); setTimeout(() => sfx.squeak(), 260); },
  worm() { glide(0, .3, [[0, 200], [.5, 520], [1, 240]], 'sine', .13); glide(.32, .25, [[0, 260], [1, 480]], 'sine', .1); },
  knight() { noise(0, .12, .12, 'bandpass', 3000); tone(180, 0, .15, 'square', .05); noise(.18, .12, .1, 'bandpass', 2500); tone(140, .18, .15, 'square', .05); },
  gargoyle() { glide(0, .8, [[0, 120], [.5, 85], [1, 60]], 'sawtooth', .1, 420, [8, 5]); },
  owl() { glide(0, .3, [[0, 430], [1, 370]], 'sine', .14); glide(.42, .5, [[0, 430], [1, 330]], 'sine', .14); },
  skeleton() { for (let i = 0; i < 7; i++) { noise(i * .06, .05, .08, 'bandpass', 3500 + (i % 3) * 600); tone(900 + (i % 3) * 200, i * .06, .04, 'square', .02); } },
  dracula() { for (let i = 0; i < 3; i++) glide(i * .27, .22, [[0, 260 - i * 30], [1, 190 - i * 25]], 'sawtooth', .07, 900, [9, 6]); },
  flora() { [1319, 1568, 1319, 1760, 2093].forEach((f, i) => tone(f, i * .08, .2, 'sine', .06)); }, // flutter
  chirp() { [0, .16, .42].forEach(t => glide(t, .1, [[0, 1900], [1, 2700]], 'sine', .08)); },
  ladybug() { [523, 659, 784].forEach((f, i) => tone(f, i * .12, .2, 'triangle', .1)); tone(1047, .4, .35, 'triangle', .09); }, // a little salute
  swan() { glide(0, .35, [[0, 620], [.4, 700], [1, 520]], 'triangle', .11, 1800); noise(.4, .25, .07, 'bandpass', 1500); }, // honk and a splash
  unicorn() { glide(0, .7, [[0, 700], [.2, 1050], [1, 520]], 'triangle', .08, null, [16, 40]); bell(1976, .55, .6, .04); }, // a soft whinny
  twinkle() { [1568, 2093, 2637, 3136].forEach((f, i) => bell(f, i * .09, .45, .045)); },
  sunbeam() { [784, 988, 1175, 1568].forEach((f, i) => bell(f, i * .14, .7, .07)); }
};
// Swap in recordings for any effect that has one. step and soft stay synth: they fire too often to need a file.
function playSfx(url) {
  const a = au(), b = loaded.get(url); if (!a || !b || !prefs.sound || a.state !== 'running') return false;
  const s = a.createBufferSource(), g = a.createGain(); g.gain.value = 0.7; s.buffer = b; s.connect(g); g.connect(a.destination); s.start(); return true;
}
const worldSfx = name => { const u = sfxFile(prefs.world === 'sunny' ? 'sunny' : 'dark', name); if (!u) return false; if (playSfx(u)) return true; const a = au(); if (a) warm(a, u); return false; };
['chime', 'pop', 'oops', 'boom', 'fanfare', 'piece', 'sparkle', 'squeak', 'whoosh', 'doorOpen', 'creak'].forEach(n => { const synth = sfx[n]; sfx[n] = (...x) => { if (!worldSfx(n)) synth(...x); }; });
const heroSynth = sfx.hero; sfx.hero = t => { if (!worldSfx('hero-' + t)) heroSynth(t); };
export function warmSfx(names) { clipsReady.then(() => { const a = au(); if (!a) return; names.forEach(n => { const u = sfxFile(prefs.world === 'sunny' ? 'sunny' : 'dark', n); if (u) warm(a, u); }); }); }
sfx.noise = (at, d, v, freq) => noise(at, d, v, 'bandpass', freq);
sfx.slide = (pts, d, v, at) => glide(at || 0, d, pts, 'triangle', v);
sfx.mon = t => { if (worldSfx('mon-' + t)) return; try { if (MON_SND[t]) MON_SND[t](); } catch (e) { /* sound is optional */ } };
const TRACKS = {
  lullaby: {
    eighth: 0.44, bars: 16, vol: 0.26, lp: 2200, echo: [0.52, 0.34, 0.32],
    // first half moody A minor, second half lifts to C major so it stays gentle and never tense
    CH: [[57, 60, 64], [57, 60, 64], [53, 57, 60], [55, 60, 64], [50, 53, 57], [57, 60, 64], [52, 56, 59], [57, 60, 64], [55, 60, 64], [55, 59, 62], [53, 57, 60], [55, 60, 64], [50, 53, 57], [57, 60, 64], [53, 57, 60], [52, 56, 59]],
    MEL: [[76, 0, 0, 81, 0, 79], [76, 0, 72, 0, 0, 0], [77, 0, 0, 81, 0, 77], [76, 0, 72, 0, 79, 0], [77, 0, 74, 0, 0, 81], [79, 0, 76, 0, 72, 0], [80, 0, 0, 83, 0, 80], [81, 0, 0, 0, 0, 0], [79, 0, 0, 84, 0, 79], [79, 0, 74, 0, 83, 0], [81, 0, 77, 0, 0, 72], [76, 0, 0, 79, 0, 76], [74, 0, 77, 0, 81, 0], [76, 0, 0, 72, 0, 69], [77, 0, 0, 72, 0, 0], [80, 0, 0, 76, 0, 0]],
    step(t, n) {
      const bar = Math.floor(n / 6) % 16, s = n % 6, E = this.eighth;
      if (s === 0) {
        this.CH[bar].forEach(m => { mnote(hz(m), t, E * 6.4, 'sine', 0.05, 0.9); mnote(hz(m) * 1.003, t, E * 6.4, 'triangle', 0.018, 1.1); });
        mnote(hz(this.CH[bar][0] - 24), t, E * 6, 'sine', 0.1, 0.4);
        if (bar % 4 === 1) mwind(t, E * 8, 0.035);
      }
      if (s === 3) mnote(hz(this.CH[bar][0] - 12), t, E * 2.6, 'sine', 0.05, 0.05);
      const m = this.MEL[bar][s];
      if (m) { mnote(hz(m), t, 1.8, 'sine', 0.075, 0.006); mnote(hz(m) * 2, t, 0.45, 'sine', 0.022, 0.004); mnote(hz(m) * 3.01, t, 0.15, 'sine', 0.008, 0.002); }
      if (bar === 15 && s === 5) mnote(hz(93), t, 2.2, 'sine', 0.03, 0.01);
    }
  },
  waltz: {
    eighth: 0.36, bars: 8, vol: 0.3, lp: 9000, echo: null,
    CH: [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59], [57, 60, 64], [53, 57, 60], [52, 56, 59], [57, 60, 64]],
    MEL: [[81, 0, 76, 0, 72, 76], [77, 0, 72, 0, 69, 72], [74, 0, 77, 0, 81, 77], [76, 0, 80, 0, 83, 80], [81, 0, 84, 0, 81, 76], [77, 0, 81, 0, 77, 72], [80, 0, 76, 0, 71, 76], [69, 0, 72, 0, 76, 0]],
    step(t, n) {
      const bar = Math.floor(n / 6) % 8, s = n % 6, E = this.eighth;
      if (s === 0) { this.CH[bar].forEach(m => mnote(hz(m), t, E * 6.2, 'triangle', 0.05, 0.5)); mnote(hz(this.CH[bar][0] - 12), t, E * 2.8, 'sine', 0.11, 0.03); }
      if (s === 3) mnote(hz(this.CH[bar][0] - 12), t, E * 2.4, 'sine', 0.07, 0.03);
      const m = this.MEL[bar][s];
      if (m) { mnote(hz(m), t, 1.3, 'sine', 0.085, 0.006); mnote(hz(m) * 2, t, 0.35, 'sine', 0.03, 0.004); }
    }
  },
  calm: {
    eighth: 0.5, bars: 8, vol: 0.27, lp: 3200, echo: [0.6, 0.35, 0.3],
    CH: [[48, 55, 64], [52, 55, 59], [53, 57, 60], [48, 55, 64], [57, 60, 64], [50, 57, 62], [55, 59, 62], [48, 55, 64]],
    MEL: [[79, 0, 76, 0, 72, 0], [76, 0, 79, 0, 71, 0], [77, 0, 72, 0, 69, 0], [76, 0, 72, 0, 67, 0], [81, 0, 76, 0, 72, 0], [77, 0, 74, 0, 69, 0], [74, 0, 79, 0, 83, 0], [79, 0, 0, 0, 0, 0]],
    step(t, n) {
      const bar = Math.floor(n / 6) % 8, s = n % 6, E = this.eighth, C = this.CH[bar];
      if (s === 0) { C.forEach(m => mnote(hz(m + 12), t, E * 6.5, 'sine', 0.04, 0.8)); mnote(hz(C[0] - 12), t, E * 6, 'sine', 0.08, 0.3); }
      if (s === 2 || s === 4) mnote(hz(C[s === 2 ? 1 : 2] + 12), t, 1.4, 'sine', 0.028, 0.01); // soft harp arpeggio
      const m = this.MEL[bar][s];
      if (m) { mnote(hz(m), t, 1.9, 'sine', 0.07, 0.01); mnote(hz(m) * 2, t, 0.5, 'sine', 0.018, 0.005); }
    }
  },
  sunshine: {
    eighth: 0.31, bars: 8, vol: 0.27, lp: 9000, echo: [0.3, 0.22, 0.2],
    CH: [[60, 64, 67], [59, 62, 67], [57, 60, 64], [57, 60, 65], [60, 64, 67], [59, 62, 67], [57, 60, 65], [60, 64, 67]],
    MEL: [[84, 0, 79, 0, 76, 79], [83, 0, 79, 0, 74, 79], [81, 0, 84, 0, 81, 76], [77, 0, 81, 0, 84, 81], [84, 0, 88, 0, 84, 79], [86, 0, 83, 0, 79, 83], [84, 0, 81, 0, 77, 81], [79, 0, 84, 0, 0, 0]],
    step(t, n) {
      const bar = Math.floor(n / 6) % 8, s = n % 6, E = this.eighth, C = this.CH[bar];
      if (s === 0) mnote(hz(C[0] - 24), t, E * 2.6, 'sine', 0.12, 0.01);
      if (s === 3) mnote(hz(C[2] - 24), t, E * 2.2, 'sine', 0.08, 0.01);
      if (s === 2 || s === 4 || s === 5) C.forEach(m => mnote(hz(m), t, E * 1.5, 'triangle', 0.022, 0.015)); // light bouncing chords
      const m = this.MEL[bar][s];
      if (m) { mnote(hz(m), t, 1.2, 'sine', 0.085, 0.005); mnote(hz(m) * 2, t, 0.4, 'sine', 0.03, 0.003); mnote(hz(m) * 3.01, t, 0.12, 'sine', 0.01, 0.002); }
      if (bar % 2 === 1 && s === 5) mnote(hz(96), t, 0.35, 'sine', 0.02, 0.002); // a little sparkle
    }
  }
};
export function startMusic() {
  const a = au(); if (!a || !prefs.music || mus.timer) return;
  const T = TRACKS[prefs.track] || TRACKS.waltz; mus.T = T;
  mus.gain = a.createGain(); mus.gain.gain.value = 0.0001; mus.gain.gain.linearRampToValueAtTime(T.vol * mus.duck, a.currentTime + 2); mus.gain.connect(master());
  mus.inp = a.createGain(); const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = T.lp;
  mus.inp.connect(lp); lp.connect(mus.gain);
  if (T.echo) { const dl = a.createDelay(1); dl.delayTime.value = T.echo[0]; const fb = a.createGain(); fb.gain.value = T.echo[1]; const wet = a.createGain(); wet.gain.value = T.echo[2]; lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(mus.gain); }
  mus.next = a.currentTime + 0.1; mus.n = 0;
  mus.timer = setInterval(() => { while (mus.next < a.currentTime + 0.6) { T.step(mus.next, mus.n++); mus.next += T.eighth; } }, 120);
}
export function stopMusic() {
  if (!mus.timer) return; clearInterval(mus.timer); mus.timer = 0;
  const g = mus.gain, a = ac; mus.gain = null; mus.inp = null;
  try { g.gain.cancelScheduledValues(a.currentTime); g.gain.setTargetAtTime(0.0001, a.currentTime, 0.2); setTimeout(() => { try { g.disconnect(); } catch (e) { /* gone */ } }, 1200); } catch (e) { /* no ctx */ }
}
export function setTrack(name) { if (!TRACKS[name]) return; prefs.track = name; if (mus.timer) { stopMusic(); startMusic(); } }
export function setMusic(on) { prefs.music = on; if (on && gestured) startMusic(); else stopMusic(); }
// duck the music while a puzzle is open so the narrator is easy to hear
export function duckMusic(on) { mus.duck = on ? 0.35 : 1; if (mus.gain && ac) mus.gain.gain.setTargetAtTime((mus.T ? mus.T.vol : 0.26) * mus.duck, ac.currentTime, 0.2); }
// In the background, stop all sound work (saves battery and keeps a phone cool); pick it up again on return.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { stopMusic(); try { if (silentEl) silentEl.pause(); if (ac && ac.state === 'running') ac.suspend(); } catch (e) { /* ok */ } }
  else if (gestured) { try { if (ac) ac.resume(); if (silentEl) silentEl.play().catch(() => {}); } catch (e) { /* ok */ } if (prefs.music) startMusic(); }
});

// ---------- narration ----------
const sleep = ms => new Promise(r => setTimeout(r, ms));
function pickVoice() {
  try {
    const vs = speechSynthesis.getVoices();
    voice = vs.find(v => /en[-_]GB/i.test(v.lang) && /(Daniel|Arthur|Male)/i.test(v.name)) ||
      vs.find(v => /en[-_]US/i.test(v.lang) && /(Samantha|Google US English|Jenny|Aria|Zira|Ava|Allison)/i.test(v.name)) ||
      vs.find(v => /^en/i.test(v.lang)) || null;
    // The Sunny Kingdom has its own storyteller: a woman with a little lilt, using voices stored on the device
    // (voices fetched over the internet start late and stutter).
    const local = vs.filter(v => /^en/i.test(v.lang) && v.localService !== false);
    cheery = [/Kate|Serena|Stephanie/i, /Moira/i, /Karen/i, /Tessa|Fiona|Martha/i, /Samantha/i, /Jenny|Aria|Ava|Allison|Zira|Female/i]
      .reduce((found, re) => found || local.find(v => re.test(v.name)), null) || voice;
  } catch (e) { /* no speech */ }
}
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (e) { /* no speech */ }

// say(text, {rate, cancel, max, quiet}) returns a promise that resolves when speech ends (or soon after if there is no voice).
// Recorded lines. One at a time: a new line stops the old one unless cancel is false, which queues it.
let speaking = [], tail = 0, turn = 0;
function stopClips() { turn++; tail = 0; speaking.forEach(s => { try { s.stop(); } catch (e) { /* ended */ } }); speaking = []; }
function playClips(urls, o) {
  const a = au(); if (!a) return Promise.resolve();
  if (o.cancel !== false) { stopClips(); try { speechSynthesis.cancel(); } catch (e) { /* none */ } }
  const mine = turn;
  return Promise.all(urls.map(u => load(a, u))).then(bufs => new Promise(res => {
    if (mine !== turn) return res();
    if (!bufs.every(Boolean)) return res(deviceSay(o.text, o));
    let at = Math.max(a.currentTime + 0.02, tail);
    bufs.forEach(b => { const s = a.createBufferSource(); s.buffer = b; s.connect(a.destination); s.start(at); at += b.duration + 0.12; speaking.push(s); });
    tail = at; setTimeout(res, Math.min(o.max || 30000, (at - a.currentTime) * 1000));
  }));
}
let kidName = () => '';
export const setNameSource = fn => { kidName = fn; };

export function say(text, o) {
  o = o || {};
  if (!prefs.voice) return sleep(o.quiet || 350);
  const world = prefs.world === 'sunny' ? 'sunny' : 'dark', urls = clipsFor(world, withoutName(text, kidName()));
  if (urls) return playClips(urls, Object.assign({ text }, o));
  if (o.cancel !== false) stopClips();
  return deviceSay(text, o);
}
function deviceSay(text, o) {
  if (!('speechSynthesis' in window)) return sleep(o.quiet || 350);
  return new Promise(res => {
    let done = false; const fin = () => { if (!done) { done = true; res(); } };
    try {
      const cancel = o.cancel !== false;
      if (cancel) speechSynthesis.cancel();
      setTimeout(() => {
        try {
          speechSynthesis.resume();
          const happy = prefs.world === 'sunny', v = happy ? cheery : voice; // the voice follows the world
          const u = new SpeechSynthesisUtterance(text); if (v) u.voice = v; u.lang = (v && v.lang) || 'en-US';
          u.rate = (o.rate || 0.85) * (happy ? 1.08 : 1); u.pitch = happy ? 1.12 : 1.0; u.volume = 1; // a small lift for Sunny; bigger changes sound robotic
          let started = false;
          u.onstart = () => { started = true; }; u.onend = fin; u.onerror = fin;
          setTimeout(() => { if (!started) fin(); }, 1100);
          setTimeout(fin, o.max || 6500);
          speechSynthesis.speak(u);
        } catch (e) { fin(); }
      }, cancel ? 80 : 0);
    } catch (e) { fin(); }
  });
}
export function saveForOffline() {
  if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return;
  clipsReady.then(() => trickle(allClips(prefs.world === 'sunny' ? 'sunny' : 'dark'), 'lmm-offline-audio-' + (prefs.world === 'sunny' ? 'sunny' : 'dark')));
}
export function stopSay() { stopClips(); try { speechSynthesis.cancel(); } catch (e) { /* none */ } }
// Fetch a list of files into the offline copy in the background: one at a time, only when the browser is idle,
// and only once per set of files (remembered, so later visits do no work at all).
export function trickle(urls, key) {
  const sig = urls.length + ':' + (urls[0] || '') + ':' + (urls[urls.length - 1] || '');
  try { if (localStorage.getItem(key) === sig) return; } catch (e) { /* storage blocked */ }
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 3000 }) : f => setTimeout(f, 250);
  let fails = 0;
  const next = i => {
    if (i >= urls.length) { if (!fails) try { localStorage.setItem(key, sig); } catch (e) { /* ok */ } return; }
    if (document.hidden) { setTimeout(next, 2000, i); return; }
    fetch(urls[i]).then(r => { if (!r.ok) fails++; return r.arrayBuffer(); }).catch(() => { fails++; }).then(() => idle(() => next(i + 1)));
  };
  idle(() => next(0));
}
