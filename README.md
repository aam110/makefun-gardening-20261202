# Sunpatch Garden — 5 beds, 6 crops, 4 seasons

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/aam110/makefun-gardening-20261202/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/aam110/makefun-gardening-20261202/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Bounty page: https://make.fun/bounty/best-gardening-game-20261201-2200

**Sunpatch Garden** is a complete, original gardening game that runs offline in a
desktop browser from static files — no network, no build step. You are Mira the
Gardener: plant seeds, water the beds, and harvest crops across a 4-season
campaign before Winter ends.

## What is in the garden

- **5 named beds** — Sunny Bed, Herb Row, Berry Patch, Pumpkin Patch, Flower
  Border — 20 plots in all, each with its own water meter.
- **6 crops** — Tomato, Carrot, Pumpkin, Sunflower, Strawberry, Lettuce — each
  with its own growth time, value, and a season bonus (tomatoes pay double in
  Summer, pumpkins in Autumn, greenhouse strawberries in Winter).
- **4 seasons, 7 days each** — a season calendar, a per-season coin goal
  (120 coins), and Gold / Silver / Bronze medals on the results of every
  finished season.
- **A watering can in hand** — Mira carries it everywhere; press `C` to take
  it out, click a plot to water it. The pond refills the tank.
- **Seed + harvest inventories** — every seed and every picked crop counted,
  plus a tool belt (can, trowel, basket, shears), a garden minimap, and a
  legend.
- **Living garden** — sun, drifting clouds, butterflies, bees circling
  Scarecrow Sam, a pond, a toolshed, and a day that ends cleanly with the
  End Day button.

## How to play

- **WASD / arrow keys** — walk Mira around the garden.
- **Click a plot** — plant the selected seed, water a planted crop, or
  harvest a READY crop (the basket fills and coins land at once).
- **1–6** — pick a seed from the inventory. **C** — watering can.
  **B** — harvest basket. **E** — end the day (crops grow overnight if the
  soil is wet). **M** — toggle sound.
- Crops only grow when their soil is wet. A dry plot's water bar turns red —
  water it or it stalls. Harvest before the season turns: a new season keeps
  your crops but changes which one pays double.

## Screenshots

1. `1-cover.jpg` — Summer day 4: beds at every growth stage, watering can in
   hand, seed + harvest inventories, season calendar.
2. `2-spring.jpg` — Spring day 1: fresh sowing, sprouts, seed pouch open.
3. `3-autumn.jpg` — Autumn day 6: harvest rush, pumpkins ripe, basket full.
4. `4-winter.jpg` — Winter day 2: snow-dusted beds, greenhouse strawberries,
   season medals on show.

## Run it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome. To hand the entry in, run `main.ts` (Node 22, standard library only)
with `MAKEFUN_OUTPUT_DIR` set; it copies `game/` and `screenshots/` and
writes `dossier.json` via `vendor/makefun-game.ts`.

## Layout

- `main.ts` — the hand-in program.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/index.html` + `game/style.css` — the page.
- `game/src/state.js` — crops, beds, seasons, rules (plant / water / harvest / end day).
- `game/src/render.js` — all drawing: garden, crops, gardener, HUD, calendar.
- `game/src/audio.js` — WebAudio bleeps, no audio files.
- `game/src/main.js` — input, game loop, `?shot=` staging for screenshots.

Original art, names, and sounds — no copy of any commercial game. Licensed
under MIT (see `LICENSE`).
