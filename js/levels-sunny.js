// Sunny Kingdom rooms. Each one reuses the same-numbered Manor room for its shape, links and tap areas,
// so only the story, friends, puzzles and artwork change. Art lives in rooms-sunny.js.
import { LEVELS } from './levels.js';

const TXT = [
  {
    theme: 'sun-hall', name: 'Sunshine Hallway', item: 'Sun Key',
    story: 'Good morning! Princess Sunbeam cannot find her crown, and the Flower Festival starts today. Follow the petals down the sunny hallway and find the pieces of the Sun Key.',
    intro: 'Good morning! Tap the glowing things to find the pieces of the Sun Key.',
    egg: { id: 'acorn', clue: 'A golden acorn hides behind the flower vase! A note says: the petals went past the library window.' },
    games: { cat: ['count', 'basket'], book: ['add', 'count'], candles: ['basket', 'add'], armor: ['order', 'count'] },
    mid: 'A petal landed right on Flora’s nose. She says the princess was smelling flowers here.',
    thanks: 'Flora flutters happily: Good luck, friend!',
    monster: { type: 'flora', games: ['basket', 'add'] }
  },
  {
    theme: 'sun-library', name: 'Window Library', item: 'Storybook Key',
    story: 'The hall door opened! Professor Chirp saw something shiny from the library window. Find the pieces of the Storybook Key.',
    intro: 'Tweet tweet! Find the pieces of the Storybook Key. Climb the white ladder to the reading nook.',
    egg: { id: 'silver', clue: 'A silver bookmark slides out of a storybook. It says: the petals floated up the stairs!' },
    games: { shelf: ['wizard', 'stars'], globe: ['stars', 'spell'], fire: ['stars', 'wizard'], ink: ['spell', 'wizard'] },
    mid: 'Professor Chirp flips a page: the crown was last seen sparkling near the stairs.',
    thanks: 'Tweet! Professor Chirp gives you a gold star for reading.',
    monster: { type: 'chirp', y: 78, games: ['stars', 'wizard'] }
  },
  {
    theme: 'sun-stair', name: 'Grand Sunny Stairs', item: 'Lantern',
    story: 'Up we go! The petals lead up the stairs. Sir Ladybug needs help with the party plates. Find the pieces of the Lantern.',
    intro: 'At your service! Climb the sunny stairs and find the pieces of the Lantern.',
    egg: { id: 'pearl', clue: 'A pearl button was under the top step! Sir Ladybug says: the petals blew out to the garden.' },
    games: { portraits: ['order', 'add'], chandelier: ['minus', 'count'], tapestry: ['give', 'minus'], mirror: ['oddOneOut', 'order'] },
    mid: 'Sir Ladybug bows: The party plates are nearly ready!',
    thanks: 'Sir Ladybug salutes: Well done, brave friend!',
    monster: { type: 'ladybug', y: 82, games: ['give', 'minus'] }
  },
  {
    theme: 'sun-pond', name: 'Lily Pond Garden', item: 'Garden Key',
    story: 'Out into the garden! Lily the Swan saw the petals cross the pond. Hop over and find the pieces of the Garden Key.',
    intro: 'Splish, splash! Hop over the water and find the pieces of the Garden Key.',
    egg: { id: 'ring', clue: 'A tiny ring sparkles under a lily pad! Lily says: try the hedge maze next.' },
    games: { flags: ['spell', 'stars'], balls: ['stars', 'wizard'], vane: ['wizard', 'spell'], nest: ['pattern', 'count'] },
    mid: 'Ripples on the pond! Lily saw something gold hop by.',
    thanks: 'Lily the Swan flaps: You hop almost as well as a frog!',
    monster: { type: 'swan', y: 72, games: ['spell', 'stars'] }
  },
  {
    theme: 'sun-maze', name: 'Hedge Maze', item: 'Rose Compass',
    story: 'The hedge maze is tall and twisty. Starlight the Unicorn knows the way, if you can help find it. Find the pieces of the Rose Compass.',
    intro: 'Neigh! Follow me! Look for the glowing maze, and find the pieces of the Rose Compass.',
    egg: { id: 'horseshoe', clue: 'A lucky horseshoe was waiting in a dead end! Starlight says: a petal fell down the wishing well.' },
    games: { pendulum: ['stars', 'spell'], clock: ['maze', 'maze'], rope: ['wizard', 'stars'], gearbox: ['pattern', 'oddOneOut'] },
    mid: 'Starlight stamps a hoof: the flowers in the maze are pointing the way!',
    thanks: 'Starlight tosses her mane: You found the way!',
    monster: { type: 'unicorn', y: 78, games: ['maze'] }
  },
  {
    theme: 'sun-grotto', name: 'Wishing Well Grotto', item: 'Sunbeam Potion',
    story: 'A petal fell down the wishing well! Find the pieces of the Sunbeam Potion to grow a flower vine back up.',
    intro: 'Ting, ting! Find the pieces of the Sunbeam Potion to grow the flower vine.',
    egg: { id: 'coin', clue: 'A wishing coin glints beside the well! Twinkle says: the princess is waiting at the top of the castle.' },
    games: { cell: ['add', 'minus'], potions: ['basket', 'count'], skulls: ['count', 'order'], map: ['minus', 'add'] },
    mid: 'Twinkle glows: the well water is sparkling. We are close!',
    thanks: 'Twinkle chimes: Ting, ting! Up you go!',
    monster: { type: 'twinkle', y: 222, games: ['add', 'minus'] }
  },
  {
    theme: 'sun-balcony', name: 'Princess Balcony', item: 'Crown',
    story: 'The top of the castle at last! Princess Sunbeam is waiting. Solve her crown puzzle so the Flower Festival can begin.',
    intro: 'The balcony! Princess Sunbeam needs her crown. Help her before the festival starts.',
    egg: { id: 'locket', clue: 'A heart locket hangs on the railing! Inside is a picture of all your new friends.' },
    games: { chimney: ['count', 'order'], cat: ['stars', 'wizard'], dial: ['clock', 'order'], scope: ['oddOneOut', 'pattern'], choir: ['spell', 'wizard'] },
    mid: 'Princess Sunbeam smiles: I can hear the festival music starting!',
    thanks: 'Princess Sunbeam says: My crown! Thank you, my friend!',
    monster: { type: 'sunbeam', y: 70, games: [['bossCrown', 'count', 'crowns']] }
  }
];

export const SUNNY = LEVELS.map((L, i) => {
  const t = TXT[i];
  return Object.assign({}, L, {
    sunny: true, theme: t.theme, name: t.name, item: t.item, story: t.story, intro: t.intro, mid: t.mid, thanks: t.thanks,
    egg: Object.assign({}, L.egg, t.egg, { riddle: L.id }),
    hotspots: L.hotspots.map(h => Object.assign({}, h, { games: t.games[h.id] })),
    monster: Object.assign({}, L.monster, t.monster)
  });
});
