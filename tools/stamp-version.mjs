// Writes js/version.js and version.json, and refreshes the offline file list in sw.js.
// The version is a short hash of every file the game is made from, so it changes whenever the game does.
// build-legacy.mjs runs this first, so a normal build always leaves a matching version.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const walk = (d, keep) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name), keep) : keep(e.name) ? [path.join(d, e.name).split(path.sep).join('/')] : []);

const sources = ['index.html', 'manifest.webmanifest', 'sw.js', 'tools/legacy-shim.js', 'tools/build-legacy.mjs',
  ...walk('css', n => n.endsWith('.css')), ...walk('js', n => n.endsWith('.js') && n !== 'version.js'),
  ...walk('fonts', n => /\.(woff2|css)$/.test(n)), ...walk('icons', n => n.endsWith('.png'))].sort();

// 1. The offline list in sw.js follows the files on disk.
const modern = ['./', ...sources.filter(f => !f.startsWith('tools/') && f !== 'sw.js').concat('js/version.js').sort().map(f => './' + f)];
let sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
sw = sw.replace(/const FILES = \[[\s\S]*?\n\];/, 'const FILES = ' + JSON.stringify(modern, null, 2) + ';');
fs.writeFileSync(path.join(root, 'sw.js'), sw);

// 2. Hash everything (sw.js included, now that its list is final).
const h = crypto.createHash('sha1');
for (const f of sources) { h.update(f); h.update(fs.readFileSync(path.join(root, f))); }
const v = h.digest('hex').slice(0, 10);

const assets = [...walk('fonts', n => /\.(woff2|css)$/.test(n)), ...walk('icons', n => n.endsWith('.png'))];
const files = ['index.html', ...sources.filter(f => /^(css|js)\//.test(f)), 'js/version.js', ...assets];
const legacyFiles = ['legacy/index.html', 'legacy/app.js', 'legacy/art-extra.js', 'legacy/game.css', ...assets];
fs.writeFileSync(path.join(root, 'js/version.js'), `// Written by tools/stamp-version.mjs. Do not edit.\nexport const VERSION = '${v}';\n`);
fs.writeFileSync(path.join(root, 'version.json'), JSON.stringify({ v, files: [...new Set(files)], legacyFiles }) + '\n');
console.log('version', v);
