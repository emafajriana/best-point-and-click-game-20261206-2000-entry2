# BUILD REPORT — The Last Light of Pulau Karang (REBUILD)

Comp: best-point-and-click-game-20261206-2000 — $100, top 50 share.
Rebuild reason: the first build (repo `...-entry`, commit 0c71632) was built
before the comp opened (20:00 WIB belief vs 20:00 UTC reality) and can never
be submitted. This entry was authored fresh, in this session, from the brief
alone — no source file from the first build was read, copied or reused.

## Repo

- https://github.com/emafajriana/best-point-and-click-game-20261206-2000-entry2
- Created 2026-12-06T20:08:09Z (after opening 2026-12-06T20:00:00Z), public
- Commit: HEAD at tap time (`finish-pointclick-rebuild.sh` resolves it
  from `git rev-parse HEAD` when run); the game tree was first pushed
  as 09b5f61, plus finish-script/report commits after it
- About: description names make.fun, homepage
  https://make.fun/bounty/best-point-and-click-game-20261206-2000, topics
  makefun, point-and-click, adventure-game, html5-game (verified via gh)

## What was built

- 8 scenes: Jetty, Beach & Reef, Lighthouse Base, Lamp Room, Keeper's
  Cottage, Garden & Well, Cellar, Boat House
- 21 hotspots, each with its own text; several hide items
- Sari, an NPC with 5 dialogue lines that remember what the player did
- 19 combinations chaining into one puzzle gate (grapple the crank handle
  out of the well, befriend the gull, fuse + radio 2182 kHz, polish the
  prisms, dress the lamp, strike the match)
- 22 feats; scored win ending
- Full win in 61 actions, score 4315, 22/22 feats

## Tests (all in this session, after opening)

- `node test/logic-test.mjs`: 27/27 pass — exact counts 8/21/19/22,
  full play-through wins, negative controls fail
- Headless Chrome play pass (`node shottool/shots.mjs`): zero console
  errors, zero page errors, zero external requests; real-click grapple
- Grader-faithful main.ts run (uid 65534, foreign cwd, root-owned
  /output, env -i): exit 0 twice, outputs byte-identical, /output
  itself never removed
- Screenshots: 4 JPEGs, 1280x720, each under 256 KiB, real renders of
  the game's own code

## Bundle / check — PENDING COORDINATOR STEP

`finish-pointclick-rebuild.sh` stops at its first gate: muse-usage.jsonl
is missing. The coordinator must export the builder session's usage rows
(a478d323-ea03-4fa4-8d82-f6aa0f12af84) from muse.db after this run
completes, then run the finish script (bundle + check only, NO submit).

## Submit

NOT submitted. Needs Firli's tap; on his tap the coordinator writes his
verbatim tap to prompt.txt and submits the then-current HEAD with the bundle.
