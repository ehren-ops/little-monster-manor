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
// Lines built from a number, a word or a sound ("Let us spell cat", "thirty four plus twenty five") are too
// many to record one by one, so they are joined from shorter recordings: the longest pieces that fit.
export const TEMPLATE = /^(which one (starts|ends) with|let us spell|give me|i need|find the group with|please give me|take away|you gave me|yes|count by)\b|\b(plus|minus|and|takes? away|makes|leaves|at the end)\b/;
function stitch(have, key) {
  const words = key.split(' ');
  if (words.length > 4 && !TEMPLATE.test(key)) return null;
  const best = [];
  const from = i => {
    if (i === words.length) return [];
    if (best[i] !== undefined) return best[i];
    best[i] = null;
    for (let j = words.length; j > i; j--) { const piece = words.slice(i, j).join(' '); if (!have[piece]) continue; const rest = from(j); if (rest) { best[i] = [have[piece]].concat(rest); break; } }
    return best[i];
  };
  return from(0);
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

// Decoded narration is big (about 0.5 MB a second), so only the most recent lines are kept; older ones load
// again from the offline copy if they are ever needed. Sound effects stay in "loaded" for instant playback.
const KEEP = 40;
export function load(ac, url) {
  if (buffers.has(url)) { const p = buffers.get(url); buffers.delete(url); buffers.set(url, p); } // most recent last
  else {
    for (const k of buffers.keys()) { if (buffers.size < KEEP) break; buffers.delete(k); }
    buffers.set(url, fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); })
      .then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))) // callback form, for iOS 12
      .catch(() => { buffers.delete(url); return null; }));
  }
  return buffers.get(url);
}
export const loaded = new Map(); // url to decoded buffer, so a sound effect can start at once
export const warm = (ac, url) => load(ac, url).then(b => { if (b) loaded.set(url, b); return b; });
