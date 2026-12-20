# Little Monster Manor build spec

Dec 19, 2026 · Ehren

## How to use this spec

Little Monster Manor is a 16-bit style, touch-first castle explorer for ages 3 to 8, built as a new GitHub Pages web app that reuses Sparkle Candy Kingdom's puzzle logic and accounts. Claude Code builds it one milestone at a time from the Build milestones section, starting with a playable vertical slice of level 1.

Rules for the builder:

- Read only the files a milestone names. Do not load all of Sparkle's `index.html` (213 KB) into context; grep for the named functions and copy them.
- No em dashes anywhere in UI text or docs. No IBM Plex Mono or any monospace font in the UI.
- No frameworks, no build step. Plain HTML, CSS and JavaScript modules, same as Sparkle.
- Every milestone ends with the acceptance checks for that milestone and a short changelog in `README.md`.

### Locked decisions

| Area | Decision |
| --- | --- |
| Name | Little Monster Manor (working title) |
| Players | Ages 3 to 8. Easy = voice-led, no reading. Medium = light reading. Hard = ages 6 to 8 content |
| Device | Phone and iPad first, touch controls. Keyboard works too |
| Play style | Walk hallways, tap glowing decor to open puzzles, friendly monsters block the path until you solve their puzzle. No dying, no game over |
| Levels | 7, each with 3 to 5 puzzles that give key pieces. Friendly final boss puzzle |
| Wrong answers | Gentle hint, then free retry. No penalty |
| Art | Pixel art drawn in code on canvas, 256x144 logical resolution, gothic but kid-friendly. Matches `reference/mockup.js` |
| Voice | Pre-generated narrator clips (ElevenLabs, playful Transylvanian Count voice), device speech as fallback |
| Accounts | Reuse Sparkle's Supabase login. One subscription unlocks both games |
| Hosting | Public repo `ehren-ops/little-monster-manor` on GitHub Pages |
| Adult version | Separate game, separate repo and URL, never linked from this one. Out of scope here |

## Tech architecture

The game is a static site: one `index.html` shell, a canvas game loop for exploring, and HTML overlays for puzzles so the ported Sparkle puzzles keep their DOM-based UI. Split into small ES modules so each milestone touches only a few files.

```
little-monster-manor/
  index.html          shell, screens (title, select, game, puzzle overlay, settings, parent gate)
  css/game.css        layout, overlay, touch controls, fonts (reuse Sparkle fonts/)
  js/main.js          boot, screen router, settings
  js/engine.js        fixed-step loop (60 fps), input (touch + keyboard), camera, collision
  js/render.js        canvas helpers: R(), outline pass, arch(), bricks(), glow(), palettes
  js/sprites.js       chibi heroes, ghost, bat, monsters (from the mockup code), walk/idle frames
  js/rooms.js         room builder: draws backgrounds from a level's room data
  js/levels.js        data only: 7 levels, rooms, hotspots, monsters, key item, exit
  js/puzzles/core.js  puzzle runner: open overlay, ask, check, hint, reward, close
  js/puzzles/sparkle.js  ported Sparkle GAMES, WORDS, SIGHT, word lists (data + make functions)
  js/puzzles/manor.js new Hard-mode and castle-themed puzzles
  js/audio.js         narrator clip player with speech fallback, music, sfx (WebAudio)
  js/save.js          localStorage progress + Supabase sync (ported)
  js/auth.js          ported Sparkle login, token check, subscription check, parent gate
  audio/vo/*.mp3      narrator clips, named by line id
  audio/vo/lines.json line id -> text, used for speech fallback
  reference/mockup.js approved art mockup (do not ship as-is; port into js/)
  fonts/  icons/  manifest.webmanifest  sw.js
```

Key technical rules:

- Canvas is 256x144 logical, scaled up by the largest whole number that fits, `image-rendering: pixelated`. Letterbox the rest in near-black.
- Lock to landscape on phones; show a "turn your phone sideways" card in portrait.
- Puzzles pause the game loop and open as a full-screen overlay styled like a gothic picture frame. Big tap targets, at least 64 px.
- Service worker caches everything except Supabase and Stripe calls, same as Sparkle's `sw.js`.
- Port `legacy.js` from Sparkle only if testing shows older iPads need it.

## What to port from Sparkle Candy Kingdom

Sparkle's puzzles share one contract: each entry in `GAMES` has `w` (`'reading'` or `'math'`) and `make(L, tok)`, which draws one question into the stage element using `showChoices`, `say`, `logAnswer` and `win`. Keep that contract and wrap it, so the ported games run unchanged inside the manor's puzzle overlay.

Source: https://github.com/ehren-ops/sparkle-candy-kingdom (public), `index.html` line numbers as of Dec 19, 2026.

| What | Where in Sparkle | How to port |
| --- | --- | --- |
| Reading games `stars`, `spell`, `wizard` | `const GAMES` (about line 1436) | Copy to `js/puzzles/sparkle.js` as is |
| Math games `count`, `basket`, `give`, `add`, `minus`, `order` | `const GAMES` | Copy as is |
| Word data `WORDLIST`, `WORDS`, `SIGHT`, `NW`, `LET`, `SND`, `PICS` | Lines 1052 to 1060 and 1691 | Copy as data |
| Picture art `ART`, `E2A`, `art-extra.js` | Line 867, line 1006, separate file | Copy whole. Puzzle pictures keep Sparkle's drawn style, recolored with a darker frame |
| Helpers `showChoices`, `fresh`, `shuffle`, `effLvl`, `logAnswer`, `win` | Lines 1350 to 1530 | Copy, then change `win` to award a key piece instead of a castle piece |
| Voice `say`, `pickVoice` | Line 1173 | Replace with `js/audio.js`, keep the same `say(text)` signature |
| Save `save`, `load`, `KEY`, `S` | Lines 809 to 812 | Copy, new storage key `lmm-save` |
| Accounts `rpc`, `tokenCall`, `verifyEnt`, `gateAsk`, `PUBKEY` | Lines 1991 to 2140 | Copy to `js/auth.js` unchanged |
| Supabase SQL and Edge Functions | `supabase/` | Do not copy. Point at the existing Sparkle project |
| Fonts, `sw.js` pattern, `manifest` | Root | Copy and rename |

Leave behind: Little Helpers, the castle builder, candy themes and the girl/boy/mix theme switch. The six heroes replace the theme switch.

## Characters and art

All art is drawn in code from the approved mockup in `reference/mockup.js`. Its functions `chibi()`, `ghost()`, `bat()`, `arch()`, `bricks()`, `win()`, `sconce()` and `spr()` (the 1 px dark outline pass) are the starting point for `js/sprites.js` and `js/render.js`. `kids()` draws the approved Moonlit Hall screen and `select()` the hero select strip.

### Style rules

- 256x144 canvas, 1 px pixels, no anti-aliased shapes except soft light glows and fog.
- Every sprite gets the outline pass in `#0c0712`. Light comes from the upper left; shade the right side one step darker.
- Gothic but kid-friendly: stone, stained glass, candles, cobwebs, moonlight. Nothing gory. Monsters smile.
- Puzzle hotspots pulse with a soft gold glow every 0.9 s so a 3-year-old can find them.

### The six heroes

Heroes are 18x27 px chibis: 16x14 head, big eyes with a white highlight, blush cheeks.

| Hero | Look | Signature detail |
| --- | --- | --- |
| Vampire Princess | Purple-black long hair, crimson dress, purple bat-wing collar | Silver tiara with ruby, one tiny fang |
| Little Witch | Orange braids, teal dress, striped stockings | Pointed hat with green band and bent tip |
| Ghost Girl | Floating sheet with wavy hem, floats up and down | Pink bow |
| Little Count | Slicked hair with widow's peak, white shirt, black vest | Black cape with red lining, gold medallion |
| Frankie | Green skin, flat-top hair, brown patched jacket | Neck bolts, forehead stitch |
| Boy Warlock | Silver hair, midnight-blue star robe | Star hat and staff with glowing orb |

Animation frames per hero: idle (2 frames, slow bob), walk (4 frames), climb stairs (2), cheer (2, plays on a correct answer). Ghost Girl swaps walk for float.

### Friendly monsters

One per level blocks the path and asks a puzzle, then waves and floats away: Bat (Hall), Bookworm (Library), Suit of Armor (Stairwell), Gargoyle (Ramparts), Cuckoo Owl (Clock Tower), Skeleton (Dungeon), Grandpa Dracula (Rooftop boss).

## Levels and puzzle map

Seven levels, 35 puzzles plus a 3-part final boss. Each level is 2 to 3 screens wide (512 to 768 px) and scrolls sideways. Solving a level's puzzles fills its key-piece slots; the finished item opens the exit. Puzzle types refer to Sparkle `GAMES` ids or new Manor puzzles (marked new).

| # | Level | Traverse | Puzzle hotspots | Monster puzzle | Item made |
| --- | --- | --- | --- | --- | --- |
| 1 | Moonlit Hall | Flat hallway, 2 screens | Cat portrait: `stars` (letter sounds). Candelabra: `count` (light the candles). Glowing book: `spell`. Suit of armor: `order` | Bat: `basket` | Moon Key, opens the hall door |
| 2 | Library | Rolling ladder, shelves | Bookshelf: `wizard` (word to picture). Globe: `add`. Fireplace: `count`. Desk inkwell: `spell` | Bookworm: `stars` | Book Key, opens a secret shelf |
| 3 | Grand Stairwell | Stairs up, 3 floors | Portrait row: `order`. Chandelier: `minus`. Tapestry: `wizard`. Mirror (new): odd one out | Suit of Armor: `give` | Lantern, lights the dark landing |
| 4 | Ramparts | Outdoor walls, small hops | Flags: patterns (new). Cannonballs: `add`. Weathervane: `stars`. Crow nest: `count` | Gargoyle: `spell` | Bat Wings, glide over the gap |
| 5 | Clock Tower | Gears as moving platforms | Clock face: telling time (new). Pendulum: `order`. Bell rope: `minus`. Gear box: patterns (new) | Cuckoo Owl: `wizard` | Brass Gear, starts the lift |
| 6 | Dungeon | Down a well, back up by vines | Cell door: `spell`. Potion shelf: `basket`. Skull candles: `count`. Map: `give` | Skeleton: `add` | Moon Potion, grows the vine ladder |
| 7 | Rooftop | Moonlit roof, chimneys | Chimney stars: `count`. Weather cat: `stars`. Moon dial: telling time (new). Telescope: odd one out (new). Bat choir: `spell` | Grandpa Dracula boss: 3-part puzzle (below) | Sunglasses, ending |

### Final boss: Grandpa Dracula's sunglasses

Grandpa Dracula wants to watch the sunrise but lost his sunglasses. The boss is three puzzles in a row with one shared reward animation: find the hidden letters that spell SUN (`spell`), count the bats holding the case (`count`), then pick the matching pair of glasses from four (odd one out, new). Ending: everyone watches the sunrise on the roof, then a credits screen with all six heroes and the friendly monsters waving.

## Puzzle engine, difficulty and monsters

One puzzle runner handles every hotspot and monster: open the framed overlay, narrator reads the prompt, child answers, then cheer and award a key piece. A wrong answer never costs anything.

### Puzzle flow

1. Child taps a glowing hotspot (or walks into a monster). Game loop pauses, overlay opens with a creak sound.
2. Runner calls the puzzle's `make(L, tok)` with the level from the difficulty table. Narrator speaks the prompt.
3. Wrong answer: soft wobble and "Hmm, try again!". Second miss: hint (the right choice glows faintly, prompt repeats slower). Third miss: the right choice pulses and the child taps it to continue. Never a fail screen.
4. Right answer: hero cheer frame, sparkle burst, key piece flies to the HUD slot. Overlay closes after 1.2 s.
5. Each hotspot holds 3 questions in a row (2 on Easy). Done hotspots stop glowing.

### Difficulty

| Setting | Age | Reading | Sparkle level passed to `make(L)` | Manor puzzles |
| --- | --- | --- | --- | --- |
| Easy | 3 to 5 | None. Every prompt spoken, picture answers only | L = 1 to 2 | Patterns of 2 colors, odd one out of 3 |
| Medium | 5 to 6 | Short words and sight words | L = 3 to 4 | ABAB patterns, odd one out of 4, clock to the hour |
| Hard | 6 to 8 | Words to 5 letters, short sentences | L = 5 plus new Hard set | Below |

Settings change in Settings at any time. The pick is saved per child profile.

### New Hard-mode content (ages 6 to 8)

- Spelling: 4 and 5 letter words and Dolch first and second grade sight words, built from letter tiles.
- Two-digit add and subtract to 20 on Medium, to 100 without regrouping on Hard, with ten-frame or bead pictures.
- Patterns and logic: ABC and growing patterns, which comes next, sorting by two rules.
- Telling time: hour and half hour on an analog clock, then quarter hours on Hard.

Write these as new entries in `js/puzzles/manor.js` that follow the same `{w, make(L, tok)}` contract.

## Narrator voice

The narrator is "the Count," a warm, playful grandfatherly voice with a light Transylvanian accent, generated once with ElevenLabs and shipped as small MP3 clips. Device speech is the fallback for any line without a clip, so the game always talks even before clips exist.

### How playback works

- `say(id or text)` in `js/audio.js` looks up `audio/vo/<id>.mp3`. If missing, it speaks the text from `lines.json` with the device voice.
- Sparkle builds prompts from parts ("Which one starts with" + word). Record the parts separately and play them back to back with a 120 ms gap.
- Letter sounds keep Sparkle's current approach (device voice or the parent's own recordings). AI voices pronounce isolated phonics sounds poorly.

### Clip list (about 600 short clips)

| Group | Examples | Count |
| --- | --- | --- |
| Story and level intros | "Velcome to my manor, little vun!" | About 30 |
| Prompt templates | "Which one starts with...", "Count the candles" | About 80 |
| Praise, hints, retries | "Wonderful!", "Hmm, try again" (10 variations each) | About 60 |
| Word list | Every word in `WORDLIST` and `SIGHT` | About 300 |
| Numbers | Zero to one hundred | 101 |
| Hero and monster names | Vampire Princess, Bookworm | About 15 |

### Steps for Ehren

1. Make an ElevenLabs account and pick the lowest paid plan that covers about 15,000 characters. Check current pricing first.
2. In Voice Design, create the Count voice. Prompt: "Kind, playful old vampire grandpa, light Transylvanian accent, slow and clear, speaking to a preschooler." Keep it warm, never scary.
3. Claude Code writes `audio/vo/lines.json` and `tools/make-voice.mjs`, a script that calls the ElevenLabs API for every line and saves the MP3 files.
4. Run the script on a computer with your API key in an environment variable. Never paste the key into a chat. Commit the MP3 files.

Until step 4 is done, the game uses the device voice for everything.

## Accounts, saving and subscription

Parents sign in with their existing Sparkle email and password, and one Sparkle subscription unlocks both games. The game always plays offline from local saves; the account adds cloud sync and the paid levels.

- **Login and token:** reuse `rpc`, `tokenCall`, `verifyEnt` and `PUBKEY` unchanged against the same Supabase project. The `sparkle-token` function already allows any origin, so no server change is needed for login.
- **Entitlement:** read the same `sparkle_status` result Sparkle uses. Paid or promo or trial = all 7 levels.
- **Free tier:** proposed, Ehren to confirm: level 1 and level 2 free for everyone. Levels 3 to 7 show a friendly locked door that opens the parent gate, then Sparkle's existing plan screen.
- **Parent gate:** reuse `gateAsk` (times-table question) before login, plans and delete. Settings are not gated (Ehren's call after milestone 2).
- **Saving:** local first in `localStorage` key `lmm-save`, per child profile: hero, difficulty, levels done, key pieces, hotspots done, play time.
- **Cloud sync:** add one new SQL file, `supabase/manor_saves.sql`, in the Sparkle repo: a table `sparkle.manor_kids (player_id, kid_key, state jsonb, updated_at)` plus `public.manor_save` and `public.manor_load` RPCs that reuse `sparkle.check_player` and a grow-only merge like `sparkle.merge_kid`. Do not change Sparkle's existing tables.
- **Legal:** link Sparkle's `terms.html` and `privacy.html`. Add one line to privacy naming Little Monster Manor as a second game under the same account.

Ehren runs `manor_saves.sql` once in the Supabase SQL editor when milestone 5 asks for it.

## Build milestones

Eight milestones, each one Claude Code session. Play-test with the kids after milestone 2 before building more levels. To start a milestone, open a Claude Code session on this repo and say: "Do milestone N from SPEC.md." Stop at the end of each milestone and report the Pages URL and what to play-test.

Sparkle source for porting: clone https://github.com/ehren-ops/sparkle-candy-kingdom (public, read only) next to this repo. Never push to it except the one SQL file in milestone 5.

1. **Vertical slice: Moonlit Hall.** Create the file structure from Tech architecture. Port `chibi`, `ghost`, `bat` and the room helpers from `reference/mockup.js`. Build the title screen, the 6-hero select screen, and level 1 as one 512 px scrolling hall with walking, touch arrows and an A button. Port Sparkle games `stars`, `count`, `spell`, `order` and `basket` into the puzzle runner. 4 hotspots plus the Bat monster fill 4 key pieces and open the door to a "Level complete" card. Save locally. Use device speech. Commit and push.
2. **Feel and settings.** Add walk, idle and cheer frames for all 6 heroes, candle flicker, fog, hotspot glow, sound effects and one gothic music loop in WebAudio, the Settings screen (difficulty, sound, music, voice), the landscape card, and 2 child profiles. Fix anything from Ehren's play-test notes.
3. **Levels 2 to 4.** Build Library, Grand Stairwell and Ramparts from the Levels table, including ladders, stairs and small hops. Port the remaining Sparkle games (`wizard`, `give`, `add`, `minus`). Add Manor puzzles `pattern` and `oddOneOut` for all 3 difficulties.
4. **Levels 5 to 7 and ending.** Build Clock Tower (gear platforms), Dungeon (well and vine) and Rooftop. Add the `clock` telling-time puzzle and the Hard-mode spelling and two-digit math sets. Build the Grandpa Dracula 3-part boss, the sunrise ending and credits.
5. **Accounts and sync.** Port Sparkle login, token, status and parent gate into `js/auth.js`. Write `supabase/manor_saves.sql` for the Sparkle repo as described in Accounts. Add cloud sync and the free-tier lock. Stop and ask Ehren to run the SQL before testing sync.
6. **Narrator.** Write `audio/vo/lines.json` covering the clip list, switch every spoken line to ids, and write `tools/make-voice.mjs` for the ElevenLabs API. Ehren runs it and commits the clips.
7. **Offline and install.** Add `sw.js`, `manifest.webmanifest` and icons on Sparkle's pattern, the Home Screen install help, and test on iPhone Safari and iPad.
8. **Launch check.** Run the full Acceptance checklist, fix failures, update README, and link Little Monster Manor from Sparkle's parent menu.

## Acceptance checklist

A milestone is done only when every check that applies to it passes on a real iPhone and iPad.

- [ ] A 3-year-old can finish level 1 on Easy without reading anything or being told where to tap.
- [ ] Every tap target is at least 64 px on a phone in landscape.
- [ ] No path leads to a fail screen, a lost key piece or a dead end.
- [ ] Every prompt is spoken, and the speaker button replays it.
- [ ] Holds 60 fps on an iPhone from 2020 or newer; no frame longer than 50 ms while walking.
- [ ] Closing the tab mid-level and reopening restores hero, level and key pieces.
- [ ] Works fully offline after the first visit (milestone 7 on).
- [ ] Login, purchase and delete sit behind the parent gate (milestone 5 on). Settings are open to the child.
- [ ] No em dashes and no monospace font anywhere in the UI.
- [ ] Nothing in the game links to, mentions or unlocks adult content.
- [ ] README changelog updated.
