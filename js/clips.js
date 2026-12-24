// Recorded narrator lines and sound effects (made by tools/make-audio.mjs). Anything without a recording
// falls back to the device voice or the built in synth sounds, so the game always works.
const BASE = /\/legacy\//.test(location.pathname) ? '../audio/' : 'audio/';
let list = { dark: {}, sunny: {}, sfx: {} };
const buffers = new Map();
export const clipsReady = fetch(BASE + 'manifest.json').then(r => (r.ok ? r.json() : null)).then(m => { if (m) list = Object.assign(list, m); }).catch(() => {});

export const lineKey = text => String(text).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// A line is played sentence by sentence, so common pieces ("Wonderful!") are recorded once.
export const sentences = text => String(text).match(/[^.!?]+[.!?]*/g) || [];
// Names typed by a child cannot be recorded ahead of time, so they are left out of the spoken line.
export function withoutName(text, name) {
  if (!name) return text;
  const n = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return String(text).replace(new RegExp(',? *\\b' + n + '\\b', 'g'), '');
}
// Big sums ("thirty four plus twenty five") are too many to record one by one, so they are joined from number words.
const PART = /^(one hundred|plus|minus|is|and|makes|leaves|take away|(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)( (one|two|three|four|five|six|seven|eight|nine))?|[a-z]+)( |$)/;
function stitch(have, key) {
  if (!/\b(plus|minus)\b/.test(key)) return null;
  const out = []; let rest = key;
  while (rest) { const m = PART.exec(rest); if (!m || !have[m[1]]) return null; out.push(have[m[1]]); rest = rest.slice(m[0].length); }
  return out;
}
// The files to play for a line, or null if any part of it has no recording (never mix two voices in one line).
export function clipsFor(world, text) {
  const have = list[world] || {}, keys = sentences(text).map(lineKey).filter(Boolean);
  const files = keys.map(k => have[k] ? [have[k]] : stitch(have, k));
  if (!keys.length || !files.every(Boolean)) return null;
  return [].concat(...files).map(f => BASE + world + '/' + f);
}
export const sfxFile = (world, name) => { const f = list.sfx[world + '/' + name] || list.sfx[name]; return f ? BASE + 'sfx/' + f : null; };

export const allClips = world => Object.values(list[world] || {}).map(f => BASE + world + '/' + f).concat(Object.values(list.sfx || {}).map(f => BASE + 'sfx/' + f));

export function load(ac, url) {
  if (!buffers.has(url)) {
    buffers.set(url, fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); })
      .then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))) // callback form, for iOS 12
      .catch(() => { buffers.delete(url); return null; }));
  }
  return buffers.get(url);
}
export const loaded = new Map(); // url to decoded buffer, so a sound effect can start at once
export const warm = (ac, url) => load(ac, url).then(b => { if (b) loaded.set(url, b); return b; });
