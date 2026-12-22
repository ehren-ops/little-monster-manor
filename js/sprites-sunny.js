// Sunny Kingdom heroes and friends. Same sizes and poses as the Manor sprites in sprites.js.
export const SUN_HEROES = ['ro', 'lu', 'cl', 'so', 'br', 'sp'];
export const SUN_NAMES = { ro: 'Princess Rosie', lu: 'Fairy Lumi', cl: 'Clover the Bunny', so: 'Prince Sol', br: 'Bruno the Bear', sp: 'Sprout the Elf' };

const SP = {
  ro: { s: '#ffd9bd', ss: '#efb796', h: '#8a4a22', hh: '#c47a3a', o: '#ff7fb0', os: '#e05a92', i: '#3a8a5a', leg: '#ffd9bd', shoe: '#d8417a' },
  lu: { s: '#c98a62', ss: '#a86c48', h: '#8a5ae0', hh: '#b992ff', o: '#5fd8b8', os: '#38b294', i: '#7a4ad0', leg: '#c98a62', shoe: '#8a5ae0' },
  cl: { s: '#fbf6ee', ss: '#ddd2c4', h: '#fbf6ee', hh: '#ffffff', o: '#ffc83d', os: '#e0a41e', i: '#c04a7a', leg: '#fbf6ee', shoe: '#ddd2c4' },
  so: { s: '#f6c9a0', ss: '#dca87e', h: '#ffcf3a', hh: '#ffe894', o: '#3f8ce8', os: '#2a6cc0', i: '#2a5aa0', leg: '#f4f0ff', shoe: '#7a4424' },
  br: { s: '#b0733e', ss: '#8f5a2c', h: '#b0733e', hh: '#cf9258', o: '#ff7a5a', os: '#d85a3c', i: '#3a2412', leg: '#8f5a2c', shoe: '#6a3f1c' },
  sp: { s: '#f2cfa6', ss: '#d4ab80', h: '#c8501e', hh: '#ee7a3a', o: '#4fbf4a', os: '#35933a', i: '#2a7a3a', leg: '#7a5a30', shoe: '#2f7a34' }
};

export function sunChibi(r, x, y, t, f = 0, pose = {}) {
  const p = SP[t], ls = pose.ls || 0, rs = pose.rs || 0, ll = pose.ll || 0, rl = pose.rl || 0, al = pose.al || 0, ar = pose.ar || 0;
  const animal = t === 'cl' || t === 'br';
  // behind the body: wings, long hair, tail
  if (t === 'lu') { const w = f % 2; r(x - 5, y + 11 + w, 7, 8, '#dff4ff'); r(x + 16, y + 11 + w, 7, 8, '#dff4ff'); r(x - 4, y + 18 + w, 5, 5, '#bfe6ff'); r(x + 17, y + 18 + w, 5, 5, '#bfe6ff'); r(x - 3, y + 13 + w, 2, 2, '#ff9ac8'); r(x + 19, y + 13 + w, 2, 2, '#ff9ac8'); }
  if (t === 'ro') { r(x, y + 3, 2, 17, p.h); r(x + 16, y + 3, 2, 17, p.h); r(x + 1, y + 18, 2, 2, p.h); r(x + 15, y + 18, 2, 2, p.h); }
  for (let i = 0; i < 4; i++) { r(x + 6 + ls, y + 21 + i - ll, 2, 1, p.leg); r(x + 10 + rs, y + 21 + i - rl, 2, 1, p.leg); }
  r(x + 5 + ls, y + 25 - ll, 4, 2, p.shoe); r(x + 10 + rs, y + 25 - rl, 4, 2, p.shoe);
  r(x + 5, y + 14, 8, 7, p.o); r(x + 11, y + 14, 2, 7, p.os);
  if (!pose.up) { r(x + 3, y + 15 + al, 2, 5, p.o); r(x + 13, y + 15 + ar, 2, 5, p.os); r(x + 3, y + 20 + al, 2, 1, p.s); r(x + 13, y + 20 + ar, 2, 1, p.s); }
  if (t === 'ro' || t === 'cl') { r(x + 3, y + 18, 12, 3, p.o); r(x + 2, y + 21, 14, 2, p.o); r(x + 12, y + 18, 3, 5, p.os); r(x + 2, y + 22, 14, 1, '#fff'); }
  if (t === 'ro') { r(x + 8, y + 16, 2, 2, '#ffe14a'); r(x + 5, y + 19, 1, 1, '#fff'); r(x + 12, y + 20, 1, 1, '#fff'); }
  if (t === 'lu') { r(x + 3, y + 19, 12, 3, p.o); r(x + 4, y + 22, 2, 1, p.o); r(x + 8, y + 22, 2, 1, p.o); r(x + 12, y + 22, 2, 1, p.os); r(x + 6, y + 14, 6, 1, '#ffe14a'); r(x + 17, y + 8, 1, 14, '#c89a3a'); r(x + 16, y + 5, 3, 3, '#ffe14a'); r(x + 17, y + 4, 1, 5, '#fff3b0'); }
  if (t === 'cl') { r(x + 7, y + 16, 4, 3, '#fff'); r(x + 8, y + 17, 2, 1, '#3fb86a'); }
  if (t === 'so') { r(x + 6, y + 14, 6, 7, p.o); r(x + 5, y + 18, 8, 1, '#c89a3a'); r(x + 8, y + 14, 2, 4, '#e0364f'); r(x + 4, y + 14, 2, 3, '#ffe14a'); r(x + 12, y + 14, 2, 3, '#ffe14a'); }
  if (t === 'br') { r(x + 6, y + 16, 6, 4, '#ffd9a0'); r(x + 8, y + 15, 2, 1, '#fff'); }
  if (t === 'sp') { r(x + 4, y + 20, 10, 2, p.o); r(x + 5, y + 22, 2, 1, p.o); r(x + 11, y + 22, 2, 1, p.o); r(x + 5, y + 18, 8, 1, '#7a5a30'); r(x + 8, y + 18, 2, 1, '#ffe14a'); }
  if (pose.up) { r(x - 1, y + 14, 5, 2, p.o); r(x - 2, y + 5, 2, 11, p.o); r(x - 2, y + 3, 2, 2, p.s); r(x + 14, y + 14, 5, 2, p.os); r(x + 18, y + 5, 2, 11, p.os); r(x + 18, y + 3, 2, 2, p.s); }
  // head
  r(x + 4, y, 10, 1, p.s); r(x + 2, y + 1, 14, 1, p.s); r(x + 1, y + 2, 16, 10, p.s); r(x + 2, y + 12, 14, 1, p.s); r(x + 4, y + 13, 10, 1, p.ss); r(x + 15, y + 3, 2, 9, p.ss);
  if (!animal) {
    r(x + 3, y - 1, 12, 1, p.h); r(x + 1, y, 16, 4, p.h); r(x + 4, y, 4, 1, p.hh); r(x + 9, y + 1, 3, 1, p.hh);
    r(x + 1, y + 4, 3, 2, p.h); r(x + 6, y + 4, 2, 1, p.h); r(x + 10, y + 4, 3, 1, p.h); r(x + 15, y + 4, 2, 3, p.h);
  }
  if (t === 'cl') { const tw = f % 2; r(x + 3, y - 11 + tw, 4, 13, p.s); r(x + 11, y - 11, 4, 12, p.s); r(x + 4, y - 9 + tw, 2, 8, '#ffb0c8'); r(x + 12, y - 9, 2, 8, '#ffb0c8'); r(x + 3, y - 2, 4, 3, p.s); r(x + 1, y - 1, 3, 2, '#ff7fb0'); }
  if (t === 'br') { r(x + 1, y - 3, 5, 5, p.h); r(x + 12, y - 3, 5, 5, p.h); r(x + 2, y - 2, 3, 3, '#ffd9a0'); r(x + 13, y - 2, 3, 3, '#ffd9a0'); r(x + 3, y, 12, 1, p.h); r(x + 5, y + 8, 8, 5, '#ffd9a0'); }
  // face
  r(x + 4, y + 6, 3, 4, '#2a1a30'); r(x + 11, y + 6, 3, 4, '#2a1a30'); r(x + 4, y + 8, 3, 2, p.i); r(x + 11, y + 8, 3, 2, p.i); r(x + 4, y + 6, 1, 1, '#fff'); r(x + 11, y + 6, 1, 1, '#fff');
  r(x + 2, y + 10, 2, 1, '#ff8fa8'); r(x + 14, y + 10, 2, 1, '#ff8fa8');
  if (t === 'br') { r(x + 8, y + 9, 2, 2, '#3a2412'); r(x + 8, y + 12, 2, 1, '#7a3a2a'); }
  else if (t === 'cl') { r(x + 8, y + 10, 2, 1, '#ff7fa0'); r(x + 8, y + 11, 2, 1, '#6a2236'); r(x + 8, y + 12, 2, 1, '#fff'); }
  else r(x + 8, y + 11, 2, 1, '#a0364a');
  // hats and crowns
  if (t === 'ro') { r(x + 5, y - 3, 8, 2, '#ffd25a'); r(x + 5, y - 5, 2, 2, '#ffd25a'); r(x + 8, y - 6, 2, 3, '#ffd25a'); r(x + 11, y - 5, 2, 2, '#ffd25a'); r(x + 8, y - 3, 2, 1, '#e0366f'); }
  if (t === 'lu') { r(x - 1, y - 1, 4, 5, p.h); r(x + 15, y - 1, 4, 5, p.h); r(x + 6, y - 2, 2, 2, '#ff9ac8'); r(x + 10, y - 2, 2, 2, '#ffe14a'); }
  if (t === 'so') { r(x + 3, y + 1, 12, 1, '#c89a3a'); r(x + 8, y - 1, 2, 2, '#ffe14a'); r(x + 8, y + 1, 2, 1, '#e0364f'); r(x + 1, y + 4, 2, 4, p.h); }
  if (t === 'sp') { r(x - 2, y + 6, 3, 3, p.s); r(x + 17, y + 6, 3, 3, p.ss); r(x + 2, y - 2, 14, 3, p.o); r(x + 5, y - 6, 9, 4, p.o); r(x + 8, y - 9, 5, 3, p.os); r(x + 11, y - 11, 3, 2, p.os); r(x + 13, y - 12, 4, 2, '#9fe070'); r(x + 2, y, 14, 1, p.os); }
}

// Friends are 16 wide sprites drawn at 2x, like the Manor monsters. f = animation frame.
export const SUN_MON = {
  flora(r, x, y, f) { // Flora the Butterfly
    const o = f % 2 ? 1 : 0, a = '#ff8ac0', b = '#ffd25a', c = '#7fd0ff';
    r(x + o, y + 1, 7 - o, 8, a); r(x + 9, y + 1, 7 - o, 8, a); r(x + 1 + o, y + 9, 6 - o, 6, c); r(x + 9, y + 9, 6 - o, 6, c);
    r(x + 2 + o, y + 3, 3, 3, b); r(x + 11 - o, y + 3, 3, 3, b); r(x + 3, y + 11, 2, 2, '#fff'); r(x + 11, y + 11, 2, 2, '#fff');
    r(x + 7, y + 4, 2, 12, '#6a3a8a'); r(x + 6, y + 2, 4, 4, '#8a52b0'); r(x + 5, y - 1, 1, 3, '#6a3a8a'); r(x + 10, y - 1, 1, 3, '#6a3a8a'); r(x + 4, y - 2, 2, 2, b); r(x + 10, y - 2, 2, 2, b);
    r(x + 6, y + 3, 1, 1, '#fff'); r(x + 9, y + 3, 1, 1, '#fff'); r(x + 7, y + 5, 2, 1, '#ffd0e4');
  },
  chirp(r, x, y, f) { // Professor Chirp, a bluebird with reading glasses
    const b = '#4aa8f0', bs = '#2a80c8', w = f % 2;
    r(x + 4, y + 2, 9, 3, b); r(x + 3, y + 4, 11, 11, b); r(x + 12, y + 5, 2, 9, bs); r(x + 5, y + 10, 7, 5, '#eaf6ff'); r(x + 7, y, 3, 3, b); r(x + 9, y - 1, 2, 2, b);
    r(x + 4, y + 5, 4, 4, '#fff'); r(x + 9, y + 5, 4, 4, '#fff'); r(x + 5, y + 6, 2, 2, '#1a1028'); r(x + 10, y + 6, 2, 2, '#1a1028');
    r(x + 3, y + 4, 5, 1, '#c89a3a'); r(x + 9, y + 4, 5, 1, '#c89a3a'); r(x + 3, y + 9, 5, 1, '#c89a3a'); r(x + 9, y + 9, 5, 1, '#c89a3a'); r(x + 3, y + 5, 1, 4, '#c89a3a'); r(x + 13, y + 5, 1, 4, '#c89a3a'); r(x + 8, y + 6, 1, 1, '#c89a3a');
    r(x + 7, y + 9, 3, 2, '#ffb03a'); r(x + 8, y + 11, 1, 1, '#ffb03a');
    r(x + 1, y + 8 + w * 2, 3, 5, bs); r(x + 13, y + 8 + w * 2, 3, 5, bs); r(x + 5, y + 15, 2, 2, '#ffb03a'); r(x + 10, y + 15, 2, 2, '#ffb03a');
  },
  ladybug(r, x, y, f) { // Sir Ladybug
    const b = f % 2;
    r(x + 4, y + 7, 9, 2, '#e8384a'); r(x + 2, y + 9, 13, 8, '#e8384a'); r(x + 3, y + 17, 11, 1, '#b82436'); r(x + 8, y + 7, 1, 11, '#241424');
    r(x + 4, y + 10, 2, 2, '#241424'); r(x + 11, y + 10, 2, 2, '#241424'); r(x + 5, y + 14, 2, 2, '#241424'); r(x + 11, y + 14, 2, 2, '#241424'); r(x + 3, y + 9, 2, 1, '#ff8a92');
    r(x + 5, y + 2, 7, 6, '#2c1c34'); r(x + 6, y + 4, 2, 2, '#fff'); r(x + 10, y + 4, 2, 2, '#fff'); r(x + 7, y + 7, 3, 1, '#ff9ac0');
    r(x + 6, y, 5, 2, '#ffd25a'); r(x + 8, y - 2, 1, 2, '#ffd25a'); r(x + 4, y + 1 - b, 1, 2, '#2c1c34'); r(x + 12, y + 1 - b, 1, 2, '#2c1c34');
    r(x + 3, y + 18, 3, 2, '#241424'); r(x + 11, y + 18, 3, 2, '#241424'); r(x + 15, y + 8 - b, 1, 10, '#c0c6dc'); r(x + 14, y + 17 - b, 3, 1, '#c89a3a');
  },
  swan(r, x, y, f) { // Lily the Swan
    const w = '#ffffff', ws = '#d6e4f4', b = f % 2;
    r(x + 1, y + 11, 13, 7, w); r(x + 3, y + 18, 10, 1, ws); r(x, y + 9, 3, 4, w); r(x + 3, y + 10 - b, 8, 5, ws); r(x + 4, y + 10 - b, 6, 3, w);
    r(x + 11, y + 4, 3, 9, w); r(x + 10, y + 1, 5, 5, w); r(x + 15, y + 4, 3, 2, '#ff9a2a'); r(x + 13, y + 2, 1, 2, '#1a1028'); r(x + 12, y + 5, 1, 1, '#ff9ac0');
    r(x + 10, y - 1, 4, 2, '#ff8ac0'); r(x + 11, y - 2, 2, 1, '#ffd25a');
    r(x - 1, y + 19, 6, 1, '#8fd8ff'); r(x + 9, y + 19, 7, 1, '#8fd8ff');
  },
  unicorn(r, x, y, f) { // Starlight the Unicorn
    const w = '#ffffff', ws = '#dccdf2', b = f % 2;
    r(x + 1, y + 9, 11, 7, w); r(x + 2, y + 15, 10, 1, ws); r(x + 9, y + 4, 4, 8, w); r(x + 9, y + 2, 7, 6, w); r(x + 14, y + 5, 3, 4, w); r(x + 14, y + 8, 3, 1, ws);
    r(x + 12, y - 4, 2, 6, '#ffd25a'); r(x + 13, y - 6, 1, 2, '#ffd25a'); r(x + 9, y, 2, 3, w);
    r(x + 12, y + 4, 2, 2, '#3a2a6a'); r(x + 12, y + 4, 1, 1, '#fff'); r(x + 14, y + 7, 1, 1, '#ff9ac0');
    r(x + 7, y + 2, 3, 3, '#ff8ac0'); r(x + 6, y + 5, 3, 3, '#ffd25a'); r(x + 6, y + 8, 3, 3, '#6fd8b8'); r(x, y + 9 + b, 2, 3, '#ff8ac0'); r(x - 1, y + 12 + b, 2, 3, '#b992ff'); r(x, y + 15 + b, 2, 2, '#7fd0ff');
    r(x + 2, y + 16, 2, 4, w); r(x + 5, y + 16, 2, 4 - b, ws); r(x + 8, y + 16, 2, 4 - b, ws); r(x + 10, y + 16, 2, 4, w);
    r(x + 2, y + 20, 2, 1, '#ffd25a'); r(x + 10, y + 20, 2, 1, '#ffd25a');
  },
  twinkle(r, x, y, f) { // Twinkle the Gem Sprite
    const a = '#8fe6ff', b = '#4ab8e8', c = '#e8fbff';
    r(x + 7, y, 2, 2, a); r(x + 5, y + 2, 6, 2, a); r(x + 3, y + 4, 10, 2, a); r(x + 2, y + 6, 12, 4, a); r(x + 3, y + 10, 10, 3, b); r(x + 5, y + 13, 6, 2, b); r(x + 7, y + 15, 2, 2, b);
    r(x + 4, y + 4, 2, 2, c); r(x + 6, y + 2, 2, 2, c); r(x + 5, y + 7, 2, 3, '#1a2a4a'); r(x + 9, y + 7, 2, 3, '#1a2a4a'); r(x + 5, y + 7, 1, 1, '#fff'); r(x + 9, y + 7, 1, 1, '#fff'); r(x + 4, y + 10, 2, 1, '#ff9ac0'); r(x + 10, y + 10, 2, 1, '#ff9ac0'); r(x + 7, y + 11, 2, 1, '#1a2a4a');
    const w = f % 2 ? 0 : 2; r(x - 1, y + 5 + w, 3, 4, '#ffd0ec'); r(x + 14, y + 5 + w, 3, 4, '#ffd0ec');
    if (f % 4 < 2) { r(x, y + 1, 1, 3, '#fff'); r(x - 1, y + 2, 3, 1, '#fff'); } else { r(x + 15, y + 13, 1, 3, '#fff'); r(x + 14, y + 14, 3, 1, '#fff'); }
  },
  sunbeam(r, x, y, f, crown) { // Princess Sunbeam (the crown appears once it is returned)
    const b = f % 2;
    r(x + 3, y + 2, 14, 12, '#ffc83d'); r(x + 2, y + 8, 3, 10, '#ffc83d'); r(x + 15, y + 8, 3, 10, '#e8a81e');
    r(x + 5, y + 3, 10, 9, '#ffd9bd'); r(x + 5, y + 2, 10, 2, '#ffc83d'); r(x + 6, y + 6, 3, 2, '#3a2a5a'); r(x + 11, y + 6, 3, 2, '#3a2a5a'); r(x + 6, y + 6, 1, 1, '#fff'); r(x + 11, y + 6, 1, 1, '#fff'); r(x + 5, y + 9, 2, 1, '#ff8fa8'); r(x + 13, y + 9, 2, 1, '#ff8fa8'); r(x + 8, y + 10, 4, 1, '#c0455a');
    r(x + 7, y + 12, 6, 4, '#ff9a5a'); r(x + 5, y + 15, 10, 4, '#ffb46a'); r(x + 3, y + 18, 14, 5, '#ffcf80'); r(x + 3, y + 22, 14, 1, '#fff'); r(x + 9, y + 13, 2, 2, '#fff'); r(x + 5, y + 12 + b, 2, 5, '#ffd9bd'); r(x + 13, y + 12 - b, 2, 5, '#ffd9bd');
    r(x + 9, y + 18, 2, 4, '#ff8ac0'); r(x + 8, y + 19, 4, 2, '#ff8ac0');
    if (crown) { r(x + 5, y - 1, 10, 3, '#ffe14a'); r(x + 5, y - 4, 2, 3, '#ffe14a'); r(x + 9, y - 5, 2, 4, '#ffe14a'); r(x + 13, y - 4, 2, 3, '#ffe14a'); r(x + 9, y, 2, 2, '#e0366f'); }
  }
};
export const SUN_WIDE = { sunbeam: 20 };
