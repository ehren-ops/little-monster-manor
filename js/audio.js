// Narration (device speech for now; clips arrive in milestone 6) and WebAudio sound effects.
export const prefs = { sound: true, voice: true };

let ac = null, mst = null, nb = null, voice = null;
function au() {
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    return ac;
  } catch (e) { return null; }
}
export function unlock() { au(); }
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
  creak() { const a = au(); if (!a || !prefs.sound || a.state !== 'running') return; const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 500; const t = a.currentTime; o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(115, t + .35); o.frequency.linearRampToValueAtTime(85, t + .6); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .08); g.gain.exponentialRampToValueAtTime(.0001, t + .65); o.connect(f); f.connect(g); g.connect(master()); o.start(t); o.stop(t + .7); noise(0, .5, .02, 'bandpass', 900); }
};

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
