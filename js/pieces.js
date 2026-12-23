// What each room's pieces build. Every item is drawn as separate parts in a 100 x 100 box, one per glowing thing,
// in the order they are won. The same shapes feed the reward card (SVG) and the counter at the top (canvas).
const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z`;
const ring = (x, y, r, hole) => circle(x, y, r) + `M${x - hole} ${y}a${hole} ${hole} 0 1 1 ${hole * 2} 0a${hole} ${hole} 0 1 1 ${-hole * 2} 0z`; // wound the other way, so it is cut out
const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
const star = (x, y, r) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; return (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); }).join('L') + 'z';
const rays = (x, y, a, b, n) => Array.from({ length: n }, (_, i) => { const t = i * 2 * Math.PI / n, p = (r, d) => (x + Math.cos(t + d) * r).toFixed(1) + ' ' + (y + Math.sin(t + d) * r).toFixed(1); return `M${p(a, -0.25)}L${p(b, 0)}L${p(a, 0.25)}z`; }).join('');
const part = (name, ...shapes) => ({ name, shapes }); // a shape is [colour, path]
const GOLD = '#ffd25a', DEEP = '#c89a3a', PALE = '#fff3b0', PINK = '#ff8fc0', ROSE = '#e0457f', MINT = '#7fd8a0', LEAF = '#3faf5f', SKY = '#7fd0ff', PLUM = '#8a5ad0', LILAC = '#c9a8ff', WHITE = '#ffffff', INK = '#2a1a3c', RED = '#d8354a', SILVER = '#cfd4e8', STEEL = '#8b93b5';

// keys share a shaft and teeth; the top of each one is different
const shaft = c => part('key stick', [c, box(44, 38, 12, 52)], [PALE, box(46, 40, 3, 48)]);
const teeth = c => part('key teeth', [c, 'M56 68h20v9h-9v5h13v9H56z']);
const bookTop = (cover, page) => part('story book', [cover, 'M18 8Q34 2 50 10Q66 2 82 8V40Q66 34 50 42Q34 34 18 40z'], [page, 'M23 12Q36 8 47 14V35Q36 29 23 33zM53 14Q64 8 77 12V33Q64 29 53 35z']);
const lantern = (metal, glass) => [
  part('lantern base', [metal, 'M30 76h40l7 16H23z'], [PALE, box(32, 79, 36, 3)]),
  part('lantern glass', [glass, 'M32 34h36l2 42H30z'], [metal, box(30, 34, 4, 42) + box(66, 34, 4, 42)]),
  part('lantern top', [metal, 'M24 34L40 18h20l16 16z'], [metal, 'M38 18a12 12 0 1 1 24 0h-6a6 6 0 1 0 -12 0z']),
  part('flame', ['#ff8a2a', 'M50 40Q66 58 60 66Q58 73 50 73Q42 73 40 66Q34 58 50 40z'], ['#ffe14a', 'M50 54Q58 64 55 69Q50 74 45 69Q42 64 50 54z'])
];
const bottle = 'M40 22h20v16Q82 46 82 68Q82 92 50 92Q18 92 18 68Q18 46 40 38z';
const potion = (liquid, mark) => [
  part('magic bottle', ['#d6ecff', bottle], [WHITE, 'M27 60q3-12 14-16l2 5q-9 3-11 13z']),
  part('magic drink', [liquid, 'M22 66Q36 60 50 66Q64 72 78 66Q80 88 50 88Q20 88 22 66z'], [WHITE, circle(36, 76, 3) + circle(46, 82, 2)]),
  part('cork', ['#b9854a', 'M39 8h22l-3 16H42z']),
  part('magic label', [WHITE, circle(62, 66, 13)], ...mark)
];
const gearArc = i => { // a quarter of a gear, teeth and all
  const pts = [], at = (a, r) => (50 + Math.cos(a) * r).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1), q = Math.PI / 2, s = -Math.PI + i * q;
  for (let k = 0; k < 3; k++) { const a = s + k * q / 3, u = q / 3; pts.push(at(a, 33), at(a + u * 0.2, 45), at(a + u * 0.65, 45), at(a + u * 0.85, 33)); }
  pts.push(at(s + q, 33), at(s + q, 14));
  return `M${pts.join('L')}A14 14 0 0 0 ${at(s, 14)}z`;
};
const gear = ['top left', 'top right', 'bottom right', 'bottom left'].map((n, i) => part(n + ' gear piece', [i % 2 ? GOLD : '#eab23c', gearArc(i)]));

export const ITEMS = {
  d1: [part('moon', [PALE, 'M62 6A22 22 0 1 0 62 46A17 17 0 1 1 62 6z']), shaft(GOLD), teeth(GOLD), part('star jewel', [SKY, star(50, 46, 14)], [WHITE, circle(47, 43, 3)])],
  d2: [bookTop(RED, '#f8ecd0'), shaft(DEEP), teeth(DEEP), part('bookmark', [PLUM, 'M45 30h10v28l-5-6l-5 6z'])],
  d3: lantern(DEEP, '#8fd8ff'),
  d4: [part('bat body', [PLUM, circle(50, 58, 17) + 'M36 50L38 28L48 43zM64 50L62 28L52 43z']),
    part('left wing', ['#6a3fb0', 'M36 50Q22 24 2 30Q12 40 8 54Q18 50 22 62Q28 54 36 66z']),
    part('right wing', ['#6a3fb0', 'M64 50Q78 24 98 30Q88 40 92 54Q82 50 78 62Q72 54 64 66z']),
    part('bat face', [PALE, circle(43, 55, 4.5) + circle(57, 55, 4.5)], [INK, circle(43, 55, 2) + circle(57, 55, 2)], [WHITE, 'M45 66h4l-2 6zM51 66h4l-2 6z'])],
  d5: gear,
  d6: potion('#9a6cf0', [[PLUM, 'M66 57A10 10 0 1 0 66 75A8 8 0 1 1 66 57z']]),
  d7: [part('left glass', [INK, 'M12 42h32q2 28-16 28t-16-28z'], [STEEL, 'M17 46h12l-10 12z']),
    part('right glass', [INK, 'M56 42h32q2 28-16 28t-16-28z'], [STEEL, 'M61 46h12l-10 12z']),
    part('nose bridge', [GOLD, 'M42 43q8-9 16 0v7q-8-8-16 0z']),
    part('left arm', [GOLD, 'M14 43L3 30q-3-4 2-5l6 1v5l-4 1l12 11z']),
    part('right arm', [GOLD, 'M86 43l11-13q3-4-2-5l-6 1v5l4 1l-12 11z'])],
  s1: [part('sunshine', [GOLD, circle(50, 25, 15)], [INK, circle(45, 23, 2) + circle(55, 23, 2)], [ROSE, 'M43 29q7 7 14 0q-7 3-14 0z']), shaft(DEEP), teeth(DEEP),
    part('sun rays', ['#ff9a3a', rays(50, 25, 17, 25, 10)])],
  s2: [bookTop(ROSE, WHITE), shaft(GOLD), teeth(GOLD), part('bookmark', [SKY, 'M45 30h10v28l-5-6l-5 6z'])],
  s3: lantern('#eab23c', '#ffd9ec'),
  s4: [part('flower', [PINK, [0, 1, 2, 3, 4].map(i => circle(50 + 13 * Math.cos(i * 1.2566 - 1.5708), 24 + 13 * Math.sin(i * 1.2566 - 1.5708), 10)).join('')], [GOLD, circle(50, 24, 9)]), shaft(LEAF), teeth(LEAF),
    part('leaf', [MINT, 'M44 66Q20 70 14 48Q38 44 44 66z'], [LEAF, 'M20 52L44 66L43 68L19 54z'])],
  s5: [part('compass case', [GOLD, ring(50, 56, 38, 29)], [DEEP, circle(50, 18, 6)]),
    part('compass face', [WHITE, circle(50, 56, 29)], [STEEL, box(48.5, 30, 3, 6) + box(48.5, 76, 3, 6) + box(24, 54.5, 6, 3) + box(70, 54.5, 6, 3)]),
    part('needle', [ROSE, 'M70 36L55 61L45 51z'], [STEEL, 'M30 76L45 51L55 61z'], [INK, circle(50, 56, 3.5)]),
    part('rose', [LEAF, 'M20 30Q6 30 6 18Q20 16 24 26z'], [ROSE, circle(24, 24, 13)], [PINK, 'M24 16a8 8 0 1 1-8 8h4a4 4 0 1 0 4-4z'])],
  s6: potion(GOLD, [['#ff9a3a', rays(62, 66, 6, 11, 8) + circle(62, 66, 5.5)]]),
  s7: [part('crown band', [GOLD, box(16, 68, 68, 18)], [PALE, box(19, 71, 62, 3)]),
    part('left point', [GOLD, 'M16 68V30L40 68z'], [PINK, circle(16, 28, 6)]),
    part('middle point', [GOLD, 'M32 68L50 18L68 68z'], [SKY, circle(50, 16, 7)]),
    part('right point', [GOLD, 'M60 68L84 30V68z'], [PINK, circle(84, 28, 6)]),
    part('jewels', [ROSE, 'M50 71l7 6l-7 6l-7-6z'], [SKY, circle(30, 77, 5) + circle(70, 77, 5)], [LILAC, circle(50, 52, 7)])]
};

const EDGE = '#2a1030';
const paths = shapes => shapes.map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('');
const outline = p => p.shapes.map(([, d]) => `<path d="${d}"/>`).join('');
// The reward card: parts already won are in place, the new one (index got) flies in, the rest show as dashed holes.
export function itemSVG(key, got, ghost) {
  const list = ITEMS[key];
  const holes = list.map((p, i) => i > got ? `<g fill="none" stroke="${ghost}" stroke-width="1.6" stroke-dasharray="3 3">${outline(p)}</g>` : i === got ? `<g class="slot" fill="${ghost}">${outline(p)}</g>` : '').join('');
  const made = list.slice(0, got).map(p => `<g><g stroke="${EDGE}" stroke-width="3.5" stroke-linejoin="round" fill="${EDGE}">${outline(p)}</g>${paths(p.shapes)}</g>`).join('');
  const fresh = `<g class="fresh"><g stroke="${WHITE}" stroke-width="7" stroke-linejoin="round" fill="${WHITE}">${outline(list[got])}</g><g stroke="${EDGE}" stroke-width="3" stroke-linejoin="round" fill="${EDGE}">${outline(list[got])}</g>${paths(list[got].shapes)}</g>`;
  return `<svg viewBox="-4 -4 108 108" aria-hidden="true">${holes}${made}${fresh}</svg>`;
}

const cache = new Map();
const path2d = d => cache.get(d) || cache.set(d, new Path2D(d)).get(d);
function paint(K, p) { K.lineWidth = 6; K.lineJoin = 'round'; K.strokeStyle = EDGE; for (const [, d] of p.shapes) K.stroke(path2d(d)); for (const [c, d] of p.shapes) { K.fillStyle = c; K.fill(path2d(d)); } }
// The counter at the top: the whole item, filling in part by part. x, y is the top left, size in game pixels.
export function drawItem(K, key, have, x, y, size, empty) {
  K.save(); K.translate(x, y); K.scale(size / 100, size / 100);
  ITEMS[key].forEach((p, i) => { if (i >= have) { K.fillStyle = empty; for (const [, d] of p.shapes) K.fill(path2d(d)); } });
  ITEMS[key].forEach((p, i) => { if (i < have) paint(K, p); });
  K.restore();
}
// one part on its own, centred on x, y: used while it flies up to the counter
export function drawPart(K, key, i, x, y, size) { K.save(); K.translate(x - size / 2, y - size / 2); K.scale(size / 100, size / 100); paint(K, ITEMS[key][i]); K.restore(); }
