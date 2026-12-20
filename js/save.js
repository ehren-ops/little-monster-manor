// Local save in localStorage key "lmm-save", one record per child profile.
const KEY = 'lmm-save';
export const newKid = () => ({ name: '', hero: null, diff: 'easy', lvl: 1, x: null, levels: {}, seen: {}, ms: 0, eggs: {} });
const fresh = () => ({ v: 1, cur: 0, kids: [newKid()], sound: true, music: true, voice: false, track: 'waltz', world: 'dark', vz: 3 });

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (d && Array.isArray(d.kids) && d.kids.length) { d.kids = d.kids.map(k => Object.assign(newKid(), k)); if (!(d.vz >= 2)) d.voice = false; if (!(d.vz >= 3)) d.track = 'waltz'; d.vz = 3; return Object.assign(fresh(), d); }
  } catch (e) { /* corrupt save, start over */ }
  return fresh();
}
export const data = load();
export const kid = () => data.kids[data.cur] || data.kids[0];
export function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage full or blocked */ } }

// Per level progress: hs = hotspots done, monster = path guard done, done = level finished.
export function levelState(id) {
  const k = kid();
  const s = k.levels[id] || (k.levels[id] = { hs: {}, monster: false, done: false, plays: 0 });
  return s;
}
export const pieces = id => Object.keys(levelState(id).hs).length;
// Replay keeps the play count so puzzles rotate, and keeps the seen list so new questions come first.
export function resetLevel(id) { const old = kid().levels[id] || {}, plays = (old.plays || 0) + 1; kid().levels[id] = { hs: {}, monster: false, done: false, plays, best: old.best || 0 }; kid().x = null; save(); }
export const MAX_KIDS = 2;
export function addKid() { if (data.kids.length >= MAX_KIDS) return false; data.kids.push(newKid()); data.cur = data.kids.length - 1; save(); return true; }
export function switchKid(i) { if (data.kids[i]) { data.cur = i; save(); } }
