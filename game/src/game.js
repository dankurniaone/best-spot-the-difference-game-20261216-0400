// The rules of Twin Windows with no drawing and no browser in them, so the
// Node self-test can import this file and check every difference circle.
// A run is one attempt at one scene: score, streak, hints, the flip meter
// and the clock all live here; render.js only paints what it finds.

import { SCENES } from './scenes.js';
import { SCORE, HINTS_PER_SCENE, FLIP_SECONDS, FLIP_REFILL, COMBO_SECONDS } from './config.js';

export function createRun(sceneIndex) {
  const scene = SCENES[sceneIndex];
  return {
    sceneIndex,
    scene,
    found: scene.diffs.map(() => false),
    foundAt: scene.diffs.map(() => -10),
    score: 0,
    streak: 0,
    bestStreak: 0,
    wrong: 0,
    hintsLeft: HINTS_PER_SCENE,
    hintRing: null,
    elapsed: 0,
    flipMeter: 1,
    flipping: false,
    complete: false,
    parBonus: 0,
    message: { text: '', kind: 'info', until: 0 },
    wrongMarks: [],
    shakePanel: -1,
    shakeUntil: 0,
    lastFoundLabel: '',
    lastFindAt: -Infinity,
    popups: [],
    seam: 300,
    seamFinds: 0,
    seamBonus: 0,
  };
}

// The seam: a draggable wipe inside picture A. Left of the seam you see
// picture B, right of it picture A, so one slow drag across a suspicious
// corner makes changed details jump while unchanged ones sit still.
// seam is a scene-space x; 0 parks it off the left edge (plain picture A).
export const SEAM_FIND_BONUS = 250;
export const SEAM_REACH = 90;

export function setSeam(run, x) {
  run.seam = Math.min(600, Math.max(0, Math.round(x)));
  return run.seam;
}

export function toggleSeam(run) {
  run.seam = run.seam > 0 ? 0 : 300;
  return run.seam;
}

/** True when a find in picture A lands close enough to the seam to pay. */
export function seamPays(run, diff, panel) {
  return panel === 0 && run.seam > 0 && Math.abs(diff.x - run.seam) <= SEAM_REACH;
}

/** Plain words for where a difference hides, for hint messages. */
export function quadrantName(diff) {
  const vertical = diff.y < 200 ? 'top' : diff.y > 400 ? 'bottom' : 'middle';
  const horizontal = diff.x < 200 ? 'left' : diff.x > 400 ? 'right' : 'centre';
  return vertical === 'middle' && horizontal === 'centre'
    ? 'dead centre' : `${vertical}-${horizontal}`;
}

/**
 * What sort of change a difference is, read off its label: 'colour',
 * 'vanished', 'moved' or plain 'changed'. The clue rail counts the ones
 * still hiding, so the hunt narrows by kind before it narrows by place.
 */
export function clueKind(diff) {
  const label = diff.label;
  if (/colour|teal|mint|violet|pink|green|flavour/.test(label)) return 'colour';
  if (/left|vanished|missing|wandered|flew|hopped|went out|lost its/.test(label)) return 'vanished';
  if (/moved|swung|turned|jumped|woke|opened|bloomed|grew|shrank|closed|died|dimmed|flipped|rose/.test(label)) return 'moved';
  return 'changed';
}

export const CLUE_COLOURS = {
  colour: '#8fd0ff',
  vanished: '#ff8fa3',
  moved: '#ffd166',
  changed: '#5ee0b8',
};

/** One line naming the kinds still hiding, e.g. "Still hiding: 2 colour · 1 vanished". */
export function clueSummary(run) {
  const counts = {};
  run.scene.diffs.forEach((diff, index) => {
    if (run.found[index]) return;
    const kind = clueKind(diff);
    counts[kind] = (counts[kind] || 0) + 1;
  });
  const parts = ['colour', 'vanished', 'moved', 'changed']
    .filter((kind) => counts[kind])
    .map((kind) => `${counts[kind]} ${kind}`);
  return parts.length ? `Still hiding: ${parts.join('  ·  ')}` : 'Nothing left hiding';
}

export function remaining(run) {
  return run.found.filter((hit) => !hit).length;
}

export function foundCount(run) {
  return run.found.length - remaining(run);
}

/** Index of the unfound difference whose circle holds (x, y), or -1. */
export function diffAt(run, x, y) {
  let best = -1;
  let bestDistance = Infinity;
  run.scene.diffs.forEach((diff, index) => {
    if (run.found[index]) return;
    const distance = Math.hypot(x - diff.x, y - diff.y);
    if (distance <= diff.r && distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });
  return best;
}

/** Distance to the nearest unfound difference, for warm/cold feedback. */
export function nearestDistance(run, x, y) {
  let best = Infinity;
  run.scene.diffs.forEach((diff, index) => {
    if (run.found[index]) return;
    best = Math.min(best, Math.hypot(x - diff.x, y - diff.y) - diff.r);
  });
  return best;
}

function say(run, text, kind, seconds = 2.6) {
  run.message = { text, kind, until: run.elapsed + seconds };
}

/**
 * One guess at scene-space (x, y) in the given panel. Returns 'found',
 * 'wrong', 'already' or 'done' so the caller can play the right sound.
 */
export function guessAt(run, x, y, panel) {
  if (run.complete) return 'done';
  const index = diffAt(run, x, y);
  if (index >= 0) {
    run.found[index] = true;
    run.foundAt[index] = run.elapsed;
    // The streak is a combo, not a tally: dawdle past the window between
    // finds and it starts again from one.
    if (run.elapsed - run.lastFindAt > COMBO_SECONDS) run.streak = 0;
    run.lastFindAt = run.elapsed;
    run.streak += 1;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    const seamBonus = seamPays(run, run.scene.diffs[index], panel) ? SEAM_FIND_BONUS : 0;
    if (seamBonus) {
      run.seamFinds += 1;
      run.seamBonus += seamBonus;
    }
    const points = SCORE.find + (run.streak - 1) * SCORE.streakStep + seamBonus;
    run.score += points;
    run.popups.push({ x, y, points, at: run.elapsed });
    run.flipMeter = Math.min(1, run.flipMeter + FLIP_REFILL);
    run.lastFoundLabel = run.scene.diffs[index].label;
    if (run.hintRing && run.hintRing.index === index) run.hintRing = null;
    if (remaining(run) === 0) {
      run.complete = true;
      const spare = Math.max(0, run.scene.par - run.elapsed);
      run.parBonus = Math.round(spare) * SCORE.parBonusPerSecond;
      run.score += run.parBonus;
      say(run, 'Every difference found.', 'good', 6);
      return 'complete';
    }
    say(run, seamBonus
      ? `Seam find: ${run.lastFoundLabel}. +${points}`
      : `Found it: ${run.lastFoundLabel}. +${points}`, 'good');
    return 'found';
  }
  const already = run.scene.diffs.some((diff, i) => run.found[i]
    && Math.hypot(x - diff.x, y - diff.y) <= diff.r);
  if (already) {
    say(run, 'That one is already ringed.', 'info', 1.6);
    return 'already';
  }
  run.wrong += 1;
  run.streak = 0;
  run.score = Math.max(0, run.score + SCORE.wrong);
  run.wrongMarks.push({ x, y, panel, at: run.elapsed });
  run.popups.push({ x, y, points: SCORE.wrong, at: run.elapsed });
  run.shakePanel = panel;
  run.shakeUntil = run.elapsed + 0.38;
  const gap = nearestDistance(run, x, y);
  if (gap < 46) say(run, 'Warm. Something is close to that spot. -200', 'warm');
  else if (gap < 110) say(run, 'Not there, but the same neighbourhood. -200', 'info');
  else say(run, 'Cold. Nothing changed over there. -200', 'bad');
  return 'wrong';
}

/** Spend a hint: a wide dashed ring somewhere around one unfound difference. */
export function useHint(run) {
  if (run.complete || run.hintsLeft <= 0) {
    if (!run.complete) say(run, 'No hints left in this scene.', 'bad', 1.8);
    return false;
  }
  const open = run.scene.diffs
    .map((diff, index) => ({ diff, index }))
    .filter(({ index }) => !run.found[index]);
  if (!open.length) return false;
  const pick = open[Math.floor(Math.random() * open.length)];
  // The ring is offset from the truth, so it narrows the search without
  // giving the exact spot away.
  const angle = Math.random() * Math.PI * 2;
  const offset = 34 + Math.random() * 30;
  run.hintRing = {
    index: pick.index,
    x: Math.min(560, Math.max(40, pick.diff.x + Math.cos(angle) * offset)),
    y: Math.min(560, Math.max(40, pick.diff.y + Math.sin(angle) * offset)),
    r: 96,
    until: run.elapsed + 5,
  };
  run.hintsLeft -= 1;
  run.score = Math.max(0, run.score + SCORE.hint);
  say(run, `Hint: a ${clueKind(pick.diff)} difference hides ${quadrantName(pick.diff)}. ${SCORE.hint}`, 'info');
  return true;
}

/** Advance the clock, the flip meter and fading marks by dt seconds. */
export function tickRun(run, dt) {
  if (!run.complete) run.elapsed += dt;
  if (run.flipping && !run.complete) {
    run.flipMeter -= dt / FLIP_SECONDS;
    if (run.flipMeter <= 0) {
      run.flipMeter = 0;
      run.flipping = false;
      say(run, 'Flip meter empty. Finds refill it.', 'info', 2);
    }
  } else if (run.flipMeter < 1) {
    run.flipMeter = Math.min(1, run.flipMeter + dt / 26);
  }
  if (run.hintRing && run.elapsed > run.hintRing.until) run.hintRing = null;
  run.wrongMarks = run.wrongMarks.filter((mark) => run.elapsed - mark.at < 1.1);
  run.popups = run.popups.filter((popup) => run.elapsed - popup.at < 1.5);
  if (run.streak > 0 && run.elapsed - run.lastFindAt > COMBO_SECONDS) run.streak = 0;
}

/** One to three stars: speed against par, minus a nudge for wrong clicks. */
export function starsFor(run) {
  if (!run.complete) return 0;
  let stars = 1;
  if (run.elapsed <= run.scene.par * 1.35) stars = 2;
  if (run.elapsed <= run.scene.par && run.wrong <= 3) stars = 3;
  return stars;
}

export function formatTime(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
