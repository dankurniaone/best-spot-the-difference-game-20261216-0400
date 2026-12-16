// Boot, input and the one loop. Screens: play, picker (Esc), paused and the
// scene-complete card. Query flags for the maker: ?shot=cover|reef|bakery|
// alpine stages a deterministic frame for screenshots, ?auto=1 lets an
// autopilot hunt on its own, and ?selftest=1 checks every difference circle
// and pixel-diffs the two pictures of each scene.

import { PANELS, SCENE_SIZE, BEST_KEY } from './config.js';
import { SCENES } from './scenes.js';
import { createRun, guessAt, useHint, tickRun, remaining, clueSummary, setSeam, toggleSeam } from './game.js';
import { paintScene } from './paint.js';
import { createRenderer } from './render.js';
import { sound } from './audio.js';

const params = new URLSearchParams(window.location.search);
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);

function readBests() {
  try {
    return JSON.parse(window.localStorage.getItem(BEST_KEY) || '{}');
  } catch {
    return {};
  }
}
function saveBests(bests) {
  try {
    window.localStorage.setItem(BEST_KEY, JSON.stringify(bests));
  } catch {
    // Storage can be off; bests then last this visit only.
  }
}

const state = {
  run: createRun(0),
  screen: 'play',
  bests: readBests(),
  mouse: { x: -100, y: -100, panel: -1 },
  reticle: { panel: 0, x: 300, y: 300, visible: false },
  magnifier: false,
  muted: false,
  time: 0,
  buttons: [],
  confetti: [],
  selftestLines: [],
};
let pendingCompleteAt = 0;
let autoTimer = 0;

function announce(message) {
  status.textContent = message;
}

function startScene(index) {
  state.run = createRun(Math.max(0, Math.min(SCENES.length - 1, index)));
  state.screen = 'play';
  state.confetti = [];
  state.reticle.visible = false;
  pendingCompleteAt = 0;
  const { scene } = state.run;
  state.run.message = {
    text: `${scene.name}: ${clueSummary(state.run).replace('Still hiding', 'hiding')}.`,
    kind: 'info',
    until: 4.2,
  };
  announce(`${scene.name}. ${scene.diffs.length} differences to find.`);
}

function spawnConfetti() {
  const colours = ['#ff6b57', '#ffd166', '#5ee0b8', '#8fd0ff', '#ff8fa3', '#f7efdd'];
  state.confetti = Array.from({ length: 150 }, (_, i) => ({
    x: Math.random() * 1280,
    y: -30 - Math.random() * 320,
    vx: (Math.random() - 0.5) * 70,
    vy: 130 + Math.random() * 170,
    rot: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 7,
    size: 8 + Math.random() * 10,
    colour: colours[i % colours.length],
  }));
}

function recordBest() {
  const { run } = state;
  const stars = run.elapsed <= run.scene.par && run.wrong <= 3 ? 3
    : run.elapsed <= run.scene.par * 1.35 ? 2 : 1;
  const old = state.bests[run.scene.id];
  if (!old || run.score > old.score) {
    state.bests[run.scene.id] = { score: run.score, stars: Math.max(stars, old?.stars || 0) };
    saveBests(state.bests);
  }
}

function applyGuess(x, y, panel) {
  const result = guessAt(state.run, x, y, panel);
  if (result === 'found') sound.find(state.run.streak);
  else if (result === 'complete') {
    sound.complete();
    spawnConfetti();
    recordBest();
    pendingCompleteAt = performance.now() + 1150;
    announce(`Scene complete. Score ${state.run.score}.`);
  } else if (result === 'wrong') {
    if (state.run.message.kind === 'warm') sound.warm();
    else sound.wrong();
  } else if (result === 'already') sound.click();
  if (result === 'found') announce(`Found. ${remaining(state.run)} left.`);
  return result;
}

function toggleFlip() {
  const { run } = state;
  if (!run.flipping && run.flipMeter <= 0.02) {
    run.message = { text: 'Flip meter empty. Finds refill it.', kind: 'bad', until: run.elapsed + 2 };
    return;
  }
  run.flipping = !run.flipping;
  if (run.flipping) sound.flip();
}

function handleButton(id) {
  sound.unlock();
  if (id.startsWith('scene-')) {
    sound.click();
    startScene(Number(id.slice(6)));
  } else if (id === 'hint') {
    if (useHint(state.run)) sound.hint();
  } else if (id === 'flip') toggleFlip();
  else if (id === 'lens') {
    state.magnifier = !state.magnifier;
    sound.click();
  } else if (id === 'next') {
    sound.click();
    if (state.run.sceneIndex >= SCENES.length - 1) state.screen = 'picker';
    else startScene(state.run.sceneIndex + 1);
  } else if (id === 'replay') {
    sound.click();
    startScene(state.run.sceneIndex);
  } else if (id === 'menu') {
    sound.click();
    state.screen = 'picker';
  } else if (id === 'resume') {
    sound.click();
    state.screen = 'play';
  }
}

function panelAt(stageX, stageY) {
  for (let i = 0; i < PANELS.length; i += 1) {
    const p = PANELS[i];
    if (stageX >= p.x && stageX <= p.x + p.w && stageY >= p.y && stageY <= p.y + p.h) return i;
  }
  return -1;
}

let draggingSeam = false;

canvas.addEventListener('pointermove', (event) => {
  const pos = renderer.toStage(event.clientX, event.clientY);
  state.mouse = { x: pos.x, y: pos.y, panel: panelAt(pos.x, pos.y) };
  if (draggingSeam && state.screen === 'play') {
    const p = PANELS[0];
    setSeam(state.run, (pos.x - p.x) / p.w * SCENE_SIZE);
  }
});

canvas.addEventListener('pointerup', () => { draggingSeam = false; });

canvas.addEventListener('pointerdown', (event) => {
  sound.unlock();
  const pos = renderer.toStage(event.clientX, event.clientY);
  const hit = [...state.buttons].reverse()
    .find((b) => pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h);
  if (hit) {
    handleButton(hit.id);
    return;
  }
  if (state.screen !== 'play') return;
  const panel = panelAt(pos.x, pos.y);
  if (panel < 0) return;
  const p = PANELS[panel];
  const x = (pos.x - p.x) / p.w * SCENE_SIZE;
  const y = (pos.y - p.y) / p.h * SCENE_SIZE;
  // Grabbing near the seam drags it instead of guessing.
  if (panel === 0 && state.run.seam > 0 && Math.abs(x - state.run.seam) < 20) {
    draggingSeam = true;
    setSeam(state.run, x);
    return;
  }
  state.reticle = { panel, x, y, visible: false };
  applyGuess(x, y, panel);
});

window.addEventListener('keydown', (event) => {
  sound.unlock();
  const code = event.code;
  if (code === 'Escape') {
    state.screen = state.screen === 'picker' ? 'play' : 'picker';
    event.preventDefault();
    return;
  }
  if (code.startsWith('Digit')) {
    const index = Number(code.slice(5)) - 1;
    if (index >= 0 && index < SCENES.length) startScene(index);
    return;
  }
  switch (code) {
    case 'KeyP':
      if (state.screen === 'play') state.screen = 'paused';
      else if (state.screen === 'paused') state.screen = 'play';
      break;
    case 'KeyM':
      state.muted = sound.toggleMute();
      break;
    case 'KeyR':
      if (state.screen === 'play' || state.screen === 'complete') startScene(state.run.sceneIndex);
      break;
    case 'KeyH':
      if (state.screen === 'play' && useHint(state.run)) sound.hint();
      break;
    case 'KeyB':
      if (state.screen === 'play') toggleFlip();
      break;
    case 'KeyZ':
      state.magnifier = !state.magnifier;
      break;
    case 'KeyS':
      if (state.screen === 'play') {
        toggleSeam(state.run);
        sound.click();
      }
      break;
    case 'Comma':
      if (state.screen === 'play') setSeam(state.run, state.run.seam - 24);
      break;
    case 'Period':
      if (state.screen === 'play') setSeam(state.run, state.run.seam + 24);
      break;
    case 'Tab':
      state.reticle.panel = state.reticle.panel === 0 ? 1 : 0;
      state.reticle.visible = true;
      event.preventDefault();
      break;
    case 'ArrowLeft':
    case 'ArrowRight':
    case 'ArrowUp':
    case 'ArrowDown': {
      const step = event.shiftKey ? 4 : 16;
      state.reticle.visible = true;
      if (code === 'ArrowLeft') state.reticle.x -= step;
      if (code === 'ArrowRight') state.reticle.x += step;
      if (code === 'ArrowUp') state.reticle.y -= step;
      if (code === 'ArrowDown') state.reticle.y += step;
      state.reticle.x = Math.min(592, Math.max(8, state.reticle.x));
      state.reticle.y = Math.min(592, Math.max(8, state.reticle.y));
      event.preventDefault();
      break;
    }
    case 'Enter':
    case 'Space':
      if (state.screen === 'play' && state.reticle.visible) {
        applyGuess(state.reticle.x, state.reticle.y, state.reticle.panel);
      } else if (state.screen === 'complete') {
        handleButton(state.run.sceneIndex >= SCENES.length - 1 ? 'menu' : 'next');
      } else if (state.screen === 'paused') state.screen = 'play';
      event.preventDefault();
      break;
    default:
      break;
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.screen === 'play' && !state.run.complete) state.screen = 'paused';
});

// ---------------------------------------------------------- staged frames
function stageRun(sceneIndex, foundIndexes, options = {}) {
  const run = createRun(sceneIndex);
  run.elapsed = options.elapsed ?? 42;
  run.score = options.score ?? 4000;
  run.streak = options.streak ?? 3;
  run.bestStreak = run.streak;
  run.hintsLeft = options.hintsLeft ?? 3;
  run.flipMeter = options.flipMeter ?? 0.8;
  run.flipping = Boolean(options.flipping);
  foundIndexes.forEach((index) => {
    run.found[index] = true;
    run.foundAt[index] = run.elapsed - 3;
  });
  run.lastFindAt = run.elapsed - 2;
  if (options.recentFind !== undefined) {
    run.foundAt[options.recentFind] = run.elapsed - 0.3;
    const diff = run.scene.diffs[options.recentFind];
    run.popups = [{ x: diff.x, y: diff.y, points: options.popupPoints ?? 1300, at: run.elapsed - 0.3 }];
  }
  if (options.hintAround !== undefined) {
    const diff = run.scene.diffs[options.hintAround];
    run.hintRing = {
      index: options.hintAround,
      x: Math.min(540, diff.x + 44),
      y: Math.max(70, diff.y - 38),
      r: 96,
      until: run.elapsed + 30,
    };
  }
  run.seam = options.seam ?? 300;
  run.seamFinds = options.seamFinds ?? 1;
  run.seamBonus = run.seamFinds * 250;
  run.message = {
    text: options.message || '',
    kind: options.messageKind || 'good',
    until: run.elapsed + 30,
  };
  state.run = run;
  state.screen = 'play';
  state.time = 2.4;
}

function stageShot(name) {
  if (name === 'reef') {
    stageRun(2, [0, 1, 2, 3, 6], {
      elapsed: 68, score: 7250, streak: 4, hintsLeft: 2, hintAround: 7, seam: 0,
      message: 'Hint: a vanished difference hides in the ring. -300', messageKind: 'info',
    });
    state.magnifier = true;
    // Lens centred just above the diving helmet, small enough that the
    // starfish and fan-coral rings beside it stay fully in view.
    state.mouse = { x: PANELS[0].x + 238, y: PANELS[0].y + 460, panel: 0 };
  } else if (name === 'bakery') {
    stageRun(4, [0, 4, 8], {
      elapsed: 51, score: 3400, streak: 2, flipping: true, flipMeter: 0.62, seam: 0,
      message: 'Flip compare: picture B ghosted over picture A.', messageKind: 'info',
    });
  } else if (name === 'alpine') {
    stageRun(3, [0, 1, 3, 4, 7], {
      elapsed: 88, score: 9150, streak: 5, recentFind: 0, popupPoints: 1600, seam: 250,
      message: 'Found it: the far cable car turned green. +1600',
    });
    // Twin cursor resting on the banner, ghost ring marking picture B.
    state.mouse = { x: PANELS[0].x + 303, y: PANELS[0].y + 432, panel: 0 };
  } else if (name === 'picker') {
    stageRun(0, [], { elapsed: 0, score: 0, streak: 0, message: '' });
    state.screen = 'picker';
  } else {
    // Cover: the bookshop, four ringed, four still hiding. The twin cursor
    // sits on the umbrella so its ghost ring shows in picture B, and the
    // cat find is still floating its score popup.
    stageRun(0, [0, 1, 2, 4], {
      elapsed: 42, score: 4650, streak: 3, recentFind: 4, popupPoints: 1300,
      seam: 348, message: 'Drag the seam: left of it is picture B.',
      messageKind: 'info',
    });
    state.mouse = { x: PANELS[0].x + 119, y: PANELS[0].y + 390, panel: 0 };
  }
  // Re-assert the staged mouse on every paint: a browser can fire a
  // pointermove sync at load, which would otherwise move the lens (or
  // drop it) before the staged frame is captured.
  const stagedMouse = { ...state.mouse };
  let painted = 0;
  function paint() {
    state.mouse = { ...stagedMouse };
    renderer.draw(state);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

// ---------------------------------------------------------------- self-test
function runSelfTest() {
  const lines = [];
  let failures = 0;
  const check = (ok, label) => {
    lines.push(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
    if (!ok) failures += 1;
  };
  SCENES.forEach((scene, sceneIndex) => {
    check(scene.diffs.length >= 7 && scene.diffs.length <= 10,
      `${scene.id}: ${scene.diffs.length} differences`);
    scene.diffs.forEach((diff) => {
      const run = createRun(sceneIndex);
      const result = guessAt(run, diff.x, diff.y, 0);
      if (result !== 'found' && result !== 'complete') {
        check(false, `${scene.id}/${diff.id}: centre click missed`);
      }
    });
    // Pixel-diff the two pictures: changed pixels should cluster inside the
    // difference circles (glows may spill a little past them).
    const images = [0, 1].map((variant) => {
      const off = document.createElement('canvas');
      off.width = SCENE_SIZE;
      off.height = SCENE_SIZE;
      const oc = off.getContext('2d');
      paintScene(oc, scene, variant, 0);
      return oc.getImageData(0, 0, SCENE_SIZE, SCENE_SIZE).data;
    });
    let changed = 0;
    let outside = 0;
    for (let y = 0; y < SCENE_SIZE; y += 2) {
      for (let x = 0; x < SCENE_SIZE; x += 2) {
        const at = (y * SCENE_SIZE + x) * 4;
        const delta = Math.abs(images[0][at] - images[1][at])
          + Math.abs(images[0][at + 1] - images[1][at + 1])
          + Math.abs(images[0][at + 2] - images[1][at + 2]);
        if (delta < 42) continue;
        changed += 1;
        const inside = scene.diffs.some((diff) => Math.hypot(x - diff.x, y - diff.y) <= diff.r + 16);
        if (!inside) outside += 1;
      }
    }
    const spill = changed ? outside / changed : 1;
    check(changed > 220, `${scene.id}: pictures differ (${changed} sampled px)`);
    check(spill < 0.42, `${scene.id}: changes sit inside the circles (spill ${(spill * 100).toFixed(1)}%)`);
  });
  const run = createRun(0);
  check(guessAt(run, 300, 560, 0) === 'wrong' || run.wrong === 1, 'wrong click is counted');
  check(useHint(run) && run.hintRing !== null, 'hint ring appears');
  const full = createRun(5);
  full.scene.diffs.forEach((diff) => guessAt(full, diff.x, diff.y, 1));
  check(full.complete && remaining(full) === 0, 'finding every difference completes the scene');
  lines.push(failures ? `FAIL  ${failures} check(s) failed` : 'PASS  all checks green');
  state.selftestLines = lines;
  state.screen = 'selftest';
  window.__selftest = { pass: failures === 0, lines };
  renderer.draw(state);
}

// -------------------------------------------------------------------- loop
const auto = params.get('auto') === '1';
let last = performance.now();

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  if (state.screen === 'play') {
    tickRun(state.run, dt);
    if (pendingCompleteAt && now >= pendingCompleteAt) {
      state.screen = 'complete';
      pendingCompleteAt = 0;
    }
    if (auto && !state.run.complete) {
      autoTimer -= dt;
      const next = state.run.scene.diffs.findIndex((diff, i) => !state.run.found[i]);
      if (next >= 0) {
        const diff = state.run.scene.diffs[next];
        state.reticle.visible = true;
        state.reticle.panel = next % 2;
        state.reticle.x += (diff.x - state.reticle.x) * Math.min(1, dt * 3.2);
        state.reticle.y += (diff.y - state.reticle.y) * Math.min(1, dt * 3.2);
        if (autoTimer <= 0
          && Math.hypot(state.reticle.x - diff.x, state.reticle.y - diff.y) < 9) {
          applyGuess(diff.x, diff.y, state.reticle.panel);
          autoTimer = 1.35;
        }
      }
    }
  }
  if (state.confetti.length) {
    state.confetti.forEach((piece) => {
      piece.x += piece.vx * dt;
      piece.y += piece.vy * dt;
      piece.rot += piece.vr * dt;
    });
    state.confetti = state.confetti.filter((piece) => piece.y < 850);
  }
  renderer.draw(state);
}

const shot = params.get('shot');
if (params.get('selftest') === '1') {
  runSelfTest();
} else if (shot) {
  stageShot(shot);
} else {
  const startAt = Number.parseInt(params.get('scene') || '0', 10);
  startScene(Number.isInteger(startAt) ? startAt : 0);
  requestAnimationFrame(frame);
}
