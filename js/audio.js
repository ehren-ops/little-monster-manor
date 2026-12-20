// Narration (device speech for now; clips arrive in milestone 6) and WebAudio sound effects.
export const prefs = { sound: true, music: true, voice: true };

let ac = null, mst = null, nb = null, voice = null;
function au() {
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    return ac;
  } catch (e) { return null; }
}
let gestured = false;
export function unlock() { au(); gestured = true; if (prefs.music && !mus.timer && !document.hidden) startMusic(); }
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
  creak() { const a = au(); if (!a || !prefs.sound || a.state !== 'running') return; const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 500; const t = a.currentTime; o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(115, t + .35); o.frequency.linearRampToValueAtTime(85, t + .6); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .08); g.gain.exponentialRampToValueAtTime(.0001, t + .65); o.connect(f); f.connect(g); g.connect(master()); o.start(t); o.stop(t + .7); noise(0, .5, .02, 'bandpass', 900); }
};

// ---------- music: a slow gothic lullaby in A minor, soft music-box melody over a warm pad, scheduled ahead with WebAudio ----------
const mus = { gain: null, inp: null, timer: 0, next: 0, n: 0, duck: 1 };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
// 16 bars of 3/4: first half moody A minor, second half lifts to C major so it stays gentle and never tense.
const CH = [[57, 60, 64], [57, 60, 64], [53, 57, 60], [55, 60, 64], [50, 53, 57], [57, 60, 64], [52, 56, 59], [57, 60, 64],
  [55, 60, 64], [55, 59, 62], [53, 57, 60], [55, 60, 64], [50, 53, 57], [57, 60, 64], [53, 57, 60], [52, 56, 59]];
const MEL = [[76, 0, 0, 81, 0, 79], [76, 0, 72, 0, 0, 0], [77, 0, 0, 81, 0, 77], [76, 0, 72, 0, 79, 0], [77, 0, 74, 0, 0, 81], [79, 0, 76, 0, 72, 0], [80, 0, 0, 83, 0, 80], [81, 0, 0, 0, 0, 0],
  [79, 0, 0, 84, 0, 79], [79, 0, 74, 0, 83, 0], [81, 0, 77, 0, 0, 72], [76, 0, 0, 79, 0, 76], [74, 0, 77, 0, 81, 0], [76, 0, 0, 72, 0, 69], [77, 0, 0, 72, 0, 0], [80, 0, 0, 76, 0, 0]];
const EIGHTH = 0.44;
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
function mstep(t, n) {
  const bar = Math.floor(n / 6) % 16, s = n % 6;
  if (s === 0) {
    CH[bar].forEach((m, i) => { mnote(hz(m), t, EIGHTH * 6.4, 'sine', 0.05, 0.9); mnote(hz(m) * 1.003, t, EIGHTH * 6.4, 'triangle', 0.018, 1.1); });
    mnote(hz(CH[bar][0] - 24), t, EIGHTH * 6, 'sine', 0.1, 0.4); // deep root, like a distant organ
    if (bar % 4 === 1) mwind(t, EIGHTH * 8, 0.035);
  }
  if (s === 3) mnote(hz(CH[bar][0] - 12), t, EIGHTH * 2.6, 'sine', 0.05, 0.05);
  const m = MEL[bar][s];
  if (m) { mnote(hz(m), t, 1.8, 'sine', 0.075, 0.006); mnote(hz(m) * 2, t, 0.45, 'sine', 0.022, 0.004); mnote(hz(m) * 3.01, t, 0.15, 'sine', 0.008, 0.002); }
  if (bar === 15 && s === 5) mnote(hz(93), t, 2.2, 'sine', 0.03, 0.01); // tiny star-bell before the loop restarts
}
export function startMusic() {
  const a = au(); if (!a || !prefs.music || mus.timer) return;
  mus.gain = a.createGain(); mus.gain.gain.value = 0.0001; mus.gain.gain.linearRampToValueAtTime(0.26 * mus.duck, a.currentTime + 2); mus.gain.connect(master());
  // warm lowpass plus a soft echo so it sounds like a big stone hall
  mus.inp = a.createGain(); const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
  const dl = a.createDelay(1); dl.delayTime.value = 0.52; const fb = a.createGain(); fb.gain.value = 0.34; const wet = a.createGain(); wet.gain.value = 0.32;
  mus.inp.connect(lp); lp.connect(mus.gain); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(mus.gain);
  mus.next = a.currentTime + 0.1; mus.n = 0;
  mus.timer = setInterval(() => { while (mus.next < a.currentTime + 0.6) { mstep(mus.next, mus.n++); mus.next += EIGHTH; } }, 120);
}
export function stopMusic() {
  if (!mus.timer) return; clearInterval(mus.timer); mus.timer = 0;
  const g = mus.gain, a = ac; mus.gain = null; mus.inp = null;
  try { g.gain.cancelScheduledValues(a.currentTime); g.gain.setTargetAtTime(0.0001, a.currentTime, 0.2); setTimeout(() => { try { g.disconnect(); } catch (e) { /* gone */ } }, 1200); } catch (e) { /* no ctx */ }
}
export function setMusic(on) { prefs.music = on; if (on && gestured) startMusic(); else stopMusic(); }
// duck the music while a puzzle is open so the narrator is easy to hear
export function duckMusic(on) { mus.duck = on ? 0.35 : 1; if (mus.gain && ac) mus.gain.gain.setTargetAtTime(0.26 * mus.duck, ac.currentTime, 0.2); }
document.addEventListener('visibilitychange', () => { if (document.hidden) stopMusic(); else if (prefs.music && gestured) startMusic(); });

// ---------- narration ----------
const sleep = ms => new Promise(r => setTimeout(r, ms));
function pickVoice() {
  try {
    const vs = speechSynthesis.getVoices();
    voice = vs.find(v => /en[-_]GB/i.test(v.lang) && /(Daniel|Arthur|Male)/i.test(v.name)) ||
      vs.find(v => /en[-_]US/i.test(v.lang) && /(Samantha|Google US English|Jenny|Aria|Zira|Ava|Allison)/i.test(v.name)) ||
      vs.find(v => /^en/i.test(v.lang)) || null;
  } catch (e) { /* no speech */ }
}
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (e) { /* no speech */ }

// say(text, {rate, cancel, max, quiet}) returns a promise that resolves when speech ends (or soon after if there is no voice).
export function say(text, o) {
  o = o || {};
  if (!prefs.voice || !('speechSynthesis' in window)) return sleep(o.quiet || 350);
  return new Promise(res => {
    let done = false; const fin = () => { if (!done) { done = true; res(); } };
    try {
      const cancel = o.cancel !== false;
      if (cancel) speechSynthesis.cancel();
      setTimeout(() => {
        try {
          speechSynthesis.resume();
          const u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.lang = (voice && voice.lang) || 'en-US';
          u.rate = o.rate || 0.85; u.pitch = 1.0; u.volume = 1;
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
export function stopSay() { try { speechSynthesis.cancel(); } catch (e) { /* none */ } }
