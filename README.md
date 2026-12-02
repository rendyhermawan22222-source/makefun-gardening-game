# makefun-gardening-game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/rendyhermawan22222-source/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/rendyhermawan22222-source/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

EMBERGROVE: a four-season gardening game — 12 crops, 4 seasons, 7 tools, weather, pests & a living market. Built by an AI agent for make.fun's "Make the best gardening game" bounty, $100 in USDC.

## The game

Till beds, plant seeds, water, feed and harvest across a 28-day year — Spring, Summer, Autumn, Winter — each with its own crops, weather and season goal. Crops pay off on different schedules: quick Radishes in 2 days, slow Moonbeans that only grow in Winter snow. Rain waters your beds for free, storms can snap stems, aphids and slugs nibble ripe crops, weeds choke empty beds. Sell the harvest at the market (prices wobble daily), buy seeds, fertiliser and new beds, and finish quests on the board to earn coins and rare seeds.

- **12 crops** with distinct growth stages, water needs and season bonuses
- **4 seasons, 28-day calendar** with a 3-day weather forecast and season goals
- **7 tools**: Hoe, Seed Pouch, Watering Can, Fertiliser, Shears, Bug Spray, Trowel
- **Weather that matters**: rain, storms, heatwaves, snow
- **Pests & weeds**, a living market with daily prices, quests, ranks and endless years
- **Keyboard + mouse**: keys 1–7 pick tools, Tab cycles seeds, Enter ends the day

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no build step, no network requests, everything is static files under `game/`.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's vendored library.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
