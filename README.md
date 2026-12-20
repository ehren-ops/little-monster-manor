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

### Milestone 1: Vertical slice, Moonlit Hall

- Title screen, 6-hero select screen, and level 1 (Moonlit Hall) as one 512 px scrolling hall.
- Walk with the touch arrows, the keyboard (arrows or A and D), or by tapping anywhere on the floor. The A button (or Space, Enter) opens what is nearby. If nothing is close, A walks you to the next glowing thing, so nobody gets stuck.
- 4 hotspots (cat portrait `stars`, glowing book `spell`, candelabra `count`, suit of armor `order`) each give one key piece for the Moon Key. The Bat guards the way to the door and asks `basket`. The door opens when the key is whole and the bat is happy, then a Level complete card appears.
- Puzzle runner in `js/puzzles/core.js`: framed overlay, spoken prompt, speaker button to replay, gentle hint ladder (try again, glowing right answer, pulsing right answer), 2 questions per hotspot on Easy and 3 on Medium and Hard. Wrong answers cost nothing.
- Sparkle games `stars`, `spell`, `count`, `order` and `basket` ported unchanged into `js/puzzles/sparkle.js` with a thin shim, plus Sparkle's drawn picture art.
- Local save in `lmm-save`: hero, difficulty, hotspots done, key pieces and position. Closing the tab mid-level and reopening restores them.
- Voice is the device voice for now. Narrator clips arrive in milestone 6.

Acceptance checks run on desktop Chromium emulating a phone and an iPad. Real iPhone and iPad checks are still to do.
