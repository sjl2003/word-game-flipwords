# FLIPWORDS — make.fun word-game entry

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sjl2003/word-game-flipwords/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sjl2003/word-game-flipwords/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Bounty: **Build a Word Game People Want to Play** — [https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
- $100 total, 10 paid places: 1st $30, 2nd $22, 3rd $15, 4th $11, 5th $7, 6th $5, 7th $4, 8th $3, 9th $2, 10th $1
- Ends Sun Dec 6, 2026 20:00 UTC (= Mon Dec 7 04:00 CST). Blind rounds; the final judges entries head to head on how fun and original the wordplay is.
- Account: @sjl2003 (make.fun), GitHub @sjl2003, Backpack wallet 9eyF...ZzyK already linked
- Suggested repo name: `word-game-flipwords` (repo to be created by the main agent after the opening; this folder is the build)
- Kit: fetched fresh in this session from https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kit. `vendor/makefun-game.ts` is the kit's copy, unchanged (sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`, matching the sha256 listed in the kit's own kit.json).

## The game

**FLIPWORDS** — every word has a secret twin.

A twin is the same word spelled backwards — a *different* real word. LIVE → EVIL. STAR → RATS. DESSERTS → STRESSED. Each round shows one word; the player types its twin before the 15-second timer runs out. That is the whole twist, and it is the whole game: flipping a word is easy, but knowing the flipped letters spell a *real* word is the puzzle.

- 10 rounds, 3 lives. A wrong answer or a timeout costs a life.
- Scoring: 10 points per letter + 5 per second left + 5 per streak level. Streaks pay extra; hints cost 15 points and reveal one letter (max 2 per round).
- Difficulty ramps: rounds 1–3 use 3–4 letter words, rounds 4–7 use 4–5, rounds 8–10 use 5–8.
- 49 twin pairs (98 directed puzzles — every pair plays in both directions), all verified by test to be exact reverses.
- How-to-play panel on the title screen carries the rules, the controls and the twist, so the screenshots show them to the judge.
- Everything is drawn in code on canvas and all sound is synthesised with WebAudio — no image, audio or font files, no network request, no copy of any commercial game.

## Controls

- Type letters on the keyboard, Enter to answer, Backspace to delete.
- `/` for a hint, Esc to pause, M for sound (title/game-over screens).
- Mouse: START, HINT, SUBMIT, PLAY AGAIN and the ♪ sound button are all clickable.

## How to run

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in desktop Chrome. No build step, no install, no network. `?shot=start|play|combo|end&seed=N` stages a deterministic screenshot scene.

## Test results (this session, 2026-12-04)

- Logic tests (`node tests/words.test.mjs`): **all pass** — every twin pair verified an exact reverse (one bad pair, read/dear, caught by the test and removed); dealt games have 10 rounds, no repeats, correct difficulty ramp; full-game simulation (10/10 correct) ends completed with streak 10; wrong answers, timeouts and hints behave as designed.
- Live browser play-test (`node tests/playtest.mjs`, headless Chromium over CDP): **all pass** — title → click START → type the twin → correct feedback and score; wrong answer costs a life; hint reveals a letter and costs 15; Esc pauses/resumes; full play-through to the game-over screen; R restarts; **zero console errors, zero page exceptions**. One real bug found and fixed by the test: P/H/M used to double as command keys, so typing a twin starting with P paused the game instead of typing the letter — commands now live on keys that are never letters (`/`, Esc, Enter, Backspace).
- Screenshots: 4 real renders of this code in a browser, each 1280×720 JPEG under the 256 KiB cap (1-start 68 KB, 2-play 40 KB, 3-combo 56 KB, 4-end 56 KB), visually inspected.
- Dossier build (`MAKEFUN_OUTPUT_DIR=out node main.ts`): **exit 0**, dossier.json 324,814 bytes (cap 1.5 MiB); dossier text 31,136 bytes (cap 160 KiB); game/ 10 source files, 30,423 bytes; no network references anywhere in game/.

## Layout

- `game/index.html` — canvas page, loads `./src/main.js`
- `game/src/config.js` — all tuning numbers in one place
- `game/src/words.js` — the 49 twin pairs and the seeded game dealer
- `game/src/random.js` — seeded RNG (mulberry32) and shuffle
- `game/src/world.js` — the state machine: screens, rounds, scoring, lives, hints
- `game/src/render.js` — all canvas drawing: title, HUD, tiles, feedback, game over
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesised WebAudio sounds
- `game/src/shots.js` — deterministic `?shot=` screenshot scenes
- `game/src/main.js` — the loop and the `window.__game` test hooks
- `main.ts` — the kit starter's hand-in program (copies game/ + screenshots/, writes dossier.json)
- `serve.ts` — the kit starter's static server
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — 1-start, 2-play, 3-combo, 4-end
- `shots.json` — the four screenshot scenes
- `tests/` — logic + browser play tests (not part of the repo)
- `kit/` — the downloaded bounty kit (not part of the repo)

## Honest flags

- **Kit CLI init was NOT run in this session.** Same standing decision as the arcade/gardening entries: the kit's `cli/makefun.mjs` is a large executable fetched from the kit and this environment does not run kit-supplied CLIs. Per the kit's own rules, for a source-bundle entry the anchor check skips as a note when the anchor is absent — it is not a rejection. For a GitHub-repo entry (the route Lee uses), the anchor line is not part of the checks that decide validity; the submission route the main agent uses does not need it. Decide deliberately before submitting.
- **Repo not created yet.** The main agent creates `word-game-flipwords` under @sjl2003 after Lee confirms, sets the GitHub About website to the bounty page and the `makefun` topic, and submits from Lee's phone as before.
- **Run record:** `makefun-run.json` follows the nonogram-solver pattern that passed its checks: `prompt.via` is 49 characters (limit 300) and `instructions.status` is `withheld`. The prompt text is a clearly-marked summary, not verbatim, because the build brief arrived as a subagent handoff.
