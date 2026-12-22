# tideglass-observatory-escape

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/jiaobichi/tideglass-observatory-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/jiaobichi/tideglass-observatory-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Tideglass Observatory** — a one-room escape game in a single frame. You are locked in a moonlit observatory as the tide takes the causeway. The door has three locks: a brass key, a four-digit keypad, and three moon dials. Search the desk, bookshelf, teapot, and fern; turn the little brass heavens; read the rings and the stopped clock; let the projector lamp throw its moons on the wall. The clue was pinned in plain sight all along.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 — static files, no build step, no network
```

Play with mouse or keyboard: click objects in the room (or press `1`–`9`), type the keypad code, turn the moon dials with click or arrow keys, `H` for a hint once you have stalled, `M` to mute, `R` to restart. Everything you find lands in the inventory bar.

Hand in / validate locally:

```sh
node --test tests/puzzle-chain.test.mjs                 # proves the full clue chain escapes
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

## Layout

- `game/` — the playable game (`index.html` + `styles.css` + `src/` modules: `puzzles.js` the clue chain, `room-art.js` the one-frame room, `overlays.js` keypad/dials/note/telescope, `audio.js` synthesized sounds, `shots.js` screenshot scenes, `main.js` input and loop)
- `screenshots/` — 4 real renders of the game (cover, keypad, moon dials, escaped)
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts` (the kit's library, unchanged)
- `LICENSE` — MIT

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
