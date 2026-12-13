# Reel & Ledger — Seven Lakes of the Drowned Coast

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/rsronihasan5/best-fishing-game-20261213-1200-entry/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/rsronihasan5/best-fishing-game-20261213-1200-entry/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Entered in the [make.fun best fishing game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200).

A complete, original fishing game that runs offline in a desktop browser from
its own static files. No network requests, no libraries, no build step: open
`game/index.html` through any static server and fish.

## The game

You keep the harbour ledger. Every day is priced in coin, live, in the rail on
the right of the screen: catches counted, each kept fish with its value, and
the day's worth as a headline number. Out-price the day's rival to climb the
eight-angler ladder — each rival's plan is printed, so you can counter it.

- **Seven lakes** (Millpond, Reedmere, Glassmere, Emberfall, Frostbite Tarn,
  Moonlit Mangrove, the Abyssal Deep), unlocked by level and permit, each with
  its own palette, snag risk and species pool.
- **36 species** with depth bands, feeding-hour windows, fight styles
  (runner / diver / shaker / bulldog / ghost), rarity, size grades from Sprat
  to Record, and a codex that records counts and personal bests.
- **Read the water**: fish shadows cruise their depth band; aim the ring with
  mouse or arrows, choose surface / mid-water / the deep with W/S, hold SPACE
  to charge the cast and release in the gold. Landing on a shadow spooks it;
  landing near one draws it in.
- **The bite** is a readable dip, a shrinking ring and a strike window —
  perfect hooks start the fight calmer.
- **The fight** is a telegraphed duel: the fish declares RUN, DIVE, SHAKE,
  LEAP or REST a breath before it acts. Reel only on rests, ease off on runs,
  lean A/D against the run direction, and keep line tension in the gold sweet
  spot or it snaps.
- **Systems that interact**: tackle shop (5 rods, 4 reels, 4 lines, 6 lures,
  6 baits — gear changes cast reach, tension tolerance, depth and which fish
  take interest), day clock with golden hour, forecast weather fronts, three
  harbour contracts a day, 16 honours, levels, streaks, keep-for-coin or
  release-for-xp, and a day-end ledger page. Progress saves to localStorage.
- **Feel**: procedural canvas art (layered hills, volcano, aurora, mangrove
  roots, glitter path, depth bands), particles, screen shake, and procedural
  WebAudio — cast whoosh, splash, bite plip, reel clicks, strain creaks,
  catch jingles, water-and-bird ambience and a plucked-string figure.

## Controls

Mouse or ←/→ aim · W/S depth · hold SPACE (or mouse) charge, release to cast ·
SPACE strike on the ring · hold SPACE reel on rests, A/D lean in the fight ·
K keep · R release / reel in · B shop · M lakes · C codex · T rivals ·
Q contracts · H help · P pause · Esc close.

## Layout

`game/src/` holds one-job modules: species, lakes, tackle, rivals, quests,
clock/weather, cast, bite, fight, shadows, economy, grading, shop, panels,
ledger rail, HUD, sky, scenery, water, fish art, angler, audio, particles,
save, shots. `main.ts` copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` via the kit's `buildDossier` in
`vendor/makefun-game.ts` (unchanged). Screenshots are real browser renders of
the game's own code, staged through `?shot=cover|shop|codex|night`.

MIT licensed. Built for the make.fun "best fishing game" bounty.
