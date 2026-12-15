# makefun-spot-the-difference-game-20261215

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/alfeindumalang/makefun-spot-the-difference-game-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/alfeindumalang/makefun-spot-the-difference-game-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Double Take** — a spot-the-difference game with six hand-drawn picture pairs:
a sunny harbour, a night market, an alpine cabin, a coral reef, a desert
oasis and rooftops at dusk. Every scene is drawn procedurally on canvas (no
image assets), and the changed picture is the same scene with a handful of
sneaky mutations applied: a sun loses its smile, a boat changes colour, a
pigeon flies away, a whole tower's windows go dark.

Find 5 differences in the harbour and up to 10 on the rooftops before the
clock runs out. Click either picture to mark a spot — a green ring and tick
land on both pictures, with a particle burst and a rising combo bonus. A
wrong click costs 5 seconds. Three (later two) hints ring one unfound
difference in amber. Finishing earns up to three stars per level, saved
between visits, plus a time bonus. Sound effects are synthesized with
WebAudio; the only bundled asset is the Noto Sans font (SIL Open Font
License). The game makes no network requests and plays fully offline.

Controls: mouse or touch to mark; arrows/WASD move a magnifier and
Enter/Space marks, so the whole game is keyboard-playable. H = hint,
R = restart, P/Esc = pause, M = mute, 1–6 pick a level in the menu.

Source layout: `game/src/levels.js` (the six scenes and their differences),
`game/src/painters.js` (procedural canvas art), `game/src/render.js`
(pictures, markers, effects), `game/src/input.js` (mouse + keyboard),
`game/src/audio.js` (synthesized sound), `game/src/rng.js` (seeded
randomness), `game/src/main.js` (game flow). `main.ts` hands the entry in:
it copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in a desktop browser
# (any static server works too, e.g. python3 -m http.server -d game)
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=41dv6w2c&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
