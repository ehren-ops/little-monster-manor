// Builds the legacy copy of the game in /legacy for old Safari (iOS 12).
// Run:  cd tools && npm install && npm run build:legacy
// The modern source (index.html, css/, js/) is never changed. Rerun this after editing it, then commit /legacy.
import { build, transform } from 'esbuild';
import * as acorn from 'acorn';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
execFileSync(process.execPath, [path.join(root, 'tools/stamp-version.mjs')], { stdio: 'inherit' }); // version.js and version.json first
const out = path.join(root, 'legacy');
const rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const TARGET = 'safari12';
fs.mkdirSync(out, { recursive: true });

// ---------- JS ----------
await build({
  stdin: { contents: "import './tools/legacy-shim.js';\nimport './js/main.js';", resolveDir: root, sourcefile: 'legacy-entry.js' },
  bundle: true, format: 'iife', target: TARGET, outfile: path.join(out, 'app.js'), legalComments: 'none', logLevel: 'warning',
});
const art = await transform(rd('js/puzzles/art-extra.js'), { target: TARGET });
fs.writeFileSync(path.join(out, 'art-extra.js'), art.code);
for (const f of ['app.js', 'art-extra.js']) {
  acorn.parse(fs.readFileSync(path.join(out, f), 'utf8'), { ecmaVersion: 2018 }); // fails the build if newer syntax slipped in
}

// ---------- CSS ----------
const splitTop = (s, sep) => { const parts = []; let d = 0, q = '', cur = ''; for (const ch of s) { if (q) { if (ch === q) q = ''; cur += ch; continue; } if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; } if (ch === '(') d++; if (ch === ')') d--; if (ch === sep && d === 0) { parts.push(cur); cur = ''; } else cur += ch; } if (cur.trim()) parts.push(cur); return parts; };
const splitWords = s => { const parts = []; let d = 0, cur = ''; for (const ch of s.trim()) { if (ch === '(') d++; if (ch === ')') d--; if (/\s/.test(ch) && d === 0) { if (cur) parts.push(cur); cur = ''; } else cur += ch; } if (cur) parts.push(cur); return parts; };
function lowerClamp(v) { // clamp(a,b,c) -> max(a,min(b,c))
  let i;
  while ((i = v.indexOf('clamp(')) >= 0) {
    let d = 0, j = i + 5;
    for (; j < v.length; j++) { if (v[j] === '(') d++; else if (v[j] === ')') { d--; if (d === 0) break; } }
    const args = splitTop(v.slice(i + 6, j), ',').map(s => s.trim());
    if (args.length !== 3) throw new Error('bad clamp: ' + v);
    v = v.slice(0, i) + `max(${args[0]},min(${args[1]},${args[2]}))` + v.slice(j + 1);
  }
  return v;
}
// First pass: remember each selector's display / direction / wrap so gap can be mapped to margins.
const css = rd('css/game.css').replace(/:has\(\.slots\)/g, '.hs');
if (/:has\(/.test(css)) throw new Error('unhandled :has()');
const info = {};
function scan(text) {
  let i = 0;
  while (i < text.length) {
    const o = text.indexOf('{', i); if (o < 0) break;
    let d = 1, j = o + 1; for (; j < text.length && d; j++) { if (text[j] === '{') d++; else if (text[j] === '}') d--; }
    const sel = text.slice(i, o).replace(/\/\*[\s\S]*?\*\//g, '').trim(), body = text.slice(o + 1, j - 1);
    if (sel.startsWith('@media')) scan(body);
    else if (!sel.startsWith('@')) for (const s of sel.split(',').map(x => x.trim())) {
      const r = info[s] || (info[s] = {});
      for (const dc of splitTop(body, ';')) { const k = dc.indexOf(':'); if (k < 0) continue; const p = dc.slice(0, k).trim(), val = dc.slice(k + 1).trim();
        if (p === 'display') r.display = val; if (p === 'flex-direction') r.dir = val; if (p === 'place-items' && /center/.test(val)) r.pic = 1; if (/^grid-template/.test(p)) r.tmpl = 1; if (p === 'flex-wrap') r.wrap = val; if (p === 'flex-flow') { if (/column/.test(val)) r.dir = 'column'; if (/wrap/.test(val) && !/nowrap/.test(val)) r.wrap = 'wrap'; } }
    }
    i = j;
  }
}
scan(css);
// Old Safari does not reliably centre content of a <button> that is a grid container, so grid + place-items:center becomes a centred flex column.
const centredGrid = r => r && /grid/.test(r.display || '') && r.pic && !r.tmpl;
for (const r of Object.values(info)) if (centredGrid(r)) { r.display = 'flex'; r.dir = 'column'; }
const manualKind = { '#done .row-actions': 'flex', '.ibtn.diff': 'grid', '.ibtn.tog2': 'grid' }; // selectors that inherit display from another rule
const warn = [];
function lowerBlock(text) {
  let res = '', i = 0;
  while (i < text.length) {
    const o = text.indexOf('{', i);
    if (o < 0) { res += text.slice(i); break; }
    let d = 1, j = o + 1; for (; j < text.length && d; j++) { if (text[j] === '{') d++; else if (text[j] === '}') d--; }
    const head = text.slice(i, o), body = text.slice(o + 1, j - 1), sel = head.replace(/\/\*[\s\S]*?\*\//g, '').trim();
    const lead = head.slice(0, head.length - head.trimStart().length);
    if (sel.startsWith('@media') || sel.startsWith('@supports')) { res += `${head}{${lowerBlock(body)}}`; i = j; continue; }
    if (sel.startsWith('@')) { res += `${head}{${lowerClamp(body)}}`; i = j; continue; }
    const decls = [], extra = []; let gapRow = null, gapCol = null;
    const toFlex = sel.split(',').some(x => { const r = info[x.trim()]; return r && r.pic && !r.tmpl && /grid/.test(body.replace(/\s/g, '').match(/display:([a-z-]+)/) ? RegExp.$1 : ''); });
    for (const dc of splitTop(body, ';')) {
      const k = dc.indexOf(':'); if (k < 0) { if (dc.trim()) decls.push(dc.trim()); continue; }
      const p = dc.slice(0, k).trim(); let v = lowerClamp(dc.slice(k + 1).trim());
      if (p === 'inset') { const w = splitWords(v); if (w.length !== 1) throw new Error('inset with ' + w.length + ' values: ' + sel); decls.push(`top:${v}`, `right:${v}`, `bottom:${v}`, `left:${v}`); continue; }
      if (p === 'gap' || p === 'row-gap' || p === 'column-gap') {
        const w = splitWords(v);
        if (p === 'gap') { gapRow = w[0]; gapCol = w[1] || w[0]; } else if (p === 'row-gap') gapRow = w[0]; else gapCol = w[0];
        continue;
      }
      if (toFlex && p === 'display') { decls.push('display:flex', 'flex-direction:' + (sel === '.ibig' ? 'row' : 'column'), 'align-items:center', 'justify-content:center'); continue; }
      if (toFlex && (p === 'place-items' || p === 'align-content')) continue;
      decls.push(`${p}:${v}`);
    }
    if (gapRow || gapCol) {
      const sels = sel.split(',').map(s => s.trim());
      const kinds = sels.map(s => (info[s] && info[s].display) || manualKind[s] || '');
      for (const s of sels) {
        const I = info[s] || {}, disp = I.display || manualKind[s] || '';
        if (/grid/.test(disp)) { /* grid gap works in Safari 12 under the older name too */ }
        else if (/flex/.test(disp)) {
          const r = gapRow || '0px', c = gapCol || '0px', col = /column/.test(I.dir || ''), wrap = /wrap/.test(I.wrap || '') && !/nowrap/.test(I.wrap || '');
          const sib = `${s}>:not([hidden])~:not([hidden])`;
          if (wrap) extra.push(`${s}{margin:calc(${r} * -.5) calc(${c} * -.5)}${s}>*{margin:calc(${r} * .5) calc(${c} * .5)}`); // children carry half the gap, the container pulls it back in
          else extra.push(`${sib}{${col ? 'margin-top:' + r : 'margin-left:' + c}}`);
        } else warn.push(`${s} (display: "${disp}") gap ${gapRow}/${gapCol}`);
      }
      if (kinds.every(k => /grid/.test(k))) { if (gapRow) decls.push(`grid-row-gap:${gapRow}`); if (gapCol) decls.push(`grid-column-gap:${gapCol}`); }
    }
    res += `${lead}${sel}{${decls.join(';')}}${extra.join('')}`; i = j;
  }
  return res;
}
let legacyCss = lowerBlock(css);
if (warn.length) { console.error('GAP rules with unknown display (check by hand):\n  ' + warn.join('\n  ')); process.exitCode = 1; }
for (const bad of [/clamp\(/, /\binset\s*:/, /:has\(/, /(^|[;{])\s*gap\s*:/]) if (bad.test(legacyCss)) throw new Error('CSS still contains ' + bad);
// A wrap container that sits directly inside #fit gets its own negative margin and #fit's child margin; combine them so the sum matches the gap.
const wrapGap = {};
for (const m of legacyCss.matchAll(/(^|\})([^{}@]+)\{margin:calc\((.+?) \* -\.5\) calc\((.+?) \* -\.5\)\}/g)) wrapGap[m[2].trim()] = [m[3], m[4]];
if (wrapGap['#fit']) {
  const [pr, pc] = wrapGap['#fit'];
  for (const [s, [r, c]] of Object.entries(wrapGap)) if (s !== '#fit' && /^\.[a-z]+$/.test(s)) legacyCss += `#fit>${s}{margin:calc(${pr} * .5 - ${r} * .5) calc(${pc} * .5 - ${c} * .5)}\n`;
}
legacyCss += `
/* Icons and pictures sit dead centre in round and big buttons even if the browser mishandles flex or grid inside a button */
.pad{position:relative}
.corner>svg,.corner>canvas,.pad>svg{position:absolute;left:50%;top:50%;margin:0;-webkit-transform:translate(-50%,-50%);transform:translate(-50%,-50%)}
.ibtn>svg,.ibtn>.gl,.diff>svg,.world>.gl{margin-left:auto;margin-right:auto}
.srow{display:flex;align-items:center}.srow b{flex:1;min-width:0}.srow .sw{margin-left:10px}
/* answer rows carry margins instead of gap here, so reserve a little more height before the answers appear */
.choices.far:empty{min-height:calc(max(76px,min(25vh,124px)) + max(10px,min(3vh,20px)))}
`;
legacyCss += '\n/* #fit turns into a grid on slot puzzles, where the margin stand-in for gap must not apply */\n#fit.hs{margin:0}#fit.hs>*{margin:0}\n';
fs.writeFileSync(path.join(out, 'game.css'), legacyCss);

// ---------- HTML ----------
const overlay = `<script>
(function(){
  var box;
  function show(m){
    try{
      if(!box){box=document.createElement('div');box.setAttribute('style','position:fixed;left:8px;right:8px;top:8px;z-index:99999;background:#7a1020;color:#fff;font:14px/1.35 -apple-system,Helvetica,Arial,sans-serif;padding:10px 12px;border-radius:10px;max-height:60%;overflow:auto;word-break:break-word');box.onclick=function(){box.style.display='none'};(document.body||document.documentElement).appendChild(box);}
      box.style.display='block';box.appendChild(document.createTextNode(m+'  '));box.appendChild(document.createElement('br'));
    }catch(e){}
  }
  window.onerror=function(msg,src,line,col){show('Error: '+msg+' ('+String(src||'').split('/').pop()+':'+line+':'+col+') Tap to close.');};
  window.addEventListener('unhandledrejection',function(e){show('Promise error: '+(e.reason&&e.reason.message||e.reason));});
})();
</script>`;
let html = rd('index.html')
  .replace(/<script>\s*\/\* Old browsers[\s\S]*?<\/script>/, '') // the legacy copy must not redirect again
  .replace('<link rel="manifest" href="manifest.webmanifest">\n', '')
  .replace(/(href|src)="(icons|fonts)\//g, '$1="../$2/')
  .replace('href="css/game.css"', 'href="game.css"')
  .replace('<script src="js/puzzles/art-extra.js"></script>', '<script src="art-extra.js"></script>')
  .replace('<script type="module" src="js/main.js"></script>', '<script src="app.js"></script>')
  .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + overlay);
if (/Old browsers|js\/main\.js|css\/game\.css|manifest\.webmanifest/.test(html)) throw new Error('legacy html still points at modern files');
fs.writeFileSync(path.join(out, 'index.html'), html);

// ---------- Offline worker ----------
const listDir = d => fs.readdirSync(path.join(root, d)).filter(f => !f.startsWith('.')).map(f => `../${d}/${f}`);
const FILES = ['./', './index.html', './app.js', './art-extra.js', './game.css', ...listDir('fonts'), ...listDir('icons')];
const swSrc = rd('sw.js');
const swLegacy = `// Offline support for the legacy build. Network first, cached copy when there is no signal.
const VERSION = 'lmm-legacy-v1';
const FILES = ${JSON.stringify(FILES, null, 2)};
` + swSrc.slice(swSrc.indexOf("self.addEventListener('install'"))
  .replace("ks.filter(k => k !== VERSION)", "ks.filter(k => k.indexOf('lmm-legacy-') === 0 && k !== VERSION)");
fs.writeFileSync(path.join(out, 'sw.js'), swLegacy);
acorn.parse(swLegacy, { ecmaVersion: 2018 });
console.log('legacy build written to', out);
