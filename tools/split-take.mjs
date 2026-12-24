// Cuts one recorded take into its lines at the pauses: node tools/split-take.mjs <dark|sunny> <batch.txt> <take.mp3>
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = p => path.join(root, p);
const lineKey = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const [world, batch, take] = process.argv.slice(2);
const lines = fs.readFileSync(batch, 'utf8').trim().split('\n');
const parts = JSON.parse(execFileSync('python3', [at('tools/align.py'), batch, take], { encoding: 'utf8' }));
const speed = parts.reduce((n, p) => n + p[1] - p[0], 0) / lines.reduce((n, t) => n + t.length + 6, 0);
const want = lines.map(t => (t.length + 6) * speed);
const manifest = JSON.parse(fs.readFileSync(at('audio/manifest.json')));
fs.mkdirSync(at('audio/' + world), { recursive: true });
const odd = [];
parts.forEach(([a, b], i) => {
  const text = lines[i], file = crypto.createHash('sha1').update(world + 'v1' + text).digest('hex').slice(0, 12) + '.mp3';
  const next = i + 1 < parts.length ? parts[i + 1][0] : b + 1, prev = i ? parts[i - 1][1] : 0;
  const start = Math.max(prev, a - 0.05, 0), len = Math.min(next, b + 0.12) - start;
  if ((b - a) > 2 * want[i] + 0.7 || (b - a) < 0.45 * want[i] - 0.1) odd.push(`${i + 1} ${text} (${(b - a).toFixed(1)}s)`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', start.toFixed(3), '-t', len.toFixed(3), '-i', take, '-af', `afade=t=in:d=0.02,afade=t=out:st=${(len - 0.05).toFixed(3)}:d=0.05`, '-ac', '1', '-ar', '22050', '-b:a', '32k', at(`audio/${world}/${file}`)]);
  manifest[world][lineKey(text)] = file;
});
fs.writeFileSync(at('audio/manifest.json'), JSON.stringify(manifest));
console.log('ok', lines.length, 'lines', odd.length ? '| check: ' + odd.join('; ') : '');
