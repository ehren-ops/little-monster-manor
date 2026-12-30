# Little Monster Manor

A 16-bit style, touch-first castle explorer for ages 3 to 8. Walk the hallways, tap the glowing things to open puzzles, and help the friendly monsters. No dying, no game over.

Plain HTML, CSS and JavaScript modules. No build step. The full build plan is in [SPEC.md](SPEC.md).

## Run it

Serve the folder with any static server and open `index.html`:

```
python3 -m http.server 8000
```

Test other difficulties with `?d=medium` or `?d=hard` on the URL (the Settings screen arrives in milestone 2).

## Changelog

### Cleaner room joins and smoother effects
- Sunny room 2: repainted the left part, so the wall trim no longer steps up behind the globe.
- Every room painted in parts (8 of 14) is now joined along the line where the parts match best, instead of a soft blend. The faint double images at joins (a ghost railing and ladder in Sunny room 2, among others) are gone. Object frames were re-checked; the Dark room 2 globe and the Sunny room 2 bookshelf were updated.
- In HD, the open exit door, its bouncing arrow, the sparkles on puzzle objects, the secret's twinkle, the climbing vine, the hearts after a solve, and the clock tower's gear lifts are drawn smooth to match the paintings (they were pixel blocks).

### Brackets that fit, and a calmer counting game
- In HD, the corner brackets, glow, tap area and walk-to spot of every puzzle object follow where the painting actually shows it (the globe, clocks, chimneys and others had drifted from the pixel layout). Measured per object in js/hd-frames.js.
- Counting is reworked: items sit in a neat grid in rows of five, each tap puts a number badge on the item and updates a "Counted" tally, and a Start over button clears it. A wrong answer starts a count-along that numbers each item out loud, then lights up the right answer. Questions start at two items.
- Fixed a style bug where tapped items in the other picture-counting games stopped looking tapped.

### Small fixes
- The pixel-art option in Settings is now called Arcade Pixel Look.
- The player icon in the top left corner of the home screen is centered in its circle, and no longer has a blue box behind it in Sunny Kingdom.

### Smoother play on phones and tablets
- Dark Manor in HD ran at about 20 frames a second on a slow tablet; it now holds close to 60, like Sunny Kingdom. The dark corners are drawn once at full size instead of being stretched every frame, and the painted room is copied with plain smoothing since it is shown 1:1.
- Character art is shrunk once to screen size when it loads: cheaper to draw every frame and a quarter of the memory.
- Painted rooms are decoded in the background before they appear, so starting a room no longer stutters.
- Only the 40 most recent narration recordings stay decoded; older ones reload from the offline copy when needed.
- Saving sounds and art for offline play now happens only when the browser is idle, and only once (later visits skip it).
- Sound and music pause fully when the app goes to the background, and resume on return.

### HD look for the whole game
- Every room in Dark Manor and Sunny Kingdom (all 14) is now a painted, high-resolution version of the original storybook art, with the same layout and mood.
- All 12 heroes and 14 monsters have painted animated versions, including the title screen and hero picker portraits.
- HD is the default. Settings, World card: switch to Arcade Pixel Look for the original pixel art.
- Old iPads (the legacy build) keep the Arcade Pixel Look. HD art is cached for offline play.
- The small moving extras (butterflies, birds, bees, swings, spiders, the bat, drips) are drawn smooth in HD to match the painted rooms.
- Only the current and next painted room stay in memory, so long play sessions stay light on phones and tablets.

### Storybook look, first room (preview)
- Settings, World card: choose Pixel or Storybook. Storybook repaints Moonlit Hall (Dark Manor, room 1) with painted art for the room, hero and bat. Pixel stays the default.
- Old iPads (the legacy build) and Sunny Kingdom always use the pixel look.
- Added `tools/cutout.py` for preparing painted art and `art/layouts/` with a layout picture of each room.

### Camera follows from behind

- The hero now sits about a third of the way in, so what is coming up shows ahead of them. Standing still, the view eases round toward the next piece.
- The hero can no longer drop to the edge of the screen in the Wishing Well or other fast moves, and no longer shivers while walking.

### Recorded princess voice for Sunny Kingdom

- Sunny Kingdom now speaks in a recorded voice: a mellow, gentle princess. Both worlds are fully recorded, and the device voice is only a backup.

### Recorded storyteller voice for Dark Manor

- Dark Manor now speaks in a recorded voice: a hushed, moody grandfather. Lines that join numbers, words or sounds are pieced together from short recordings.
- To record more lines: `node tools/voice-batches.mjs <dark|sunny>` writes the takes to `tools/batches/`, then `node tools/split-take.mjs <world> <batch.txt> <take.mp3>` cuts a finished take into clips (needs ffmpeg and `pip install pocketsphinx`).

### Milestone 1: Vertical slice, Moonlit Hall

- Title screen, 6-hero select screen, and level 1 (Moonlit Hall) as one 512 px scrolling hall.
- Walk with the touch arrows, the keyboard (arrows or A and D), or by tapping anywhere on the floor. The star button (or Space, Enter) opens what is nearby. If nothing is close, A walks you to the next glowing thing, so nobody gets stuck.
- 4 hotspots (cat portrait `stars`, glowing book `spell`, candelabra `count`, suit of armor `order`) each give one key piece for the Moon Key. The Bat guards the way to the door and asks `basket`. The door opens when the key is whole and the bat is happy, then a Level complete card appears.
- Puzzle runner in `js/puzzles/core.js`: framed overlay, spoken prompt, speaker button to replay, gentle hint ladder (try again, glowing right answer, pulsing right answer), 2 questions per hotspot on Easy and 3 on Medium and Hard. Wrong answers cost nothing.
- Sparkle games `stars`, `spell`, `count`, `order` and `basket` ported unchanged into `js/puzzles/sparkle.js` with a thin shim, plus Sparkle's drawn picture art.
- Local save in `lmm-save`: hero, difficulty, hotspots done, key pieces and position. Closing the tab mid-level and reopening restores them.
- Voice is the device voice for now. Narrator clips arrive in milestone 6.

Acceptance checks run on desktop Chromium emulating a phone and an iPad. Real iPhone and iPad checks are still to do.

### Milestone 1 play-test fixes

- The game now fills the whole screen in landscape: the picture scales to the screen height and widens to show more of the hall on wide phones. The title screen covers the full screen too.
- The action button is a star that pulses with a ring when something is ready to open.
- When the door opens a gold arrow bounces over it and the narrator says to tap the door. The Level complete card says more rooms are coming.
- The key piece is earned the moment the last answer is right, so closing the window early still gives the piece and plays the flying key animation. The reward screen is shorter.

### Milestone 2: Feel and settings

- Hero animation for all 6 heroes: idle (2 frames, slow breathing), walk (4 frames with leg and arm swing), cheer (2 frames, arms up and hop, plays after a key piece). Ghost Girl floats instead of walking.
- Footstep sounds and one gothic music-box waltz in WebAudio. The music quiets while a puzzle is open so the narrator is easy to hear.
- Settings screen (gear on the title): difficulty with 1, 2 or 3 stars, and Sounds, Music and Voice switches that show a green check or a red cross. Difficulty is saved per child.
- Two child profiles ("who is playing" button top left on the title). Each has its own hero, difficulty, progress and question history. Profiles use hero pictures and numbers, so no reading or typing is needed.
- Icon-only buttons on every screen: play triangle, back arrow, home, replay arrows, next arrow, star action button. Labels are small extras for grown-ups.
- Level complete card: Home, Play again with new puzzles, and Next room (shows a padlock until the next level exists). Replaying rotates which puzzle type sits at each hotspot and favors questions the child has not seen yet.
- Settings are not behind the parent gate yet. That comes with accounts in milestone 5.

### Music and sound effects update

- New background track: a slow gothic lullaby (16 bars in 3/4). A soft music-box melody floats over a warm pad and a deep organ-like root note, with a faint breath of wind and a gentle echo like a big stone hall. The first half is moody A minor, the second half lifts into C major so it stays calm.
- Music and Sounds have separate on and off switches in Settings. The music fades in and out, and it quiets while a puzzle is open.
- New sound effects: sparkle when you open a hotspot, bat squeak, whoosh when the bat floats away, and a door creak with chimes when the door opens.

### Names, music choice and iPhone sound fix

- Profiles now have names. A player who has no name yet is asked "What is your name?" the first time they press Play, and a new second profile asks right away. The pencil button in Settings changes the name. The narrator uses the name in the welcome.
- Settings are not behind a parent gate (SPEC.md updated). Login, plans and delete will still use the gate in milestone 5.
- Music has two tracks you can switch between in Settings: Lullaby (the new calm one, default) and Waltz (the original brighter music-box waltz). The choice is saved.
- iPhone fix: a silent looping audio clip now plays after the first tap, so music and effects are not muted by the ringer switch.

### Star rating

- The Level complete card shows 1 to 3 gold stars. Everyone gets at least one. Stars count first-try answers only (3 stars at 85 percent or more, 2 at 60 percent or more), so nothing is ever taken away. Each replay can earn a new rating and the best one is kept in the save as `best`. A moon rating is a possible alternative to revisit.

### Milestone 3: Library, Grand Stairwell and Ramparts
- Levels are now data driven: platforms plus links (ladder, stairs, hop, gear ride, well, vine) and an optional vertical camera. Routes are planned across floors, so the star button and taps on a far hotspot walk, climb and hop on their own.
- Level 2, Library: a ladder up to the loft desk, a fireplace, a globe, a bookshelf. Bookworm guards the secret shelf door.
- Level 3, Grand Stairwell: three floors joined by stairs. Suit of Armor guards the top landing.
- Level 4, Ramparts: small hops across the castle wall under the moon. Gargoyle guards the glide spot.
- Ported four more Sparkle puzzles: wizard (word match), give, add and minus. New Manor puzzles: pattern and odd one out for all three difficulties.

### Milestone 4: Clock Tower, Dungeon and Rooftop
- Level 5, Clock Tower: ride the gears up the tower. Telling time puzzle (o'clock on Easy, half past on Medium, quarter hours on Hard). Cuckoo Owl guards the lift.
- Level 6, Dungeon: down the well, then the Moon Potion grows a vine to climb out. Skeleton guards the vine.
- Level 7, Rooftop: five hotspots and Grandpa Dracula's three part sunglasses puzzle (spell SUN, count, odd one out). Then sunrise, and every hero and monster waves in the ending.
- Hard mode extras: two digit add and subtract with ten frames, Dolch sight word spelling, ABC and growing patterns.
- The Level complete card now unlocks Next through all seven rooms.

### Milestone 7: Offline and install
- Service worker (`sw.js`) caches all 31 game files on first visit, so the game plays with no internet. Updates download quietly in the background and appear on the next launch. Bump `VERSION` in `sw.js` to force a clean refresh.
- Web app manifest and icons: on iPhone or iPad, open the link in Safari, tap Share, then Add to Home Screen. It opens full screen, sideways, like an app.
- Progress is stored on the device, so it works offline too.

### Update: story, secrets, very hard mode and polish
- New app icon and the home screen name is now Little Monster Manor.
- Title screen explains the mission (help Grandpa Dracula find his sunglasses). Hero select has a clearer prompt, and the name is asked after the hero is chosen. A name saved in Sparkle Candy Kingdom on the same site is brought over.
- Every level opens with a story card that moves the plot along. Every level hides one secret (a faint twinkle). Finding it plays a bonus riddle and reveals a clue. Find all seven for the Secret Ending and the Golden Sunglasses.
- Quick pass: play the guardian at the end of any level without collecting pieces. The door opens, with one star.
- Very hard mode for grown ups: skip counting, bigger sums and differences, tricky words, number patterns, five minute clocks, subtle odd one out.
- Puzzles shrink to fit any screen. Counting now shows the number choices right away.
- Voice is off by default, never holds up play, keeps talking when a window closes, and says each letter once using the letter name. (True letter sounds will come with the recorded narrator.)
- Fixed the hero stepping back after stairs, hops, gears and the well when walking to a far goal.

### Update: older iPads and Safari (iOS 12)
- The game now checks the browser when it opens. Safari older than 14.5, including iOS 12.5.8, is sent to `/legacy/` automatically. Every other browser keeps the modern game.
- `/legacy/` is a built copy of the same game. The modern files in `js/` and `css/` stay the source of truth and are never edited for it.
- What the build changes: JavaScript is bundled and lowered for Safari 12, `clamp()`, `inset`, `:has()` and flex `gap` are rewritten in the CSS, and a small shim adds touch-based pointer events, blocks page scrolling and zoom, and supplies `replaceChildren`.
- If something breaks on the old browser, a red box at the top of the screen shows the error. Tap it to close.
- Offline play works there too, with its own cache (`lmm-legacy-v1`).
- Test links: add `?legacy` to the address to force the old-browser copy on any device, or `?modern` to skip the check.
- After changing anything in `index.html`, `css/` or `js/`, rebuild with `cd tools && npm install && npm run build:legacy`, then commit the `legacy/` folder.
- Very hard stars no longer spill outside their button.

### Update: music styles and settings order
- Settings sound rows are now Sounds, Voice, Music, then a music style picker under Music.
- Four tracks: Waltz (new default for Dark Manor), Lullaby, Calm (soft major key, harp and pad, less moody) and Sunshine (bright and bouncy).
- Saves from before this update switch to Waltz once. After that the player's own choice is kept.
- World and music are linked: choosing Sunny Kingdom plays Sunshine automatically and locks the picker, and going back to Dark Manor restores the player's own style. The Sunny Kingdom button stays greyed out until that world is built.

### Update: hero picker and iPad button centering
- Hero picker buttons now say Back (arrow left) and Next (arrow right), and the hint reads "Tap a friend to hear them. Then press Next."
- Each hero makes its own sound when tapped: Vampire Princess (bat squeaks and a bell), Little Witch (cackle), Ghost Girl (a wobbly woooo), Little Count (one, two, three and a dramatic chord), Frankie (zap and grumble), Boy Warlock (spell and thump). They follow the Sounds switch.
- Legacy build: buttons that centred their icon with grid are now built as centred flex columns, and round buttons also centre the icon by position, so icons and pictures sit in the middle on old Safari.

### Update: roaming guardians and a clearer hero button
- Each level's guardian (bat, bookworm, suit of armor, gargoyle, owl, skeleton and Grandpa Dracula) now wanders back and forth along a stretch of floor in the back half of its level, pausing now and then, and faces the way it walks. Walk into it, tap it or press the star button near it to play. Flyers move a little faster than walkers and the boss is the slowest.
- It no longer blocks the way. The exit still stays shut until the guardian has been played, and after a puzzle is closed without finishing it, the guardian pauses and turns away so the player has room to leave.
- The title screen hero button now reads "Choose your hero" beside the two hero faces.

### Update: always the newest version
- `version.json` holds a short fingerprint of the whole game. The game compares it with its own fingerprint when it opens, when the app comes back to the front, when the internet returns, and every few minutes.
- If the server has a newer version, the game pulls every file again (skipping the browser's saved copies, which also refreshes the offline cache) and reloads once. A small "Getting the newest version..." note shows while it works.
- It only does this from a menu, never in the middle of a level or while a name is being typed. If an update is waiting, it happens when the player is back at a menu.
- With no internet it does nothing and the saved copy keeps working offline. A loop guard stops repeat reloads if the server is slow to publish.
- The offline worker registers with `updateViaCache: none` and is asked to update on every load.
- Release routine: run `cd tools && node build-legacy.mjs` before every commit. It restamps `version.json` and `js/version.js`, refreshes the offline file list in `sw.js` and rebuilds `/legacy`.

### Update: link back to Sparkle Candy Kingdom
- Settings has a "Back to Sparkle Candy Kingdom" button at the bottom of the World card that opens https://ehren-ops.github.io/sparkle-candy-kingdom/.
- The Player card is now a single slim row (name and "Change name") to make room for it.
- Sunshine music is about a third slower and a touch softer.
- "Which number is missing?" puzzles now leave a much wider gap between the number row and the answer buttons (about 4 times the old gap). The puzzle still shrinks to fit on small screens.
- The addition puzzles (counting sums, two digit sums and very hard sums) get the same wide gap between the sum and the answer buttons, and the answers always sit on their own line below it.
- Subtraction puzzles (popping objects, two digit and very hard) get the same wide gap. In the object puzzles the answer row keeps its space reserved from the start, so nothing jumps or runs off the screen when the answers appear.
- For addition and subtraction with pictures, the layout is now: the sum on the first row, the picture on the second row and the answers on the third row.
- Plate game ("Put this many on the plate"): the pictures sit in a row on top, the number (on the left) and the plate share the row below, and the green check button is on the third row.
- Picture hints: in the "Which one starts or ends with this sound?" puzzles every picture now has its name written under it. In the word building puzzle a hint bar at the bottom says what the picture means (for example "coat: a warm coat to wear outside", "sip: to sip a drink"), and tapping it reads it aloud. The reading puzzle where kids match a word to a picture stays unchanged so the answer is not given away.
- Counting, matching-group and plate puzzles no longer repeat the previous amount, even across different puzzle types in the same round. Addition and subtraction puzzles (including two digit, very hard sums and skip counting) no longer repeat a recent equation, and 2 + 3 counts as the same sum as 3 + 2.
- Fixed a missing drawing on older iPads: the "which one is different" puzzle used a newer wand emoji that iOS 12 cannot draw, so it showed an empty box. It is now a crystal ball.
- "How many are there" (and "find the group") now always put the objects, or the big number, on the first row and the answer buttons on their own row below.
- Fixed the "Which glasses are different?" puzzle, which was showing moons and other pictures instead of glasses. It now shows sunglasses and regular glasses, with one different, in a grid of six.
- The ending is now interactive. After the sunrise, a hint says "Tap your friends to play with them!". Tapping any hero, monster or Grandpa Dracula makes them hop, play their own sound and say something in a speech bubble (read aloud when Voice is on). Each character has two lines and they take turns.

### Update: the Sunny Kingdom
- The Sunny Kingdom is now open. Switch worlds in Settings. It has its own heroes, friends, rooms, story, hidden items and ending, and keeps its stars and progress separate from the Dark Manor. The name and difficulty are shared.
- Heroes: Princess Rosie, Fairy Lumi, Clover the Bunny, Prince Sol, Bruno the Bear and Sprout the Elf.
- Seven rooms from the Sunshine Hallway to the Princess Balcony, with Flora, Professor Chirp, Sir Ladybug, Lily the Swan, Starlight, Twinkle and Princess Sunbeam. Short story lines appear at the start of each room, partway through, and when you say hello to the friend.
- A new hedge maze game in room 5, in four sizes. The hardest has a key to find first.
- A Flower Festival ending you can tap, plus a rainbow ride for finding all seven hidden items.
- Fixed in both worlds: after a quick pass, the star button beside a ladder now walks to the door instead of climbing up and down.

### Update: Dark Manor polish
- Softer candle, lamp and window light, darker corners, a round moon, a distant skyline, drifting clouds, a passing bat, spiders indoors and drips in the dungeon.
- Things to tap now have corner marks in place of full boxes.
- Walking monsters stand on the floor and cast a shadow.
- Five fireflies to catch in each room. Catch all five and they follow the hero.
- After a few quiet seconds, an arrow shows where to go next (both worlds).
- Walking is a little faster.
- The ending has friends in a back row and heroes in front, so everyone is easy to tap.

### Update: crypt maze, tap reactions and butterflies
- Dark Manor has its own maze, on the map in the Dungeon: a stone crypt lit by the hero's lantern, with a friendly ghost, blinking eyes, bats, cobwebs and candy to pick up. Very hard adds a key.
- Tap the scenery in either world and it answers: the cat blinks and meows, the armor clanks, portraits look about, candles flare, bats or butterflies fly out, and more.
- The Sunny Kingdom has five butterflies to catch in each room.

### Update: Sunny Kingdom cleanup
- Readable big numbers and letters on the daylight puzzle cards, pale progress stars that no longer look already won, and a bright party plate.
- More scenery: bunting in the tall rooms, a real hedge maze and topiary in the garden, a crystal cave under the wishing well, rolling hills and lily pads.
- Butterflies are now the only butterflies on screen, so the ones to catch are clear.
- Daylight styling on the ending screen, and the butterfly and firefly counter moved under the key so the hint banner no longer covers it.
- The Dungeon's maze map now comes first as you walk in, so it is harder to miss.
- The narrator now follows the world: the deeper storyteller in the Manor, a warm storyteller voice of its own in the Sunny Kingdom, played at the same pace and pitch as the Manor. Both mazes glow brightly until solved. Letters in the word puzzles are centered by their shape.

### Update: choose a world from the title screen
- Two buttons on the opening screen switch between Dark Manor and Sunny Kingdom. The background, characters, title, story line, music and narrator change at once, and the choice is remembered.

### Update: resume, smoother maze, drawings
- Opening the game with progress saved asks whether to resume or start a new game. Starting over takes a second tap.
- The maze moves smoothly, keeps an arrow tap made mid-step, and is drawn at double size.
- Redrew the "sit" and "pin" pictures and gave the runner a face. Sunny voice is a touch higher and quicker.

### Update: sharper graphics
- Everything in the rooms is drawn at twice the resolution: smoother edges, a highlight and shadow on characters, lit edges and grain on the scenery.
- Grandpa Dracula's sunglasses now look like sunglasses.

### Update: starting over
- The ending has a New game button, and a finished game offers a fresh start on the home screen and from the Play button.
- The sound game no longer prints the word under each picture.

### Update: pieces that build something
- Each room's item (keys, lantern, bat wings, gear, potion, sunglasses, compass, crown) is now drawn in parts. Winning a puzzle drops the next part into place, and the counter at the top shows the item filling in. The shapes live in `js/pieces.js`.

### Update: recorded voices (plumbing)
- `say()` plays recorded lines from `audio/` when every sentence has one, and uses the device voice otherwise. Sound effects work the same way over the synth sounds.
- `node tools/voice-lines.mjs` lists every sentence; `node tools/make-audio.mjs` records them with ElevenLabs (the key stays in `ELEVENLABS_API_KEY`).
- Fixed: large sums were read aloud as "undefined".

## Arcade

The `arcade/` folder is a full screen menu for all the family games: https://ehren-ops.github.io/little-monster-manor/arcade/
Its Little Monster Manor entry runs from this repo's own files, so changes here show up there too. Story Nook opens in Claude.
