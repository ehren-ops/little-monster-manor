// Offline support: every file the game needs is cached on first load.
// Bump VERSION when you want installed copies to drop the old cache right away.
const VERSION = 'lmm-v4';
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
  "./js/clips.js",
  "./js/engine.js",
  "./js/game.js",
  "./js/hd-assets.js",
  "./js/hd-critters.js",
  "./js/hd-frames.js",
  "./js/hd.js",
  "./js/hires.js",
  "./js/icons.js",
  "./js/levels-sunny.js",
  "./js/levels.js",
  "./js/main.js",
  "./js/pieces.js",
  "./js/puzzles/art-extra.js",
  "./js/puzzles/art.js",
  "./js/puzzles/center.js",
  "./js/puzzles/core.js",
  "./js/puzzles/manor.js",
  "./js/puzzles/maze.js",
  "./js/puzzles/sparkle.js",
  "./js/reactions.js",
  "./js/render.js",
  "./js/rooms-sunny.js",
  "./js/rooms.js",
  "./js/save.js",
  "./js/sprites-sunny.js",
  "./js/sprites.js",
  "./js/update.js",
  "./js/version.js",
  "./js/world.js",
  "./manifest.webmanifest"
];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('lmm-v') === 0 && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Network first when there is signal, so players always get the newest version. With no signal, the cached copy is used.
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Painted HD art never changes either (each file name carries its own fingerprint).
  if (/\/art\/hd\/.+\.(jpg|png|webp)$/.test(new URL(req.url).pathname)) {
    e.respondWith(caches.open('lmm-art').then(async c => (await c.match(req)) || fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; })));
    return;
  }
  // Recordings never change (the name is made from the words and the voice), so a saved copy is used first.
  if (/\/audio\/.+\.mp3$/.test(new URL(req.url).pathname)) {
    e.respondWith(caches.open('lmm-audio').then(async c => (await c.match(req)) || fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; })));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async c => {
    try {
      const r = await Promise.race([fetch(req, { cache: 'no-cache' }), new Promise((_, no) => setTimeout(no, 4000))]);
      if (r && r.ok) c.put(req, r.clone());
      return r;
    } catch (err) {
      return (await c.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? c.match('./index.html') : Response.error());
    }
  }));
});
