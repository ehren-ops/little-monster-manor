// Offline support: every file the game needs is cached on first load.
// Bump VERSION when you want installed copies to drop the old cache right away.
const VERSION = 'lmm-v1';
const FILES = [
  "./",
  "./css/game.css",
  "./fonts/andika-latin-400-normal.woff2",
  "./fonts/andika-latin-700-normal.woff2",
  "./fonts/fonts.css",
  "./fonts/fredoka-latin-400-normal.woff2",
  "./fonts/fredoka-latin-500-normal.woff2",
  "./fonts/fredoka-latin-600-normal.woff2",
  "./fonts/fredoka-latin-700-normal.woff2",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./index.html",
  "./js/audio.js",
  "./js/auth.js",
  "./js/engine.js",
  "./js/game.js",
  "./js/icons.js",
  "./js/levels.js",
  "./js/main.js",
  "./js/puzzles/art-extra.js",
  "./js/puzzles/art.js",
  "./js/puzzles/core.js",
  "./js/puzzles/manor.js",
  "./js/puzzles/sparkle.js",
  "./js/render.js",
  "./js/rooms.js",
  "./js/save.js",
  "./js/sprites.js",
  "./manifest.webmanifest",
];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Cache first so play is instant and works with no signal. A fresh copy is fetched in the background for next time.
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || (req.mode === 'navigate' ? c.match('./index.html') : Response.error());
  }));
});
