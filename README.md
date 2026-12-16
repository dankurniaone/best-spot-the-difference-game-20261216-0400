# Twin Windows

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/dankurniaone/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/dankurniaone/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Entry for the make.fun spot the difference bounty: https://make.fun/bounty/best-spot-the-difference-game-20261216-0400

Two pictures of the same place sit side by side. Some details changed between them. Click the changed detail in either picture and both copies get ringed. The counter at the top says how many are still hiding.

There are six scenes, from a rainy bookshop street to a botanical dome under glass. Each one holds eight to ten differences: a shop number, a cat that left its crate, a cable car that changed colour, a menu price, a frog that hopped away. Later scenes hide more of them and give you a tighter par time.

A find pays 1000 points, and finds in a row pay more, as long as each one lands within twelve seconds of the last. The streak bar under the counter shows that window draining. A wrong click costs 200 and tells you whether you were warm or cold.

Wherever your cursor sits in one picture, a ghost ring marks the same spot in the other, so you can compare the two details without looking back and forth. The clue rail along the bottom counts what is still hiding by kind: how many changed colour, how many vanished, how many moved. The progress pips carry the same colours. Three hints per scene draw a wide dashed ring near one remaining difference, name its kind and its corner of the picture, for 300 points each. Flip-compare ghosts picture B over picture A for a few seconds; finds refill that meter. There is a magnifier lens for close work, a keyboard reticle, stars for beating par, and best scores kept in the browser.

Picture A carries a seam. Left of the gold line you see picture B, right of it picture A, and the handle drags either way. One slow drag across a suspicious corner makes changed details jump while everything else sits still. A find in picture A near the seam pays 250 extra. Press `S` to park the seam, or nudge it with `,` and `.`.

Every picture is drawn in code on a canvas. There are no image files, no fonts to download and no libraries. The sounds are plain oscillators. The game runs offline from its own files.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080. Any static file server pointed at `game/` works too.

Keys: click either picture to guess, drag the seam handle in picture A, `S` parks or restores the seam, `,` and `.` nudge it, `H` hint, `B` flip-compare, `Z` lens, arrow keys plus `Enter` for the reticle, `Tab` switches picture, `1` to `6` jump to a scene, `Esc` scene picker, `P` pause, `R` restart, `M` sound.

Two flags help while working on it: `?auto=1` lets an autopilot hunt on its own, and `?selftest=1` checks every difference circle and pixel-diffs the two pictures of each scene. `node selftest.mjs` runs the logic half of that check without a browser.

## Layout

- `game/index.html` and `game/src/` hold the game. `scenes.js` lists the scenes and their difference circles, `paint.js` draws the pictures, `game.js` holds the rules, `render.js` paints the frame around the pictures, `audio.js` makes the sounds and `main.js` wires input to all of it.
- `main.ts` hands the entry in. It copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored library in `vendor/makefun-game.ts`.
- `screenshots/` holds four renders of the game. `shots.json` says which staged frame each one came from.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. See `LICENSE`.
