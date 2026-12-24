// Makes the narrator recordings and sound effects with ElevenLabs.
//   node tools/make-audio.mjs samples            three voices per world to listen to, in audio-samples/
//   node tools/make-audio.mjs pick dark 2        keep sample 2 as the Dark Manor voice
//   node tools/make-audio.mjs sfx | lines        make what is missing, then update audio/manifest.json
// The key is read from ELEVENLABS_API_KEY and is never written to disk. Behind a proxy set NODE_USE_ENV_PROXY=1.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = p => path.join(root, p);
const cfg = JSON.parse(fs.readFileSync(at('tools/audio-config.json')));
const lineKey = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); // same rule as js/clips.js
const hash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);

async function api(url, body, tries = 5) {
  const r = await fetch('https://api.elevenlabs.io' + url, { method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY || 'set-by-proxy', 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if ((r.status === 429 || r.status >= 500) && tries > 0) { await new Promise(x => setTimeout(x, 2000 * (6 - tries))); return api(url, body, tries - 1); }
  if (!r.ok) throw new Error(r.status + ' ' + url + ' ' + (await r.text()).slice(0, 300));
  return r;
}
const mp3 = async (url, body, file) => { const r = await api(url, body); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(await r.arrayBuffer())); };
async function pool(jobs, n = 4) { let done = 0; const q = [...jobs]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) { await q.shift()(); if (++done % 200 === 0) console.log(done, 'of', jobs.length); manifestSoon(); } })); }

const manifestPath = at('audio/manifest.json');
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath)) : { dark: {}, sunny: {}, sfx: {} };
let last = 0;
const writeManifest = () => { fs.mkdirSync(at('audio'), { recursive: true }); fs.writeFileSync(manifestPath, JSON.stringify(manifest)); };
const manifestSoon = () => { if (Date.now() - last > 5000) { last = Date.now(); writeManifest(); } };

const [cmd, a, b] = process.argv.slice(2);
if (cmd === 'samples') {
  const ids = {};
  for (const [world, v] of Object.entries(cfg.voices)) {
    const j = await (await api('/v1/text-to-voice/design', { voice_description: v.description, text: cfg.samples[world] })).json();
    fs.mkdirSync(at('audio-samples'), { recursive: true });
    ids[world] = j.previews.slice(0, 3).map((p, i) => { fs.writeFileSync(at(`audio-samples/${world}-${i + 1}.mp3`), Buffer.from(p.audio_base_64, 'base64')); return p.generated_voice_id; });
  }
  fs.writeFileSync(at('audio-samples/ids.json'), JSON.stringify(ids));
  console.log('samples written');
} else if (cmd === 'pick') {
  const ids = JSON.parse(fs.readFileSync(at('audio-samples/ids.json'))), v = cfg.voices[a];
  const j = await (await api('/v1/text-to-voice', { voice_name: v.name, voice_description: v.description, generated_voice_id: ids[a][Number(b) - 1] })).json();
  v.id = j.voice_id; fs.writeFileSync(at('tools/audio-config.json'), JSON.stringify(cfg, null, 2) + '\n');
  console.log(a, 'voice saved');
} else if (cmd === 'sfx') {
  await pool(Object.entries(cfg.sfx).map(([name, [text, secs]]) => async () => {
    const file = name.replace('/', '-') + '-' + hash(text + secs) + '.mp3';
    if (!fs.existsSync(at('audio/sfx/' + file))) await mp3('/v1/sound-generation?output_format=mp3_44100_64', { text, duration_seconds: secs, prompt_influence: 0.5 }, at('audio/sfx/' + file));
    manifest.sfx[name] = file;
  }), 3);
  writeManifest(); console.log('sound effects done');
} else if (cmd === 'lines') {
  const lines = JSON.parse(fs.readFileSync(at('tools/voice-lines.json')));
  for (const [world, list] of Object.entries(lines)) {
    const v = cfg.voices[world]; if (!v.id) throw new Error('pick a voice for ' + world + ' first');
    console.log(world, list.length, 'sentences');
    await pool(list.map(text => async () => {
      const file = hash(v.id + cfg.model + JSON.stringify(v.settings) + text) + '.mp3';
      if (!fs.existsSync(at(`audio/${world}/${file}`))) await mp3(`/v1/text-to-speech/${v.id}?output_format=${cfg.format}`, { text, model_id: cfg.model, voice_settings: v.settings }, at(`audio/${world}/${file}`));
      manifest[world][lineKey(text)] = file;
    }));
    writeManifest();
  }
  console.log('lines done');
} else console.log('usage: samples | pick <dark|sunny> <1-3> | sfx | lines');
