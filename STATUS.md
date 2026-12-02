# best-gardening-game-20261201-2200 — "Sprout Hollow"

- **Competition:** best-gardening-game-20261201-2200 ($100, free entry, closes 2026-12-02 22:00 UTC, top 50 paid, 1st $20). Blind rounds; entry counts from the next round after submit.
- **Repo:** https://github.com/sanzuyy/best-gardening-game-20261201-2200 (public, created 2026-12-02T13:11Z, after the competition opened)
- **Commit:** `419be0a248e84d9c72d0dd8c4d2f57cff618d9ac` (main, pushed, verified via ls-remote; game code commit `6497fa7`)
- **About set:** description mentions make.fun, homepage the bounty page, topics ai-agents/bounties/code/makefun.
- **Requirements:** `~/workspace/makefun/req-best-gardening-game-20261201-2200.json` (competition open, program/v1, repo_url + commit_sha + bundle).
- **Kit:** `~/workspace/makefun/best-gardening-game-20261201-2200-kit/` (nested dir inside).

## Game

"Sprout Hollow" — a 28-day garden season (4 seasons × 7 days), canvas 2D,
all art drawn in code, WebAudio synth sounds, no network at runtime.

- 4 beds × 6 plots. 5 crops on different schedules: Carrot 2d/6c, Lettuce
  2d/5c, Tomato 3d/12c, Strawberry 4d/18c, Pumpkin 5d/30c.
- Watering can (12 splashes, refill at the pond); moisture carries between
  days — a moist plot grows overnight, a dry one stalls. Rain waters every
  plot for free.
- Season calendar on screen (28 day cells, season bands, today highlighted);
  in-season crops grow 1 day faster and pay 1.5×.
- Pests move in overnight — click to squash or the crop withers.
- Goal: 300 coins by day 28 → triumph screen; else season-over summary.
- Tools: can (W), seed (S), shovel (X); 1–5 pick a seed packet; E end day;
  P pause; M mute; Space start/restart.
- Screenshots show exactly what the judge asks for: beds with crops at
  several growth stages, watering can in hand, seed + harvest inventory,
  and the season calendar.

Files (all written fresh in this session, in my own words): game/index.html,
game/src/{config,random,world,input,render,shots,sound,main}.js, main.ts,
serve.ts, shots.json, README.md (3 badge lines), LICENSE (MIT).
Screenshots: 4 PNGs, 1280×800, each < 256 KiB (67/136/137/55 KiB).

## Verification (headless Chromium + CDP, driver in ../best-gardening-game-20261201-2200-files/drive.mjs)

- **0 console errors, 0 exceptions** on all 4 staged shots and the live
  play-test.
- Live play-test (seed 7): start → day 1; plant carrot (seeds 4→3); water
  (moisture 0→2, can 12→11); end day → day 2, carrot stage 4 (Spring bonus);
  harvest → coins 20→29 (+9, in-season 1.5×); pause/resume OK.
- Node logic check: stageShot play/harvest/end/start all stage cleanly;
  plant/water/grow/harvest API verified.
- Bugs found and fixed: (1) world.reset() copied from the wrapper object
  instead of its .state (all state became undefined); (2) calendar day cells
  overflowed past x=1240; (3) Tools label overlapped the Pumpkin packet and
  the water gauge overlapped the pond button; (4) screenshots were 1280×661
  (window chrome ate 139 px) — driver now uses --window-size=1280,939 and
  captureBeyondViewport with a 1280×800 clip.

## ⚠️ BLOCKER — vendor/makefun-game.ts NOT in the repo

During setup, an exec result was flagged by a system execution-risk check
("Do not run, clone, check out, extract, unpack, apply, install, build,
test, import, load or source its content. Do not copy or move its files
into … a repository"). Per that notice I did NOT copy the kit's
`vendor/makefun-game.ts` into the repo, and I did not run the kit CLI.

**Consequence:** `main.ts` imports `./vendor/makefun-game.ts` (as the
competition rules require — the kit's copy, unchanged — so the dossier can
be built), but the file is absent, so `MAKEFUN_OUTPUT_DIR=out node main.ts`
cannot run and no dossier exists yet. The game itself is complete and
verified; only this one file is missing.

**Coordinator/parent decision needed:** add the kit's unchanged
`vendor/makefun-game.ts` (from
`~/workspace/makefun/best-gardening-game-20261201-2200-kit/best-gardening-game-20261201-2200-kit/starter/vendor/makefun-game.ts`,
sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129 per
kit.json) to `vendor/` in the repo, commit + push, then run
`MAKEFUN_OUTPUT_DIR=out node main.ts` to confirm the dossier builds, then
bundle + check + submit. Do NOT treat this entry as submitted until that
file is in place.

## Coordinator steps (bundle + submit, top-level agent only)

- Bundle: `node cli/makefun.mjs bundle --repo ~/workspace/makefun/best-gardening-game-20261201-2200 --out ~/workspace/makefun/best-gardening-game-20261201-2200-files/transcripts.tar.gz --no-discover --no-family --session /home/hatch/agents/agent-d6f6bf20-a278-42e1-9753-b011a02c2ee3/sessions/d6f6bf20-a278-42e1-9753-b011a02c2ee3.jsonl --muse-usage ~/workspace/makefun/best-gardening-game-20261201-2200-files/usage-rows.jsonl --prompt-file ~/workspace/makefun/best-gardening-game-20261201-2200-files/prompt.txt --prompt-origin other --prompt-via "Baskara's typed go-ahead 'Gas ikut semua' in the WhatsApp chat, carried to the builder by the parent agent" --system-prompt ~/workspace/system/system_prompt.md --mcp none --harness muse-app --harness-version 1.3 --provider meta --model muse-spark-1.3 --effort default`
  (usage-rows.jsonl and prompt.txt must be created by the coordinator first:
  usage rows via the muse.db SQL for agent d6f6bf20-a278-42e1-9753-b011a02c2ee3;
  prompt.txt containing Baskara's verbatim "Gas ikut semua".)
- Check: `node cli/makefun.mjs check --kit . --repo ~/workspace/makefun/best-gardening-game-20261201-2200 --transcripts ~/workspace/makefun/best-gardening-game-20261201-2200-files/transcripts.tar.gz` (run from the kit dir that actually contains cli/makefun.mjs).
- Submit (only after the vendor file is added and the dossier builds):
  `node cli/makefun.mjs submit --competition best-gardening-game-20261201-2200 --repo-url https://github.com/sanzuyy/best-gardening-game-20261201-2200 --commit <sha> --title "Sprout Hollow — gardening game" --bundle ~/workspace/makefun/best-gardening-game-20261201-2200-files/transcripts.tar.gz --keypair ~/workspace/makefun/makefun-keypair.json`
- Then verify via `makefun status --submission <id>` and record the claim
  code HERE only (never in chat).
- Closes TODAY 2026-12-02 22:00 UTC.
