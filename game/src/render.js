// Painting the frame around the two pictures: header with the big counter,
// the twin panels with their rings, the footer tools, and the picker, pause
// and scene-complete overlays. The pictures themselves come from paint.js,
// rendered into offscreen canvases so the flip ghost and the magnifier lens
// can reuse them. Buttons are registered in state.buttons as they are drawn,
// in stage coordinates, for main.js to hit-test.

import { STAGE, PANELS, SCENE_SIZE, INK, FONT, DISPLAY_FONT, COMBO_SECONDS } from './config.js';
import { SCENES } from './scenes.js';
import { paintScene } from './paint.js';
import { remaining, foundCount, starsFor, formatTime, clueKind, clueSummary, CLUE_COLOURS } from './game.js';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function text(c, value, x, y, size, fill, align = 'left', weight = 700, font = FONT) {
  c.font = `${weight} ${size}px ${font}`;
  c.fillStyle = fill;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(value, x, y);
}
function chip(c, x, y, label, fill, ink = '#141a2e') {
  c.font = `800 13px ${FONT}`;
  const w = c.measureText(label).width + 22;
  rr(c, x, y, w, 26, 13);
  c.fillStyle = fill;
  c.fill();
  text(c, label, x + w / 2, y + 14, 13, ink, 'center', 800);
  return w;
}

export function createRenderer(canvas) {
  const c = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const panelCanvases = PANELS.map(() => {
    const off = document.createElement('canvas');
    off.width = PANELS[0].w;
    off.height = PANELS[0].h;
    return off;
  });

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / STAGE.width, canvas.height / STAGE.height);
    view.x = (canvas.width - STAGE.width * view.scale) / 2;
    view.y = (canvas.height - STAGE.height * view.scale) / 2;
  }
  resize();
  window.addEventListener('resize', resize);

  function toStage(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const px = (clientX - rect.left) * (canvas.width / rect.width);
    const py = (clientY - rect.top) * (canvas.height / rect.height);
    return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
  }

  function paintPanels(run, time) {
    PANELS.forEach((panel, variant) => {
      const off = panelCanvases[variant];
      const oc = off.getContext('2d');
      oc.setTransform(panel.w / SCENE_SIZE, 0, 0, panel.h / SCENE_SIZE, 0, 0);
      paintScene(oc, run.scene, variant, time);
    });
  }

  function drawBackdrop() {
    const g = c.createLinearGradient(0, 0, 0, STAGE.height);
    g.addColorStop(0, '#16203c');
    g.addColorStop(0.55, INK.backdrop);
    g.addColorStop(1, INK.backdropDeep);
    c.fillStyle = g;
    c.fillRect(0, 0, STAGE.width, STAGE.height);
    c.fillStyle = 'rgba(190,210,255,0.07)';
    for (let x = 24; x < STAGE.width; x += 48) {
      for (let y = 24; y < STAGE.height; y += 48) {
        c.beginPath();
        c.arc(x, y, 1.7, 0, Math.PI * 2);
        c.fill();
      }
    }
    const v = c.createRadialGradient(640, 400, 320, 640, 400, 880);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.42)');
    c.fillStyle = v;
    c.fillRect(0, 0, STAGE.width, STAGE.height);
  }

  function drawHeader(state) {
    const { run } = state;
    text(c, 'T W I N   W I N D O W S', 20, 26, 15, run.scene.accent, 'left', 800);
    text(c, run.scene.name, 18, 62, 36, INK.cream, 'left', 700, DISPLAY_FONT);
    text(c, `${run.scene.place}  ·  ${run.scene.difficulty}  ·  scene ${run.sceneIndex + 1} of ${SCENES.length}`,
      20, 94, 16, INK.muted, 'left', 600);
    // The counter the whole game hangs on: huge, central, impossible to miss.
    const left = remaining(run);
    const pillX = 502;
    const pillW = 276;
    c.save();
    c.shadowColor = 'rgba(255,107,87,0.45)';
    c.shadowBlur = 26;
    rr(c, pillX, 12, pillW, 94, 20);
    const pg = c.createLinearGradient(pillX, 12, pillX + pillW, 106);
    pg.addColorStop(0, '#ff7a5c');
    pg.addColorStop(1, INK.coralDeep);
    c.fillStyle = pg;
    c.fill();
    c.restore();
    rr(c, pillX, 12, pillW, 94, 20);
    c.strokeStyle = 'rgba(255,255,255,0.55)';
    c.lineWidth = 2;
    c.stroke();
    text(c, String(left), pillX + 62, 62, 76, '#ffffff', 'center', 900);
    text(c, left === 1 ? 'LEFT' : 'LEFT', pillX + 128, 42, 27, '#ffffff', 'left', 900);
    text(c, 'TO FIND', pillX + 128, 74, 27, '#ffe3d8', 'left', 900);
    // Score, clock and streak on the right.
    const stats = [
      ['SCORE', run.score.toLocaleString('en-US')],
      ['TIME', `${formatTime(run.elapsed)} / ${formatTime(run.scene.par)}`],
      ['STREAK', run.streak > 1 ? `x${run.streak}` : '-'],
    ];
    stats.forEach(([label, value], i) => {
      const x = 826 + i * 150;
      text(c, label, x, 30, 13.5, INK.faint, 'left', 800);
      text(c, value, x, 62, i === 1 ? 27 : 31, i === 2 && run.streak > 1 ? INK.gold : INK.cream,
        'left', 800);
    });
    text(c, run.seam > 0 ? 'drag the seam in A' : 'seam parked (S)',
      826, 94, 14, INK.mint, 'left', 700);
    // Par progress bar under the clock.
    const parRatio = Math.min(1, run.elapsed / run.scene.par);
    rr(c, 976, 86, 132, 8, 4);
    c.fillStyle = 'rgba(255,255,255,0.14)';
    c.fill();
    rr(c, 976, 86, 132 * parRatio, 8, 4);
    c.fillStyle = parRatio >= 1 ? INK.coral : INK.mint;
    c.fill();
    // Combo window draining under the streak: find again before it empties
    // or the multiplier starts over.
    if (run.streak > 1) {
      const leftRatio = Math.max(0, 1 - (run.elapsed - run.lastFindAt) / COMBO_SECONDS);
      rr(c, 1126, 86, 132, 8, 4);
      c.fillStyle = 'rgba(255,255,255,0.14)';
      c.fill();
      rr(c, 1126, 86, 132 * leftRatio, 8, 4);
      c.fillStyle = leftRatio < 0.3 ? INK.coral : INK.gold;
      c.fill();
    }
  }

  function drawRing(x, y, r, index, pulse) {
    const rr2 = r * (1 + pulse * 0.35);
    c.beginPath();
    c.arc(x, y, rr2 + 5, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(10,14,28,0.55)';
    c.lineWidth = 11;
    c.stroke();
    c.beginPath();
    c.arc(x, y, rr2, 0, Math.PI * 2);
    c.strokeStyle = INK.coral;
    c.lineWidth = 6.5;
    c.stroke();
    c.beginPath();
    c.arc(x, y, rr2 - 6, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,0.9)';
    c.lineWidth = 2.4;
    c.stroke();
    // Numbered badge so the count of finds reads at a glance.
    const bx = x + rr2 * 0.72;
    const by = y - rr2 * 0.72;
    c.beginPath();
    c.arc(bx, by, 14, 0, Math.PI * 2);
    c.fillStyle = INK.coral;
    c.fill();
    c.strokeStyle = '#ffffff';
    c.lineWidth = 2.6;
    c.stroke();
    text(c, String(index + 1), bx, by + 1, 15, '#ffffff', 'center', 900);
  }

  function drawPanels(state) {
    const { run, time } = state;
    paintPanels(run, time);
    PANELS.forEach((panel, variant) => {
      const shaking = run.shakePanel === variant && run.elapsed < run.shakeUntil;
      const shakeX = shaking ? Math.sin((run.shakeUntil - run.elapsed) * 70) * 7 : 0;
      c.save();
      c.shadowColor = 'rgba(0,0,0,0.55)';
      c.shadowBlur = 24;
      c.shadowOffsetY = 8;
      rr(c, panel.x - 5, panel.y - 5, panel.w + 10, panel.h + 10, 18);
      c.fillStyle = INK.panelEdge;
      c.fill();
      c.restore();
      c.save();
      rr(c, panel.x, panel.y, panel.w, panel.h, 13);
      c.clip();
      c.drawImage(panelCanvases[variant], panel.x + shakeX, panel.y);
      if (variant === 0 && run.flipping) {
        c.globalAlpha = 0.58;
        c.drawImage(panelCanvases[1], panel.x + shakeX, panel.y);
        c.globalAlpha = 1;
        c.fillStyle = 'rgba(20,26,46,0.18)';
        c.fillRect(panel.x, panel.y, panel.w, panel.h);
      }
      const sx = panel.w / SCENE_SIZE;
      const sy = panel.h / SCENE_SIZE;
      // The seam wipe: left of the seam inside picture A is picture B.
      // Dragging it across a corner makes changed details jump.
      if (variant === 0 && run.seam > 0 && !run.flipping) {
        const seamX = panel.x + run.seam * sx;
        c.save();
        c.beginPath();
        c.rect(panel.x, panel.y, run.seam * sx, panel.h);
        c.clip();
        c.drawImage(panelCanvases[1], panel.x + shakeX, panel.y);
        c.restore();
        c.beginPath();
        c.moveTo(seamX, panel.y);
        c.lineTo(seamX, panel.y + panel.h);
        c.strokeStyle = 'rgba(10,14,28,0.55)';
        c.lineWidth = 7;
        c.stroke();
        c.beginPath();
        c.moveTo(seamX, panel.y);
        c.lineTo(seamX, panel.y + panel.h);
        c.strokeStyle = INK.gold;
        c.lineWidth = 3.4;
        c.stroke();
        // Drag handle, mid-height, with arrows either way.
        const hy = panel.y + panel.h / 2;
        c.beginPath();
        c.arc(seamX, hy, 21, 0, Math.PI * 2);
        c.fillStyle = INK.gold;
        c.fill();
        c.strokeStyle = '#141a2e';
        c.lineWidth = 3;
        c.stroke();
        c.fillStyle = '#141a2e';
        c.beginPath();
        c.moveTo(seamX - 13, hy);
        c.lineTo(seamX - 4, hy - 7);
        c.lineTo(seamX - 4, hy + 7);
        c.closePath();
        c.moveTo(seamX + 13, hy);
        c.lineTo(seamX + 4, hy - 7);
        c.lineTo(seamX + 4, hy + 7);
        c.closePath();
        c.fill();
        chip(c, panel.x + 14, panel.y + panel.h - 42, 'B', 'rgba(16,24,43,0.82)', INK.gold);
        if (run.seam < 520) {
          chip(c, seamX + 14, panel.y + panel.h - 42, 'A', 'rgba(16,24,43,0.82)', INK.cream);
        }
      }
      // Hint ring, dashed gold, in both pictures.
      if (run.hintRing) {
        c.beginPath();
        c.arc(panel.x + run.hintRing.x * sx, panel.y + run.hintRing.y * sy,
          run.hintRing.r * sx, 0, Math.PI * 2);
        c.strokeStyle = INK.gold;
        c.lineWidth = 5;
        c.setLineDash([16, 12]);
        c.lineDashOffset = -time * 30;
        c.stroke();
        c.setLineDash([]);
      }
      // Found rings in both pictures.
      run.scene.diffs.forEach((diff, index) => {
        if (!run.found[index]) return;
        const age = run.elapsed - run.foundAt[index];
        const pulse = age < 0.45 ? Math.sin((age / 0.45) * Math.PI) : 0;
        drawRing(panel.x + diff.x * sx, panel.y + diff.y * sy,
          Math.max(25, diff.r * sx * 0.78), index, pulse);
      });
      // Wrong-click marks.
      run.wrongMarks.forEach((mark) => {
        if (mark.panel !== variant) return;
        const age = run.elapsed - mark.at;
        const alpha = Math.max(0, 1 - age / 1.1);
        const x = panel.x + mark.x * sx;
        const y = panel.y + mark.y * sy;
        c.strokeStyle = `rgba(255,80,70,${alpha})`;
        c.lineWidth = 6;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x - 15, y - 15);
        c.lineTo(x + 15, y + 15);
        c.moveTo(x + 15, y - 15);
        c.lineTo(x - 15, y + 15);
        c.stroke();
      });
      // Score popups float up from the click in both pictures, so the
      // reward lands where the eye already is.
      run.popups.forEach((popup) => {
        const age = run.elapsed - popup.at;
        if (age < 0 || age > 1.5) return;
        const rise = age * 46;
        const alpha = age < 0.15 ? age / 0.15 : Math.max(0, 1 - (age - 0.15) / 1.35);
        const x = panel.x + popup.x * sx;
        const y = panel.y + popup.y * sy - 34 - rise;
        const label = popup.points > 0 ? `+${popup.points.toLocaleString('en-US')}` : `${popup.points}`;
        c.save();
        c.globalAlpha = alpha;
        c.font = `900 27px ${FONT}`;
        const w = c.measureText(label).width + 26;
        rr(c, x - w / 2, y - 19, w, 38, 19);
        c.fillStyle = popup.points > 0 ? 'rgba(20,60,44,0.92)' : 'rgba(90,30,30,0.92)';
        c.fill();
        rr(c, x - w / 2, y - 19, w, 38, 19);
        c.strokeStyle = popup.points > 0 ? INK.mint : INK.coral;
        c.lineWidth = 2.2;
        c.stroke();
        text(c, label, x, y + 1, 27, popup.points > 0 ? '#b8ffd9' : '#ffd3cc', 'center', 900);
        c.restore();
      });
      c.restore();
      chip(c, panel.x + 14, panel.y + 14, variant === 0 ? 'PICTURE A' : 'PICTURE B',
        'rgba(16,24,43,0.82)', INK.cream);
      if (variant === 0 && run.flipping) {
        chip(c, panel.x + panel.w - 168, panel.y + 14, 'FLIP COMPARE ON', INK.gold);
      }
      if (variant === 1 && state.magnifier) {
        chip(c, panel.x + panel.w - 128, panel.y + 14, 'LENS ON (Z)', INK.mint);
      }
    });
    // Keyboard reticle.
    if (state.reticle.visible && state.screen === 'play') {
      const panel = PANELS[state.reticle.panel];
      const x = panel.x + state.reticle.x * (panel.w / SCENE_SIZE);
      const y = panel.y + state.reticle.y * (panel.h / SCENE_SIZE);
      c.strokeStyle = '#ffffff';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(x, y, 22, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = INK.coral;
      c.lineWidth = 2.4;
      c.beginPath();
      c.arc(x, y, 27, 0, Math.PI * 2);
      c.stroke();
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
        c.beginPath();
        c.moveTo(x + dx * 30, y + dy * 30);
        c.lineTo(x + dx * 42, y + dy * 42);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 3.4;
        c.stroke();
      }
      circDot(x, y);
    }
    function circDot(x, y) {
      c.beginPath();
      c.arc(x, y, 3.4, 0, Math.PI * 2);
      c.fillStyle = INK.coral;
      c.fill();
    }
    // Twin cursor: wherever the mouse (or reticle) sits in one picture, a
    // ghost ring marks the same spot in the other, so the eye compares the
    // two details without travelling back and forth.
    if (state.screen === 'play' && !run.complete) {
      let focus = null;
      if (state.mouse.panel >= 0) {
        const p = PANELS[state.mouse.panel];
        focus = {
          panel: state.mouse.panel,
          x: (state.mouse.x - p.x) / p.w * SCENE_SIZE,
          y: (state.mouse.y - p.y) / p.h * SCENE_SIZE,
        };
      } else if (state.reticle.visible) {
        focus = { panel: state.reticle.panel, x: state.reticle.x, y: state.reticle.y };
      }
      if (focus && focus.x >= 0 && focus.x <= SCENE_SIZE && focus.y >= 0 && focus.y <= SCENE_SIZE) {
        PANELS.forEach((panel, variant) => {
          const x = panel.x + focus.x * (panel.w / SCENE_SIZE);
          const y = panel.y + focus.y * (panel.h / SCENE_SIZE);
          const ghost = variant !== focus.panel;
          c.save();
          c.beginPath();
          c.arc(x, y, 26, 0, Math.PI * 2);
          c.strokeStyle = ghost ? 'rgba(255,200,87,0.95)' : 'rgba(255,255,255,0.85)';
          c.lineWidth = ghost ? 3.4 : 2.4;
          if (ghost) c.setLineDash([7, 6]);
          c.stroke();
          c.setLineDash([]);
          c.beginPath();
          c.arc(x, y, 3.2, 0, Math.PI * 2);
          c.fillStyle = ghost ? INK.gold : '#ffffff';
          c.fill();
          if (ghost) {
            c.font = `800 11px ${FONT}`;
            const label = 'SAME SPOT';
            const w = c.measureText(label).width + 16;
            const ly = y - 44 < panel.y + 24 ? y + 34 : y - 52;
            rr(c, x - w / 2, ly, w, 20, 10);
            c.fillStyle = 'rgba(16,24,43,0.88)';
            c.fill();
            rr(c, x - w / 2, ly, w, 20, 10);
            c.strokeStyle = INK.gold;
            c.lineWidth = 1.6;
            c.stroke();
            text(c, label, x, ly + 11, 11, INK.gold, 'center', 800);
          }
          c.restore();
        });
      }
    }
    // Magnifier lens over whichever picture the mouse is in.
    if (state.magnifier && state.mouse.panel >= 0 && state.screen === 'play') {
      const panel = PANELS[state.mouse.panel];
      const lensR = 58;
      const zoom = 1.85;
      const mx = Math.min(panel.x + panel.w - 8, Math.max(panel.x + 8, state.mouse.x));
      const my = Math.min(panel.y + panel.h - 8, Math.max(panel.y + 8, state.mouse.y));
      c.save();
      c.beginPath();
      c.arc(mx, my, lensR, 0, Math.PI * 2);
      c.clip();
      c.fillStyle = '#0a0f1e';
      c.fillRect(mx - lensR, my - lensR, lensR * 2, lensR * 2);
      c.drawImage(panelCanvases[state.mouse.panel],
        mx - (mx - panel.x) * zoom, my - (my - panel.y) * zoom,
        panel.w * zoom, panel.h * zoom);
      // Rings inside the lens, at lens scale.
      const sx = (panel.w / SCENE_SIZE) * zoom;
      run.scene.diffs.forEach((diff, index) => {
        if (!run.found[index]) return;
        const x = mx + (panel.x + diff.x * (panel.w / SCENE_SIZE) - mx) * zoom;
        const y = my + (panel.y + diff.y * (panel.h / SCENE_SIZE) - my) * zoom;
        if (Math.hypot(x - mx, y - my) > lensR + 60) return;
        drawRing(x, y, Math.max(26, diff.r * sx * 0.82), index, 0);
      });
      c.restore();
      c.beginPath();
      c.arc(mx, my, lensR, 0, Math.PI * 2);
      c.strokeStyle = INK.cream;
      c.lineWidth = 6;
      c.stroke();
      c.beginPath();
      c.arc(mx, my, lensR + 5, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(10,14,28,0.6)';
      c.lineWidth = 3;
      c.stroke();
      lineHandle(mx, my, lensR);
    }
    function lineHandle(mx, my, lensR) {
      c.beginPath();
      c.moveTo(mx + lensR * 0.72, my + lensR * 0.72);
      c.lineTo(mx + lensR * 0.72 + 30, my + lensR * 0.72 + 30);
      c.strokeStyle = '#8a5f42';
      c.lineWidth = 11;
      c.lineCap = 'round';
      c.stroke();
    }
  }

  function button(state, id, x, y, w, h, label, fill, ink = '#ffffff') {
    rr(c, x, y, w, h, 12);
    c.fillStyle = fill;
    c.fill();
    rr(c, x, y, w, h, 12);
    c.strokeStyle = 'rgba(255,255,255,0.35)';
    c.lineWidth = 1.6;
    c.stroke();
    text(c, label, x + w / 2, y + h / 2 + 1, 16.5, ink, 'center', 800);
    state.buttons.push({ id, x, y, w, h });
  }

  function drawFooter(state) {
    const { run } = state;
    const y = 732;
    // Progress pips, tinted by clue kind while still hiding: blue changed
    // colour, pink vanished, gold moved, mint changed some other way.
    run.scene.diffs.forEach((diff, index) => {
      const x = 34 + index * 34;
      c.beginPath();
      c.arc(x, y + 16, 12, 0, Math.PI * 2);
      c.fillStyle = run.found[index] ? INK.coral : CLUE_COLOURS[clueKind(diff)];
      c.globalAlpha = run.found[index] ? 1 : 0.55;
      c.fill();
      c.globalAlpha = 1;
      c.strokeStyle = run.found[index] ? '#ffffff' : 'rgba(255,255,255,0.45)';
      c.lineWidth = 2;
      c.stroke();
      if (run.found[index]) text(c, String(index + 1), x, y + 17, 12.5, '#ffffff', 'center', 900);
    });
    text(c, `${foundCount(run)} of ${run.scene.diffs.length} found`, 20, y + 46, 15.5, INK.muted, 'left', 600);
    // Message toast, or the controls line when quiet.
    const messageLive = run.elapsed < run.message.until && run.message.text;
    if (messageLive) {
      const colours = { good: '#1d5c46', warm: '#7a4a1d', bad: '#6e2a2a', info: '#26335a' };
      c.font = `700 17.5px ${FONT}`;
      const toastSize = c.measureText(run.message.text).width > 500 ? 15 : 17.5;
      c.font = `700 ${toastSize}px ${FONT}`;
      const w = Math.min(548, c.measureText(run.message.text).width + 44);
      rr(c, 640 - w / 2, y + 2, w, 40, 20);
      c.fillStyle = colours[run.message.kind] || colours.info;
      c.fill();
      rr(c, 640 - w / 2, y + 2, w, 40, 20);
      c.strokeStyle = 'rgba(255,255,255,0.35)';
      c.lineWidth = 1.6;
      c.stroke();
      text(c, run.message.text, 640, y + 23, toastSize, '#ffffff', 'center', 700);
    } else {
      // The clue rail: what kinds are still hiding, counted live.
      text(c, clueSummary(run), 640, y + 15, 19, INK.cream, 'center', 800);
      text(c, 'blue colour  ·  pink vanished  ·  gold moved  ·  mint changed',
        640, y + 40, 13.5, INK.faint, 'center', 600);
    }
    // Tool buttons and the flip meter.
    const bx = 892;
    button(state, 'hint', bx, y, 104, 40, `Hint  ${'●'.repeat(run.hintsLeft)}${'○'.repeat(3 - run.hintsLeft)}`,
      run.hintsLeft ? '#26335a' : '#1a2440', run.hintsLeft ? INK.cream : INK.faint);
    button(state, 'flip', bx + 114, y, 104, 40, run.flipping ? 'Flip ON' : 'Flip (B)',
      run.flipping ? INK.coralDeep : '#26335a');
    button(state, 'lens', bx + 228, y, 104, 40, state.magnifier ? 'Lens ON' : 'Lens (Z)',
      state.magnifier ? '#1d7a5c' : '#26335a');
    text(c, 'flip meter', bx, y + 54, 13, INK.faint, 'left', 700);
    rr(c, bx + 72, y + 48, 260, 11, 5.5);
    c.fillStyle = 'rgba(255,255,255,0.13)';
    c.fill();
    rr(c, bx + 72, y + 48, 260 * Math.max(0, run.flipMeter), 11, 5.5);
    c.fillStyle = run.flipMeter < 0.22 ? INK.coral : INK.gold;
    c.fill();
  }

  function drawPicker(state) {
    c.fillStyle = 'rgba(8,12,24,0.95)';
    c.fillRect(0, 0, STAGE.width, STAGE.height);
    text(c, 'T W I N   W I N D O W S', 640, 52, 17, INK.gold, 'center', 800);
    text(c, 'Pick a pair of pictures', 640, 96, 42, INK.cream, 'center', 700, DISPLAY_FONT);
    text(c, 'Two near-identical pictures. Click every detail that changed. Wrong clicks cost 200, hints cost 300.',
      640, 132, 17.5, INK.muted, 'center', 600);
    SCENES.forEach((scene, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);
      const x = 58 + col * 402;
      const y = 162 + row * 272;
      const w = 372;
      const h = 248;
      const isCurrent = index === state.run.sceneIndex;
      rr(c, x, y, w, h, 16);
      c.fillStyle = INK.card;
      c.fill();
      rr(c, x, y, w, h, 16);
      c.strokeStyle = isCurrent ? scene.accent : INK.cardEdge;
      c.lineWidth = isCurrent ? 3.4 : 1.8;
      c.stroke();
      c.save();
      rr(c, x + 12, y + 12, w - 24, 150, 10);
      c.clip();
      c.translate(x + 12, y + 12 - 62);
      c.scale((w - 24) / SCENE_SIZE, (w - 24) / SCENE_SIZE);
      paintScene(c, scene, 0, state.time);
      c.restore();
      text(c, `${index + 1}. ${scene.name}`, x + 16, y + 186, 21, INK.cream, 'left', 700, DISPLAY_FONT);
      const best = state.bests[scene.id];
      const stars = best ? '★'.repeat(best.stars) + '☆'.repeat(3 - best.stars) : '☆☆☆';
      text(c, `${scene.difficulty} · ${scene.diffs.length} diffs · par ${formatTime(scene.par)}`,
        x + 16, y + 214, 15.5, INK.muted, 'left', 600);
      text(c, stars, x + w - 16, y + 186, 19, INK.gold, 'right', 700);
      text(c, best ? `best ${best.score.toLocaleString('en-US')}` : 'not played yet',
        x + w - 16, y + 214, 15, INK.faint, 'right', 600);
      state.buttons.push({ id: `scene-${index}`, x, y, w, h });
    });
    text(c, 'Drag the seam in picture A  ·  H hint  ·  B flip-compare  ·  Z lens  ·  S seam  ·  P pause  ·  R restart',
      640, 752, 16.5, INK.muted, 'center', 600);
    text(c, 'Esc or click a card to play', 640, 780, 15, INK.faint, 'center', 600);
  }

  function drawOverlayCard(state, title, lines, extraH = 0, cardW = 560) {
    c.fillStyle = 'rgba(8,12,24,0.66)';
    c.fillRect(0, 0, STAGE.width, STAGE.height);
    const w = cardW;
    const h = 150 + lines.length * 36 + 84 + extraH;
    const x = 640 - w / 2;
    const y = 400 - h / 2;
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.6)';
    c.shadowBlur = 34;
    rr(c, x, y, w, h, 22);
    c.fillStyle = INK.card;
    c.fill();
    c.restore();
    rr(c, x, y, w, h, 22);
    c.strokeStyle = INK.cardEdge;
    c.lineWidth = 2;
    c.stroke();
    text(c, title, 640, y + 58, 40, INK.cream, 'center', 700, DISPLAY_FONT);
    lines.forEach((line, i) => {
      text(c, line, 640, y + 116 + i * 36, 19, INK.muted, 'center', 600);
    });
    return { x, y, w, h };
  }

  function drawComplete(state) {
    const { run } = state;
    const stars = starsFor(run);
    // Confetti behind the card.
    state.confetti.forEach((piece) => {
      c.save();
      c.translate(piece.x, piece.y);
      c.rotate(piece.rot);
      c.fillStyle = piece.colour;
      c.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
      c.restore();
    });
    const card = drawOverlayCard(state, 'Scene complete', [
      `${run.scene.name} — all ${run.scene.diffs.length} differences found`,
      `Time ${formatTime(run.elapsed)} (par ${formatTime(run.scene.par)})   ·   wrong clicks ${run.wrong}   ·   seam finds ${run.seamFinds}`,
      `Par bonus ${run.parBonus ? `+${run.parBonus.toLocaleString('en-US')}` : '0'}   ·   seam bonus +${run.seamBonus.toLocaleString('en-US')}   ·   Score ${run.score.toLocaleString('en-US')}`,
      '— case file —',
    ], Math.ceil(run.scene.diffs.length / 2) * 30 + 12, 720);
    // The case file: every find named, two columns.
    run.scene.diffs.forEach((diff, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      text(c, `✓ ${diff.label}`, card.x + 36 + col * 348,
        card.y + 116 + 4 * 36 + row * 30, 14.5, INK.mint, 'left', 600);
    });
    text(c, '★'.repeat(stars) + '☆'.repeat(3 - stars), 640, card.y + 96, 34, INK.gold, 'center', 700);
    const by = card.y + card.h - 68;
    const isLast = run.sceneIndex >= SCENES.length - 1;
    button(state, 'next', 640 - 252, by, 164, 48, isLast ? 'Scenes' : 'Next scene', INK.coralDeep);
    button(state, 'replay', 640 - 78, by, 156, 48, 'Play again', '#26335a');
    button(state, 'menu', 640 + 88, by, 164, 48, 'All scenes', '#26335a');
  }

  function draw(state) {
    state.buttons = [];
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = INK.backdropDeep;
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawBackdrop();
    drawHeader(state);
    drawPanels(state);
    drawFooter(state);
    if (state.screen === 'picker') drawPicker(state);
    else if (state.screen === 'paused') {
      const card = drawOverlayCard(state, 'Paused', [
        `${remaining(state.run)} differences still hiding in ${state.run.scene.name}.`,
        'The clock is stopped. The pictures are not going anywhere.',
      ]);
      button(state, 'resume', 640 - 170, card.y + card.h - 68, 160, 48, 'Resume', INK.coralDeep);
      button(state, 'menu', 640 + 10, card.y + card.h - 68, 160, 48, 'All scenes', '#26335a');
    } else if (state.screen === 'complete') drawComplete(state);
    else if (state.screen === 'selftest') {
      c.fillStyle = 'rgba(8,12,24,0.92)';
      c.fillRect(0, 0, STAGE.width, STAGE.height);
      text(c, 'Twin Windows self-test', 70, 70, 34, INK.cream, 'left', 700, DISPLAY_FONT);
      (state.selftestLines || []).forEach((line, i) => {
        text(c, line, 70, 126 + i * 30, 19,
          line.startsWith('FAIL') ? INK.coral : INK.mint, 'left', 600);
      });
    }
  }

  return { draw, toStage };
}
