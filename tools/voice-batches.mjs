// Splits the lines still to record into takes: node tools/voice-batches.mjs <dark|sunny> [lines per take]
// Only lines that cannot be pieced together from shorter ones are recorded.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = p => path.join(root, p);
const code = fs.readFileSync(at('js/clips.js'), 'utf8').replace(/^const BASE.*$/m, 'const BASE = "";').replace(/^export const clipsReady.*$/m, 'export const setList = l => { list = l; };');
const clips = await import('data:text/javascript,' + encodeURIComponent(code));
const world = process.argv[2], size = Number(process.argv[3] || 50);
const lines = JSON.parse(fs.readFileSync(at('tools/voice-lines.json')))[world];
const manifest = JSON.parse(fs.readFileSync(at('audio/manifest.json')));
const pieces = ['Which one starts with', 'Which one ends with', 'Let us spell', 'Give me', 'I need', 'Find the group with', 'Please give me', 'on the plate.', 'take away', 'you gave me', 'yes', 'count by', 'plus', 'minus', 'and', 'makes', 'leaves', 'at the end'];
const have = {}, todo = [];
// shortest first, so that longer lines can be tested against the pieces already chosen
const all = [...new Set([...pieces, ...lines])].sort((a, b) => clips.lineKey(a).split(' ').length - clips.lineKey(b).split(' ').length || a.localeCompare(b));
for (const text of all) {
  const key = clips.lineKey(text);
  if (!key || have[key]) continue;
  clips.setList({ [world]: have, sfx: {} });
  if (!pieces.includes(text) && key.includes(' ') && clips.clipsFor(world, key)) continue;
  have[key] = 'x';
  if (!manifest[world][key]) todo.push(text);
}
// sentences first (stories and instructions), then single words
todo.sort((a, b) => (b.length > 22) - (a.length > 22));
const dir = at('tools/batches'); fs.mkdirSync(dir, { recursive: true });
for (const f of fs.readdirSync(dir)) if (f.startsWith(world)) fs.rmSync(path.join(dir, f));
let n = 0, i = 0;
while (i < todo.length) { const take = []; let chars = 0; while (i < todo.length && take.length < size && chars < 2200) { take.push(todo[i]); chars += todo[i].length; i++; } fs.writeFileSync(path.join(dir, `${world}-${String(++n).padStart(2, '0')}.txt`), take.join('\n') + '\n'); }
console.log(world, todo.length, 'lines,', todo.join('').length, 'characters,', n, 'takes');
