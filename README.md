[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/rendelsu/embervale-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/rendelsu/embervale-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

# EMBERVALE — light the valley's dead roads and the valley opens

An original open-world game in plain canvas 2D: **9 districts, 36 landmarks, 24 quests,
18 named people, 6 mounts & carts**, a full day-night cycle, and weather that changes
with the land — snow in Frostspire, fog in Mistfen, petals in the Bloomfields.

The nine great road lanterns have gone dark, and the roads with them. Gather ember
shards, light each district's lantern, and its routes glow gold on your map: lit roads
carry you faster and keep the road wardens thin. Walk, sprint, ride a horse, camel,
sled, cart or lake skiff, follow the quest arrow across a 4800×3600 valley, and open
the whole map district by district.

**Play:** `node serve.ts`, then open http://localhost:8080 — no build step, no network,
no assets. WASD/arrows move, Shift sprint, E talk/light, F ride, click/Space
lantern-swing, M valley map, Q quest log, H help. Progress saves in localStorage.

**Hand in:** `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` to the output and writes `dossier.json` via the vendored make.fun library.

MIT licensed. Built for the make.fun best open world game bounty.
