# The Twin Postcards — a spot-the-difference hunt

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/dgse8785/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/dgse8785/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![license](https://img.shields.io/badge/license-MIT-2e8b7a)](LICENSE)
[![play](https://img.shields.io/badge/play-static%20HTML%2C%20no%20network-f2b544)](game/index.html)

Two postcards arrive in the post. They look identical — but the copy has
been quietly tampered with. A boat repainted, a cat vanished, a lantern
grown, an extra duck slipped into the harbor. Your job: find every lie
before the clock runs out.

Five hand-drawn pairs, each denser and sneakier than the last — **Harbor at
Dawn** (5 differences), **Forest Camp** (6), **The Cozy Kitchen** (7),
**Night Market Observatory** (8) and **Greenhouse Morning** (9). Every
scene is painted live with Canvas 2D paths; there are no image or audio
files at all, and the sounds are synthesized with WebAudio on the spot.

## How to play

- **Click either postcard** where they differ — a green ring pops around
  the find on both pictures, and the big red counter ticks down.
- **Wrong guesses cost 5 seconds** and break your streak. Streaks pay
  bonus points; leftover time pays double at the end of a postcard.
- **Hint** (3 per game, −30 points) pulses a golden ring around one
  unfound difference.
- **Keyboard, fully:** arrows / WASD move the brass reticle, Enter guesses
  there, **H** hint, **P** pause, **R** restart postcard, **M** mute.

Differences are always fair: a repaint in a plausible colour, a missing
or extra object, a resize, a sideways nudge, a mirror flip. Backdrop
scatter (stars, grass, waves) is seeded, so both panels match exactly —
only the tampered objects differ.

## Run it

Static files, no build step, no network requests:

```sh
node serve.ts        # then open http://localhost:8080
```

or serve `game/` with any static HTTP server.

## Layout

- `game/index.html` + `game/styles.css` — page, HUD, postcard frames
- `game/src/scenes.js` — the five postcards: backdrops and placed objects
- `game/src/paint.js` — one Canvas painter per kind of object
- `game/src/differences.js` — how the copy is made to lie
- `game/src/game.js` — levels, timer, scoring, hints, markers
- `game/src/audio.js` — WebAudio synth chimes, no audio files
- `game/src/main.js` — boot, mouse/keyboard wiring, render loop
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes
  `dossier.json` via the vendored `vendor/makefun-game.ts`)
