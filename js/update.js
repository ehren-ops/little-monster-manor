// Keeps saved and cached copies fresh. On load, on coming back to the app, when the network returns and every few minutes,
// the game asks the server for version.json. If the version differs, it pulls every file again and reloads,
// but only from a menu so nobody is cut off in the middle of a puzzle.
import { VERSION } from './version.js';

const legacy = /\/legacy\//.test(location.pathname);
const root = location.pathname.replace(/legacy\/[^/]*$/, '').replace(/[^/]*$/, '');
const TRY_KEY = 'lmm-update-try';
let busy = false, banner = null;

const q = id => document.getElementById(id);
const safe = () => q('game') && q('name') && q('game').hidden && q('name').hidden && !document.hidden;

function tried(v) { try { const t = JSON.parse(sessionStorage.getItem(TRY_KEY) || 'null'); return t && t.v === v && Date.now() - t.t < 5 * 60 * 1000; } catch (e) { return false; } }
function mark(v) { try { sessionStorage.setItem(TRY_KEY, JSON.stringify({ v, t: Date.now() })); } catch (e) { /* private mode */ } }

function say(text) {
  if (!banner) {
    banner = document.createElement('div');
    banner.setAttribute('style', 'position:fixed;left:50%;top:12px;transform:translateX(-50%);-webkit-transform:translateX(-50%);z-index:9999;background:#2b2448;color:#ffe38a;border:3px solid #e0a93a;border-radius:16px;padding:10px 18px;font:700 18px/1.2 Fredoka,sans-serif;box-shadow:0 4px 0 #14102a');
    document.body.appendChild(banner);
  }
  banner.textContent = text;
}

async function refresh(info) {
  const list = (legacy ? info.legacyFiles : info.files) || [];
  say('Getting the newest version...');
  // cache "reload" makes the browser skip its own saved copy; going through the offline worker also refreshes its cache
  await Promise.all(list.map(f => fetch(root + f + '?v=' + info.v, { cache: 'reload' }).catch(() => null)));
  await Promise.all(list.map(f => fetch(root + f, { cache: 'reload' }).catch(() => null)));
  try { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map(r => r.update().catch(() => null))); } catch (e) { /* no worker */ }
  mark(info.v);
  location.reload();
}

export async function checkForUpdate() {
  if (busy || navigator.onLine === false) return;
  busy = true;
  try {
    const r = await fetch(root + 'version.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return;
    const info = await r.json();
    if (!info || !info.v || info.v === VERSION || tried(info.v)) return;
    if (!safe()) return; // try again later, from a menu
    await refresh(info);
  } catch (e) { /* offline or no version file yet: keep playing */ } finally { busy = false; }
}

export function watchForUpdates() {
  checkForUpdate();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkForUpdate(); });
  addEventListener('online', checkForUpdate);
  addEventListener('pageshow', e => { if (e.persisted) checkForUpdate(); }); // page restored from the back-forward cache
  setInterval(checkForUpdate, 3 * 60 * 1000);
}
