# The Last Lighthouse Keeper

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/azkamahvin88/point-click-20261206-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/azkamahvin88/point-click-20261206-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete, original point-and-click game for the
[best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
bounty on make.fun.

Mara, the new keeper, arrives at a lighthouse cliff at dusk. The old
keeper is gone, a merchant ship is sailing too close to the rocks, and
the lamp is dark. Read the note, find the brass key under the third
stone, open the shed, and decide what to do about Captain — the
one-eyed seagull who remembers whether you shared your bread. Fill the
lamp, light it, and the ship answers with its own light.

## How to play

Click the ground to walk. Click a hotspot to look at it, take it, use
it or talk to it — the cursor changes to show what answers back
(eye = look, hand = take/use, speech bubble = talk). The logbook on the
table can be read again; its last page means something different once
the lamp is lit. Press `M` to mute the ocean and the gulls.

## Run it

```sh
node serve.ts
# open http://localhost:8080 in desktop Chrome
```

No build step, no network requests: the game is static files under
`game/`, all art is procedural Canvas 2D and all sound is WebAudio.

## Layout

- `main.ts` — entrypoint: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`.
- `game/index.html` — the page that loads the game.
- `game/src/main.js` — bootstrap and game loop.
- `game/src/world.js` — scene data and hotspots.
- `game/src/state.js` — flags, logbook text and screenshot states.
- `game/src/render.js` — the procedural Canvas 2D painter.
- `game/src/input.js` — clicks, hover, cursor and click-to-walk.
- `game/src/dialogue.js` — dialogue lines and Captain's memory.
- `game/src/inventory.js` — the two-slot inventory strip.
- `game/src/audio.js` — WebAudio ocean, gulls and effects.
- `screenshots/` — four real renders of the game in a browser.
