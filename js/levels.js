// Level data only. World coordinates are logical pixels (256 px per screen).
// Puzzle ids refer to Sparkle GAMES ids (js/puzzles/sparkle.js) or Manor puzzles (js/puzzles/manor.js).
export const LEVELS = [
  {
    id: 1, name: 'Moonlit Hall', item: 'Moon Key', w: 512, spawn: 40,
    intro: 'Welcome to my manor, little one! Tap the glowing things to find the pieces of the Moon Key.',
    decor: [
      { t: 'banner', x: 13 }, { t: 'window', x: 64 }, { t: 'sconce', x: 44, y: 44 }, { t: 'cat', x: 113 },
      { t: 'sconce', x: 158, y: 44 }, { t: 'shelf', x: 176 }, { t: 'candelabra', x: 232 },
      { t: 'sconce', x: 276, y: 44 }, { t: 'window', x: 300 }, { t: 'sconce', x: 346, y: 44 }, { t: 'armor', x: 356 },
      { t: 'banner', x: 392 }, { t: 'sconce', x: 428, y: 44 }, { t: 'door', x: 440 }, { t: 'sconce', x: 484, y: 44 }
    ],
    // hit = tap rectangle, cx = where the hero stands, glow = pulse center and radius
    hotspots: [
      { id: 'cat', game: 'stars', name: 'cat portrait', hit: [108, 14, 46, 54], cx: 131, glow: [131, 42, 28] },
      { id: 'book', game: 'spell', name: 'glowing book', hit: [176, 30, 34, 70], cx: 193, glow: [192, 48, 12] },
      { id: 'candles', game: 'count', name: 'candelabra', hit: [228, 52, 34, 50], cx: 244, glow: [244, 70, 20] },
      { id: 'armor', game: 'order', name: 'suit of armor', hit: [352, 48, 28, 54], cx: 366, glow: [366, 76, 22] }
    ],
    monster: { id: 'bat', name: 'Bat', game: 'basket', x: 416, y: 62, blockX: 394, size: [32, 16] },
    exit: { x: 440, w: 30, cx: 455, hit: [436, 36, 38, 66] }
  }
];
