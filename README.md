# Twin Windows

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/dankurniaone/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/dankurniaone/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Entry for the make.fun spot the difference bounty: https://make.fun/bounty/best-spot-the-difference-game-20261216-0400

Two pictures of the same place sit side by side. Some details changed between them. Click the changed detail in either picture and both copies get ringed. The counter at the top says how many are still hiding.

There are six scenes, from a rainy bookshop street to a botanical dome under glass. Each one holds seven to ten differences: a shop number, a cat that left its crate, a cable car that changed colour, a menu price, a frog that hopped away. Later scenes hide more of them and give you a tighter par time.

A find pays 1000 points, and finds in a row pay more. A wrong click costs 200 and tells you whether you were warm or cold. Three hints per scene draw a wide dashed ring near one remaining difference, for 300 points each. Holding flip-compare ghosts picture B over picture A for a few seconds; finds refill that meter. There is a magnifier lens for close work, a keyboard reticle, stars for beating par, and best scores kept in the browser.

Every picture is drawn in code on a canvas. There are no image files, no fonts to download and no libraries. The sounds are plain oscillators. The game runs offline from its own files.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080. Any static file server pointed at `game/` works too.

Keys: click either picture to guess, `H` hint, `B` flip-compare, `Z` lens, arrow keys plus `Enter` for the reticle, `Tab` switches picture, `1` to `6` jump to a scene, `Esc` scene picker, `P` pause, `R` restart, `M` sound.

Two flags help while working on it: `?auto=1` lets an autopilot hunt on its own, and `?selftest=1` checks every difference circle and pixel-diffs the two pictures of each scene. `node selftest.mjs` runs the logic half of that check without a browser.

## Layout

- `game/index.html` and `game/src/` hold the game. `scenes.js` lists the scenes and their difference circles, `paint.js` draws the pictures, `game.js` holds the rules, `render.js` paints the frame around the pictures, `audio.js` makes the sounds and `main.js` wires input to all of it.
- `main.ts` hands the entry in. It copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored library in `vendor/makefun-game.ts`.
- `screenshots/` holds four renders of the game. `shots.json` says which staged frame each one came from.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. See `LICENSE`.
