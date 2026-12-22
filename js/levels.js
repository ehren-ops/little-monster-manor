// Level data only. World coordinates are logical pixels (256 px per screen).
// platforms: walkable lines (y = where the feet stand). links: ways between platforms (ladder, stairs, hop, ride, well, vine).
// A link with auto:true starts when the hero walks onto its end; auto:false links start with the star button or a tap.
// Puzzle ids refer to Sparkle GAMES ids (js/puzzles/sparkle.js) or Manor puzzles (js/puzzles/manor.js).
// Each hotspot lists games: the first is used on the first play, the next ones rotate in on replays.
export const LEVELS = [
  {
    id: 1, theme: 'hall', name: 'Moonlit Hall', item: 'Moon Key', w: 512, h: 144, start: { p: 'a', x: 40 },
    story: "Grandpa Dracula is in a grumpy mood. The sun comes up soon and he cannot find his sunglasses! Find the pieces of the Moon Key to open the way.",
    egg: { id: 'note', p: 'a', hit: [262, 64, 18, 20], cx: 271, clue: 'A tiny note is hidden in the wall: Grandpa was last seen reading in the library.', riddle: 1 },
    intro: 'Welcome to my manor, little one! Tap the glowing things to find the pieces of the Moon Key.',
    platforms: [{ id: 'a', x1: 10, x2: 502, y: 110 }], links: [],
    decor: [
      { t: 'banner', x: 13 }, { t: 'window', x: 64 }, { t: 'sconce', x: 44, y: 44 }, { t: 'cat', x: 113 },
      { t: 'sconce', x: 158, y: 44 }, { t: 'shelf', x: 176 }, { t: 'candelabra', x: 232 },
      { t: 'sconce', x: 276, y: 44 }, { t: 'window', x: 300 }, { t: 'sconce', x: 346, y: 44 }, { t: 'armor', x: 356 },
      { t: 'banner', x: 392 }, { t: 'sconce', x: 428, y: 44 }, { t: 'door', x: 440 }, { t: 'sconce', x: 484, y: 44 }
    ],
    hotspots: [
      { id: 'cat', games: ['stars', 'spell'], p: 'a', hit: [108, 14, 46, 54], cx: 131, glow: [131, 42, 28] },
      { id: 'book', games: ['spell', 'wizard'], p: 'a', hit: [176, 30, 34, 70], cx: 193, glow: [192, 48, 12] },
      { id: 'candles', games: ['count', 'order'], p: 'a', hit: [228, 52, 34, 50], cx: 244, glow: [244, 70, 20] },
      { id: 'armor', games: ['order', 'count'], p: 'a', hit: [352, 48, 28, 54], cx: 366, glow: [366, 76, 22] }
    ],
    monster: { type: 'bat', games: ['basket', 'add'], p: 'a', x: 416, y: 62, blockX: 394, dir: 'right', size: 2, patrol: [270, 470] },
    exit: { kind: 'door', p: 'a', cx: 455, hit: [436, 36, 38, 66], x: 440 }
  },
  {
    id: 2, theme: 'library', name: 'Library', item: 'Book Key', w: 640, h: 144, start: { p: 'f', x: 40 },
    story: "The Moon Key worked! Grandpa Dracula loves to read at night, so the sunglasses might be somewhere in the library. Make the Book Key to move on.",
    egg: { id: 'bookmark', p: 'f', hit: [186, 88, 20, 22], cx: 196, clue: 'A bookmark slips out of a book: He ran up the grand stairs, chased by a hungry bookworm!', riddle: 2 },
    intro: 'Shh, this is my library! Find the pieces of the Book Key. Climb the ladder to reach the desk.',
    platforms: [{ id: 'f', x1: 10, x2: 630, y: 110 }, { id: 'l', x1: 360, x2: 600, y: 62 }],
    links: [{ id: 'lad', type: 'ladder', a: { p: 'f', x: 380 }, b: { p: 'l', x: 380 }, auto: false }],
    decor: [
      { t: 'lamp', x: 40 }, { t: 'bigshelf', x: 80 }, { t: 'lamp', x: 168 }, { t: 'globe', x: 222 }, { t: 'lamp', x: 300 },
      { t: 'loft', x: 360, w: 240, y: 62 }, { t: 'fireplace', x: 446 }, { t: 'desk', x: 500, y: 62 }, { t: 'shelfdoor', x: 604 }
    ],
    hotspots: [
      { id: 'shelf', games: ['wizard', 'stars'], p: 'f', hit: [78, 22, 66, 84], cx: 111, glow: [111, 58, 20] },
      { id: 'globe', games: ['add', 'count'], p: 'f', hit: [214, 62, 44, 48], cx: 236, glow: [236, 84, 18] },
      { id: 'fire', games: ['count', 'add'], p: 'f', hit: [444, 72, 64, 38], cx: 476, glow: [476, 94, 22] },
      { id: 'ink', games: ['spell', 'wizard'], p: 'l', hit: [496, 34, 46, 28], cx: 520, glow: [520, 50, 16] }
    ],
    monster: { type: 'worm', games: ['stars', 'wizard'], p: 'f', x: 586, y: 96, blockX: 566, dir: 'right', patrol: [340, 600] },
    exit: { kind: 'door', p: 'f', cx: 616, hit: [600, 54, 34, 56], x: 604 }
  },
  {
    id: 3, theme: 'stair', name: 'Grand Stairwell', item: 'Lantern', w: 640, h: 288, start: { p: 'f1', x: 40 },
    story: "Up the grand stairs we go! A bookworm chased Grandpa up here, and he may have dropped his sunglasses. Find the pieces of the Lantern.",
    egg: { id: 'whisper', p: 'f3', hit: [214, 84, 22, 22], cx: 225, clue: 'A portrait whispers: He went out to the ramparts to look at the moon.', riddle: 3 },
    intro: 'Up we go! Climb the grand stairs and find the pieces of the Lantern.',
    platforms: [{ id: 'f1', x1: 10, x2: 250, y: 254 }, { id: 'f2', x1: 370, x2: 630, y: 182 }, { id: 'f3', x1: 10, x2: 510, y: 110 }],
    links: [
      { id: 's1', type: 'stairs', a: { p: 'f1', x: 250 }, b: { p: 'f2', x: 370 }, auto: true },
      { id: 's2', type: 'stairs', a: { p: 'f2', x: 630 }, b: { p: 'f3', x: 510 }, auto: true }
    ],
    decor: [
      { t: 'window', x: 30, y: 150, h: 96 }, { t: 'portraits', x: 70, y: 196 }, { t: 'chandelier', x: 446, y: 128 }, { t: 'window', x: 400, y: 70, h: 100 },
      { t: 'tapestry', x: 556, y: 116 }, { t: 'window', x: 100, y: 10, h: 90 }, { t: 'mirror', x: 280, y: 36 }, { t: 'lantern', x: 20, y: 70 }, { t: 'door', x: 24 }, { t: 'sconce', x: 200, y: 44 }, { t: 'sconce', x: 380, y: 44 }
    ],
    hotspots: [
      { id: 'portraits', games: ['order', 'add'], p: 'f1', hit: [66, 190, 150, 60], cx: 140, glow: [140, 220, 46] },
      { id: 'chandelier', games: ['minus', 'count'], p: 'f2', hit: [446, 120, 70, 44], cx: 480, glow: [480, 142, 26] },
      { id: 'tapestry', games: ['wizard', 'stars'], p: 'f2', hit: [552, 112, 50, 70], cx: 578, glow: [578, 146, 22] },
      { id: 'mirror', games: ['oddOneOut', 'order'], p: 'f3', hit: [276, 32, 46, 70], cx: 300, glow: [300, 66, 26] }
    ],
    monster: { type: 'knight', games: ['give', 'minus'], p: 'f3', x: 146, y: 82, blockX: 172, dir: 'left', patrol: [90, 300] },
    exit: { kind: 'door', p: 'f3', cx: 40, hit: [18, 36, 44, 74], x: 24, style: 'landing' }
  },
  {
    id: 4, theme: 'ramparts', name: 'Ramparts', item: 'Bat Wings', w: 704, h: 144, start: { p: 'p1', x: 40 },
    story: "The cold night air! Grandpa came out to the ramparts to look at the moon. Hop along the wall and find the Bat Wings.",
    egg: { id: 'crow', p: 'p3', hit: [496, 88, 22, 22], cx: 507, clue: 'A friendly crow caws: He dropped something near the old clock tower!', riddle: 4 },
    intro: 'Fresh night air! Hop along the castle walls and find the Bat Wings.',
    platforms: [{ id: 'p1', x1: 10, x2: 210, y: 110 }, { id: 'p2', x1: 240, x2: 380, y: 100 }, { id: 'p3', x1: 410, x2: 530, y: 110 }, { id: 'p4', x1: 560, x2: 692, y: 100 }],
    links: [
      { id: 'h1', type: 'hop', a: { p: 'p1', x: 210 }, b: { p: 'p2', x: 240 }, auto: true },
      { id: 'h2', type: 'hop', a: { p: 'p2', x: 380 }, b: { p: 'p3', x: 410 }, auto: true },
      { id: 'h3', type: 'hop', a: { p: 'p3', x: 530 }, b: { p: 'p4', x: 560 }, auto: true }
    ],
    decor: [{ t: 'flags', x: 84, y: 110 }, { t: 'cannon', x: 270, y: 100 }, { t: 'vane', x: 452, y: 110 }, { t: 'nest', x: 584, y: 100 }, { t: 'gapsign', x: 664, y: 100 }],
    hotspots: [
      { id: 'flags', games: ['pattern', 'count'], p: 'p1', hit: [84, 24, 62, 58], cx: 112, glow: [114, 46, 28] },
      { id: 'balls', games: ['add', 'minus'], p: 'p2', hit: [272, 68, 52, 32], cx: 296, glow: [298, 86, 18] },
      { id: 'vane', games: ['stars', 'wizard'], p: 'p3', hit: [452, 28, 38, 82], cx: 470, glow: [470, 56, 18] },
      { id: 'nest', games: ['count', 'order'], p: 'p4', hit: [582, 16, 50, 84], cx: 606, glow: [606, 40, 20] }
    ],
    monster: { type: 'gargoyle', games: ['spell', 'stars'], p: 'p4', x: 650, y: 72, blockX: 640, dir: 'right', patrol: [578, 676] },
    exit: { kind: 'glide', p: 'p4', cx: 684, hit: [664, 40, 40, 60], x: 672 }
  },
  {
    id: 5, theme: 'clock', name: 'Clock Tower', item: 'Brass Gear', w: 672, h: 288, start: { p: 'a', x: 40 },
    story: "Tick tock! Grandpa passed through the clock tower, and something fell here. Ride the gears up and find the Brass Gear.",
    egg: { id: 'cog', p: 'a', hit: [132, 230, 22, 24], cx: 143, clue: 'A tiny gear box clicks open: The glasses fell down the old well when the clock struck!', riddle: 5 },
    intro: 'Tick tock! Ride the gears up the tower and find the Brass Gear pieces.',
    platforms: [{ id: 'a', x1: 10, x2: 170, y: 254 }, { id: 'b', x1: 250, x2: 440, y: 182 }, { id: 'c', x1: 520, x2: 660, y: 110 }],
    links: [
      { id: 'r1', type: 'ride', a: { p: 'a', x: 170 }, b: { p: 'b', x: 250 }, auto: true },
      { id: 'r2', type: 'ride', a: { p: 'b', x: 440 }, b: { p: 'c', x: 520 }, auto: true }
    ],
    decor: [{ t: 'pendulum', x: 90, y: 160 }, { t: 'clockface', x: 330, y: 138 }, { t: 'bellrope', x: 410, y: 100 }, { t: 'gearbox', x: 554, y: 96 }, { t: 'gearwall', x: 60, y: 60 }, { t: 'gearwall', x: 470, y: 230 }, { t: 'liftdoor', x: 636, y: 110 }],
    hotspots: [
      { id: 'pendulum', games: ['order', 'add'], p: 'a', hit: [64, 160, 52, 94], cx: 90, glow: [90, 214, 24] },
      { id: 'clock', games: ['clock', 'order'], p: 'b', hit: [296, 106, 68, 68], cx: 330, glow: [330, 140, 32] },
      { id: 'rope', games: ['minus', 'count'], p: 'b', hit: [398, 104, 26, 78], cx: 410, glow: [410, 150, 14] },
      { id: 'gearbox', games: ['pattern', 'oddOneOut'], p: 'c', hit: [548, 70, 44, 40], cx: 570, glow: [570, 92, 18] }
    ],
    monster: { type: 'owl', games: ['wizard', 'stars'], p: 'c', x: 628, y: 78, blockX: 610, dir: 'right', patrol: [536, 646] },
    exit: { kind: 'lift', p: 'c', cx: 646, hit: [630, 60, 34, 50], x: 636 }
  },
  {
    id: 6, theme: 'dungeon', name: 'Dungeon', item: 'Moon Potion', w: 704, h: 288, start: { p: 't', x: 40 },
    story: "Down the well and into the dungeon. The sunglasses fell all the way down here. Find the Moon Potion to grow a vine and climb back out.",
    egg: { id: 'bone', p: 'd', hit: [486, 232, 20, 22], cx: 496, clue: 'A friendly skeleton rattles: A bat carried them up to the rooftop. Hurry before sunrise!', riddle: 6 },
    intro: 'Down the well we go! Look for the glowing maze, and find the pieces of the Moon Potion.',
    platforms: [{ id: 't', x1: 10, x2: 200, y: 110 }, { id: 'd', x1: 230, x2: 650, y: 254 }, { id: 'v', x1: 650, x2: 692, y: 110 }],
    links: [
      { id: 'well', type: 'well', a: { p: 't', x: 200 }, b: { p: 'd', x: 230 }, auto: true },
      { id: 'vine', type: 'vine', a: { p: 'd', x: 650 }, b: { p: 'v', x: 650 }, auto: false, locked: true }
    ],
    decor: [{ t: 'well', x: 150 }, { t: 'torch', x: 50, y: 60 }, { t: 'cell', x: 520, y: 176 }, { t: 'potions', x: 350, y: 188 }, { t: 'skullcandles', x: 444, y: 200 }, { t: 'dmap', x: 268, y: 184 }, { t: 'torch', x: 326, y: 190 }, { t: 'torch', x: 600, y: 190 }],
    hotspots: [
      { id: 'map', games: ['maze', 'maze'], p: 'd', hit: [266, 182, 48, 44], cx: 290, glow: [290, 204, 20] },
      { id: 'potions', games: ['basket', 'count'], p: 'd', hit: [348, 186, 44, 68], cx: 370, glow: [370, 222, 22] },
      { id: 'skulls', games: ['count', 'order'], p: 'd', hit: [440, 200, 36, 54], cx: 458, glow: [458, 226, 18] },
      { id: 'cell', games: ['spell', 'wizard'], p: 'd', hit: [518, 176, 48, 78], cx: 542, glow: [542, 216, 26] }
    ],
    monster: { type: 'skeleton', games: ['add', 'minus'], p: 'd', x: 624, y: 222, blockX: 604, dir: 'right', patrol: [330, 632] },
    exit: { kind: 'vine', p: 'd', cx: 650, hit: [630, 110, 40, 144], x: 650, link: 'vine' }
  },
  {
    id: 7, theme: 'roof', name: 'Rooftop', item: 'Sunglasses', w: 672, h: 144, start: { p: 'r1', x: 40 },
    story: "The rooftop at last, and the sky is turning pink! Grandpa Dracula is waiting. Find the clues, then solve his sunglasses puzzle before the sun comes up.",
    egg: { id: 'sunkey', p: 'r1', hit: [172, 90, 22, 22], cx: 183, clue: 'A tiny sun charm: Grandpa hid his glasses so the sun could not find him. Silly Grandpa!', riddle: 7 },
    intro: 'The rooftop! Grandpa Dracula lost his sunglasses. Help him find them before sunrise.',
    platforms: [{ id: 'r1', x1: 10, x2: 200, y: 110 }, { id: 'r2', x1: 230, x2: 380, y: 98 }, { id: 'r3', x1: 410, x2: 650, y: 110 }],
    links: [
      { id: 'h1', type: 'hop', a: { p: 'r1', x: 200 }, b: { p: 'r2', x: 230 }, auto: true },
      { id: 'h2', type: 'hop', a: { p: 'r2', x: 380 }, b: { p: 'r3', x: 410 }, auto: true }
    ],
    decor: [{ t: 'chimney', x: 118, y: 110 }, { t: 'weathercat', x: 262, y: 98 }, { t: 'moondial', x: 334, y: 98 }, { t: 'telescope', x: 430, y: 110 }, { t: 'batchoir', x: 500, y: 110 }, { t: 'sunrise', x: 620, y: 110 }],
    hotspots: [
      { id: 'chimney', games: ['count', 'order'], p: 'r1', hit: [114, 44, 52, 66], cx: 140, glow: [140, 70, 24] },
      { id: 'cat', games: ['stars', 'wizard'], p: 'r2', hit: [256, 46, 40, 52], cx: 276, glow: [276, 70, 18] },
      { id: 'dial', games: ['clock', 'order'], p: 'r2', hit: [330, 58, 44, 40], cx: 352, glow: [352, 80, 18] },
      { id: 'scope', games: ['oddOneOut', 'pattern'], p: 'r3', hit: [426, 50, 46, 60], cx: 450, glow: [450, 80, 20] },
      { id: 'choir', games: ['spell', 'wizard'], p: 'r3', hit: [496, 26, 60, 84], cx: 526, glow: [526, 56, 26] }
    ],
    monster: { type: 'dracula', games: [['bossSun', 'count', 'glasses']], p: 'r3', x: 606, y: 70, blockX: 584, dir: 'right', boss: true, patrol: [432, 628] },
    exit: { kind: 'ending', p: 'r3', cx: 630, hit: [600, 40, 50, 70], x: 620 }
  }
];
