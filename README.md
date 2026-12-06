[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/emafajriana/best-point-and-click-game-20261206-2000-entry2/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/emafajriana/best-point-and-click-game-20261206-2000-entry2/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Last Light of Pulau Karang

A point-and-click adventure for [make.fun's best point-and-click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000): a lighthouse keeper on the island Pulau Karang, a storm coming, and one dark lamp that must be lit before midnight.

**8 scenes, 21 clues, 19 combinations, 22 feats.** Walk the jetty, the beach, the lighthouse base and lamp room, the keeper's cottage, the garden and well, the cellar and the boat house. Examine 21 hotspots, each with its own text. Talk to Sari — she remembers everything you have done, across 5 dialogue lines. Chain 19 combinations into one puzzle gate: grapple the crank handle out of the well with rope and hook, befriend the gull, light the lantern to work the cellar, raise the supply boat on 2182 kHz, polish the prisms, dress the lamp — and strike the match.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

Point and click: gold `?` marks are examinable, arrows walk between scenes, the strip at the bottom is your inventory — click an object, then click where it belongs. A full win takes 61 actions and earns all 22 feats (score 4315).

## Layout

- `game/` — the playable game as static files (`index.html`, `src/data.js`, `src/logic.js`, `src/render.js`, `src/audio.js`, `src/main.js`); no network requests, no libraries
- `main.ts` — the Node 22 entrypoint: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's library, unchanged
- `screenshots/` — 4 real renders of the game's own code
- `test/logic-test.mjs` — the Node logic test: exact counts (8/21/19/22), a full play-through that wins, negative controls that fail
- `shottool/shots.mjs` — the screenshot + headless play pass used to take `screenshots/`

## License

MIT — see [LICENSE](LICENSE).
