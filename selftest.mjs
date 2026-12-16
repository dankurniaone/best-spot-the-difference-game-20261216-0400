// Logic self-test, no browser needed: node selftest.mjs
// Checks every scene's difference count, that clicking each difference
// centre registers a find, that wrong clicks and hints behave, and that a
// full clear completes the scene with a par bonus.

import { SCENES } from './game/src/scenes.js';
import { createRun, guessAt, useHint, remaining, starsFor, clueKind, clueSummary, tickRun, setSeam, toggleSeam, seamPays, quadrantName } from './game/src/game.js';

let failures = 0;
function check(ok, label) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
  if (!ok) failures += 1;
}

SCENES.forEach((scene, sceneIndex) => {
  check(scene.diffs.length >= 7 && scene.diffs.length <= 10,
    `${scene.id}: ${scene.diffs.length} differences, par ${scene.par}s`);
  const ids = new Set(scene.diffs.map((diff) => diff.id));
  check(ids.size === scene.diffs.length, `${scene.id}: difference ids are unique`);
  scene.diffs.forEach((diff) => {
    const inBounds = diff.x - diff.r >= -20 && diff.x + diff.r <= 620
      && diff.y - diff.r >= -20 && diff.y + diff.r <= 620;
    if (!inBounds) check(false, `${scene.id}/${diff.id}: circle leaves the picture`);
    const run = createRun(sceneIndex);
    const result = guessAt(run, diff.x, diff.y, 0);
    if (result !== 'found') check(false, `${scene.id}/${diff.id}: centre click gave ${result}`);
    const again = guessAt(run, diff.x, diff.y, 1);
    if (again !== 'already') check(false, `${scene.id}/${diff.id}: re-click gave ${again}`);
  });
  // Circles should not swallow each other's centres.
  scene.diffs.forEach((a, i) => {
    scene.diffs.forEach((b, j) => {
      if (i >= j) return;
      const gap = Math.hypot(a.x - b.x, a.y - b.y);
      if (gap < 52) check(false, `${scene.id}: ${a.id} and ${b.id} centres only ${gap.toFixed(0)}px apart`);
    });
  });
});

const run = createRun(0);
check(guessAt(run, 300, 572, 0) === 'wrong' && run.wrong === 1, 'wrong click counted, streak reset');
check(useHint(run) && run.hintRing !== null && run.hintsLeft === 2, 'hint spends one and rings an area');
const hinted = run.scene.diffs[run.hintRing.index];
check(Math.hypot(run.hintRing.x - hinted.x, run.hintRing.y - hinted.y) < run.hintRing.r,
  'hint ring actually covers its difference');

const full = createRun(5);
full.elapsed = 60;
full.scene.diffs.forEach((diff) => guessAt(full, diff.x, diff.y, 1));
check(full.complete && remaining(full) === 0, 'clearing the dome completes the scene');
check(full.parBonus > 0 && starsFor(full) === 3, `par bonus ${full.parBonus}, ${starsFor(full)} stars`);
check(full.bestStreak === full.scene.diffs.length, 'streak counts every find in a row');

// Clue rail: every difference has a kind, and the summary counts the rest.
const kinds = new Set(['colour', 'vanished', 'moved', 'changed']);
SCENES.forEach((scene) => {
  scene.diffs.forEach((diff) => {
    if (!kinds.has(clueKind(diff))) check(false, `${scene.id}/${diff.id}: bad clue kind`);
  });
});
const clueRun = createRun(0);
check(clueSummary(clueRun).startsWith('Still hiding:'), `clue summary: ${clueSummary(clueRun)}`);
guessAt(clueRun, clueRun.scene.diffs[0].x, clueRun.scene.diffs[0].y, 0);
check(clueRun.popups.length === 1 && clueRun.popups[0].points > 0, 'find floats a score popup');
// Combo window: a find after a long pause restarts the streak at one.
const combo = createRun(0);
guessAt(combo, combo.scene.diffs[0].x, combo.scene.diffs[0].y, 0);
combo.elapsed += 5;
guessAt(combo, combo.scene.diffs[1].x, combo.scene.diffs[1].y, 0);
check(combo.streak === 2, 'quick second find keeps the combo');
combo.elapsed += 30;
tickRun(combo, 0.1);
check(combo.streak === 0, 'combo drains after the window');
guessAt(combo, combo.scene.diffs[2].x, combo.scene.diffs[2].y, 0);
check(combo.streak === 1, 'late find restarts the streak at one');

// The seam: clamps, toggles, and pays only for near-seam finds in A.
const seamRun = createRun(0);
check(setSeam(seamRun, 9999) === 600 && setSeam(seamRun, -5) === 0, 'seam clamps to the picture');
check(toggleSeam(seamRun) === 300 && toggleSeam(seamRun) === 0, 'seam toggles parked and back');
setSeam(seamRun, seamRun.scene.diffs[0].x);
check(seamPays(seamRun, seamRun.scene.diffs[0], 0), 'find on the seam pays');
check(!seamPays(seamRun, seamRun.scene.diffs[0], 1), 'find in picture B does not pay seam bonus');
const seamScore = seamRun.score;
guessAt(seamRun, seamRun.scene.diffs[0].x, seamRun.scene.diffs[0].y, 0);
check(seamRun.score === seamScore + 1250 && seamRun.seamFinds === 1,
  `seam find pays 1000 + 250 (score ${seamRun.score})`);
check(quadrantName({ x: 80, y: 80 }) === 'top-left'
  && quadrantName({ x: 300, y: 300 }) === 'dead centre', 'hint quadrants read plainly');

console.log(failures ? `\n${failures} check(s) failed` : '\nall checks green');
process.exitCode = failures ? 1 : 0;
