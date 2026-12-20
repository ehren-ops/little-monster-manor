// Local save in localStorage key "lmm-save", one record per child profile.
const KEY = 'lmm-save';
export const newKid = () => ({ name: '', hero: null, diff: 'easy', lvl: 1, x: null, levels: {}, seen: {}, ms: 0 });
const fresh = () => ({ v: 1, cur: 0, kids: [newKid()], sound: true, voice: true });

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (d && Array.isArray(d.kids) && d.kids.length) { d.kids = d.kids.map(k => Object.assign(newKid(), k)); return Object.assign(fresh(), d); }
  } catch (e) { /* corrupt save, start over */ }
  return fresh();
}
export const data = load();
export const kid = () => data.kids[data.cur] || data.kids[0];
export function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage full or blocked */ } }

// Per level progress: hs = hotspots done, monster = path guard done, done = level finished.
export function levelState(id) {
  const k = kid();
  const s = k.levels[id] || (k.levels[id] = { hs: {}, monster: false, done: false });
  return s;
}
export const pieces = id => Object.keys(levelState(id).hs).length;
export function resetLevel(id) { kid().levels[id] = { hs: {}, monster: false, done: false }; kid().x = null; save(); }
