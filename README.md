# Gobble Run — Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/fahroz1/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/fahroz1/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Thanksgiving is coming, and Farmer Jed has the carving knife out. **Gus the
turkey is NOT going to be dinner.** Run, jump, flap and duck your way from the
farmyard, through the barn and the kitchen, all the way to the woods — with Jed
chasing you the whole way.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server, e.g. `node serve.ts` then http://localhost:8080). No network, no
build step, no install — the game is plain static files, and all sound is
synthesized with the Web Audio API.

| Key | Action |
| --- | --- |
| `Space` / `↑` / `W` | Jump — press again mid-air to flap |
| `↓` / `S` | Duck under the spinning knives |
| `P` | Pause |
| `M` | Mute |
| `R` / `Enter` | Restart after being caught or escaping |

## The chase

- **Farmer Jed** gains ground on every stumble and every hit, and falls behind
  on every corn you grab and every clean second you run. The red meter under
  the HUD shows how close he is — when it fills, dinner is served.
- **Hazards:** fences and hay bales to jump, spinning **carving knives** to
  duck under, and a glowing **oven** in the kitchen that you really do not want
  to touch.
- **Corn** scores 25 points and buys you distance from the farmer. Distance
  itself scores too.
- **Three lives, three stages** — the farmyard, the barn, the kitchen — each
  faster than the last. Finish the kitchen and Gus reaches the woods:
  Thanksgiving is cancelled (+500 bonus).

## Layout

- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to `/output`
  (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the vendored
  make.fun library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/index.html` — the page; `game/src/` holds the game, one job per file:
  - `config.js` — all tuning numbers and screenshot seeds
  - `random.js` — seeded RNG for replayable runs
  - `audio.js` — synthesized Web Audio sound effects
  - `input.js` — keyboard and mouse input
  - `turkey.js` — Gus: drawing, running, jumping, flapping, stumbling
  - `farmer.js` — Jed: the chase meter, searching, shouting
  - `hazards.js` — oven, knives, fences, hay, corn and their collisions
  - `world.js` — stages, parallax farm scenery, obstacle stream
  - `render.js` — HUD, title screen, pause card, end screens
  - `shots.js` — deterministic `?shot=` states for screenshots
  - `main.js` — the loop and state machine
- `screenshots/` — 4 real renders of the game's own code.

## License

MIT — see [LICENSE](LICENSE).
