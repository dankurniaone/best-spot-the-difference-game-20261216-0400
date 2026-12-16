// Every picture in Twin Windows is painted here with plain canvas shapes:
// gradients, shadows and a few hundred small props per scene. No images, no
// fonts beyond the system stack. Each scene painter takes alt(id), which is
// true only for the right-hand picture, and flips exactly the details listed
// in scenes.js. Decorative scatter uses hash(i) instead of Math.random, so
// the left and right pictures agree everywhere a difference is not hiding.

import { FONT, DISPLAY_FONT } from './config.js';

/** Deterministic scatter: the same index always gives the same 0..1 value. */
export function hash(i) {
  let n = Math.imul(i | 0, 2654435761);
  n ^= n >>> 15;
  n = Math.imul(n, 2246822519);
  n ^= n >>> 13;
  return (n >>> 0) / 4294967296;
}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function circ(c, x, y, r, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}
function line(c, x1, y1, x2, y2, stroke, width) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.stroke();
}
function poly(c, points, fill) {
  c.beginPath();
  c.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) c.lineTo(points[i][0], points[i][1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
function box(c, x, y, w, h, fill) {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
}
function gradV(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}
function txt(c, value, x, y, size, fill, align = 'center', font = FONT, weight = 700) {
  c.font = `${weight} ${size}px ${font}`;
  c.fillStyle = fill;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(value, x, y);
}
function shadow(c, x, y, rx, ry = rx * 0.28) {
  ell(c, x, y, rx, ry, 'rgba(10,12,28,0.28)');
}
function glow(c, x, y, r, colour) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
function speckle(c, x, y, w, h, count, colour, seed, size = 2.2) {
  c.fillStyle = colour;
  for (let i = 0; i < count; i += 1) {
    const px = x + hash(seed + i * 3) * w;
    const py = y + hash(seed + i * 3 + 1) * h;
    const s = size * (0.5 + hash(seed + i * 3 + 2));
    c.fillRect(px, py, s, s * 0.7);
  }
}
function starField(c, count, seed, t, maxY = 340) {
  for (let i = 0; i < count; i += 1) {
    const x = hash(seed + i * 5) * 600;
    const y = hash(seed + i * 5 + 1) * maxY;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.4 + i * 1.7));
    const r = 0.9 + hash(seed + i * 5 + 2) * 1.9;
    c.globalAlpha = tw;
    circ(c, x, y, r, i % 7 === 0 ? '#ffe9b0' : '#eaf2ff');
    if (i % 23 === 0) {
      line(c, x - r * 3.4, y, x + r * 3.4, y, 'rgba(234,242,255,0.55)', 1.1);
      line(c, x, y - r * 3.4, x, y + r * 3.4, 'rgba(234,242,255,0.55)', 1.1);
    }
  }
  c.globalAlpha = 1;
}
function litWindow(c, x, y, w, h, lit, frame = '#2c2438') {
  rr(c, x - 3, y - 3, w + 6, h + 6, 4);
  c.fillStyle = frame;
  c.fill();
  if (lit) gradV(c, x, y, w, h, [[0, '#ffe3a1'], [1, '#f5a94b']]);
  else gradV(c, x, y, w, h, [[0, '#33415e'], [1, '#1d2740']]);
  line(c, x + w / 2, y, x + w / 2, y + h, frame, 3);
  line(c, x, y + h / 2, x + w, y + h / 2, frame, 3);
  if (lit) {
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.beginPath();
    c.moveTo(x + 3, y + h - 3);
    c.lineTo(x + w * 0.45, y + 3);
    c.lineTo(x + w * 0.68, y + 3);
    c.lineTo(x + w * 0.26, y + h - 3);
    c.closePath();
    c.fill();
  }
}
function bookRow(c, x, y, count, seed, h = 34) {
  const colours = ['#c94f42', '#2e7f86', '#e0a458', '#5b7fb8', '#7ba05b', '#9b5de5', '#e56b9f', '#f2e3c6'];
  let bx = x;
  for (let i = 0; i < count; i += 1) {
    const bw = 9 + hash(seed + i * 7) * 8;
    const bh = h * (0.78 + hash(seed + i * 7 + 1) * 0.3);
    rr(c, bx, y - bh, bw, bh, 2);
    c.fillStyle = colours[(i + seed) % colours.length];
    c.fill();
    box(c, bx + 2, y - bh + 5, bw - 4, 3, 'rgba(255,255,255,0.55)');
    box(c, bx + 2, y - 8, bw - 4, 2, 'rgba(0,0,0,0.25)');
    bx += bw + 2.5;
  }
  return bx;
}
function plantPot(c, x, y, scale, leaf = '#3f9e63', pot = '#c96f4a') {
  shadow(c, x, y + 4 * scale, 20 * scale);
  poly(c, [[x - 15 * scale, y - 22 * scale], [x + 15 * scale, y - 22 * scale],
    [x + 11 * scale, y], [x - 11 * scale, y]], pot);
  box(c, x - 17 * scale, y - 28 * scale, 34 * scale, 8 * scale, pot);
  for (let i = 0; i < 9; i += 1) {
    const a = -Math.PI / 2 + (i - 4) * 0.34;
    const len = (30 + hash(i * 11 + x) * 16) * scale;
    ell(c, x + Math.cos(a) * len * 0.62, y - 26 * scale + Math.sin(a) * len * 0.62,
      11 * scale, 5 * scale, i % 2 ? leaf : '#57b877', a);
  }
}
function sittingCat(c, x, y, scale, fur = '#3a3f52', awake = true) {
  shadow(c, x, y + 3 * scale, 26 * scale);
  // Tail curling round the front.
  c.beginPath();
  c.arc(x + 16 * scale, y - 6 * scale, 15 * scale, -0.4, Math.PI * 1.05);
  c.strokeStyle = fur;
  c.lineWidth = 7 * scale;
  c.lineCap = 'round';
  c.stroke();
  ell(c, x, y - 20 * scale, 19 * scale, 23 * scale, fur);          // body
  ell(c, x, y - 12 * scale, 11 * scale, 15 * scale, 'rgba(255,255,255,0.16)');
  circ(c, x, y - 50 * scale, 15 * scale, fur);                       // head
  poly(c, [[x - 14 * scale, y - 58 * scale], [x - 10 * scale, y - 74 * scale], [x - 2 * scale, y - 61 * scale]], fur);
  poly(c, [[x + 14 * scale, y - 58 * scale], [x + 10 * scale, y - 74 * scale], [x + 2 * scale, y - 61 * scale]], fur);
  poly(c, [[x - 10 * scale, y - 60 * scale], [x - 9 * scale, y - 68 * scale], [x - 4 * scale, y - 61 * scale]], '#e56b9f');
  poly(c, [[x + 10 * scale, y - 60 * scale], [x + 9 * scale, y - 68 * scale], [x + 4 * scale, y - 61 * scale]], '#e56b9f');
  if (awake) {
    circ(c, x - 5.5 * scale, y - 51 * scale, 2.4 * scale, '#ffd166');
    circ(c, x + 5.5 * scale, y - 51 * scale, 2.4 * scale, '#ffd166');
    circ(c, x - 5.5 * scale, y - 51 * scale, 1 * scale, '#14161f');
    circ(c, x + 5.5 * scale, y - 51 * scale, 1 * scale, '#14161f');
  } else {
    line(c, x - 8 * scale, y - 50 * scale, x - 3 * scale, y - 50 * scale, '#14161f', 1.8 * scale);
    line(c, x + 3 * scale, y - 50 * scale, x + 8 * scale, y - 50 * scale, '#14161f', 1.8 * scale);
  }
  poly(c, [[x - 2 * scale, y - 45 * scale], [x + 2 * scale, y - 45 * scale], [x, y - 42 * scale]], '#e56b9f');
  for (const s of [-1, 1]) {
    line(c, x + s * 6 * scale, y - 44 * scale, x + s * 16 * scale, y - 46 * scale, 'rgba(255,255,255,0.7)', 1.1 * scale);
    line(c, x + s * 6 * scale, y - 42 * scale, x + s * 16 * scale, y - 40 * scale, 'rgba(255,255,255,0.7)', 1.1 * scale);
  }
  ell(c, x - 9 * scale, y - 2 * scale, 8 * scale, 4.5 * scale, fur);
  ell(c, x + 9 * scale, y - 2 * scale, 8 * scale, 4.5 * scale, fur);
}
function lampPost(c, x, groundY, headY, colour, glowColour) {
  shadow(c, x, groundY + 4, 22);
  glow(c, x, headY, 74, glowColour);
  line(c, x, groundY, x, headY + 16, '#232a3d', 7);
  ell(c, x, groundY, 16, 6, '#232a3d');
  circ(c, x, groundY - 120, 6, '#232a3d');
  poly(c, [[x - 17, headY - 14], [x + 17, headY - 14], [x + 11, headY + 20], [x - 11, headY + 20]], '#232a3d');
  poly(c, [[x - 12, headY - 9], [x + 12, headY - 9], [x + 8, headY + 15], [x - 8, headY + 15]], colour);
  poly(c, [[x - 20, headY - 14], [x + 20, headY - 14], [x, headY - 30]], '#232a3d');
  circ(c, x, headY - 33, 4, '#232a3d');
}
function pineTree(c, x, groundY, h, colour = '#1f5c46', snow = false) {
  shadow(c, x, groundY + 3, h * 0.24);
  box(c, x - h * 0.035, groundY - h * 0.16, h * 0.07, h * 0.16, '#5a4030');
  const tiers = 4;
  for (let i = 0; i < tiers; i += 1) {
    const w = h * (0.46 - i * 0.085);
    const yBase = groundY - h * 0.1 - i * h * 0.2;
    const yTop = yBase - h * 0.34;
    poly(c, [[x - w / 2, yBase], [x + w / 2, yBase], [x, yTop]], i % 2 ? colour : '#27694f');
    if (snow) {
      poly(c, [[x - w * 0.3, yBase - h * 0.13], [x + w * 0.3, yBase - h * 0.13], [x, yTop + h * 0.04]], 'rgba(240,248,255,0.85)');
    }
  }
}
function bunting(c, x1, y1, x2, y2, sag, colours, count = 9, skipColourAt = -1, altColour = '#ffffff') {
  c.beginPath();
  c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  c.strokeStyle = 'rgba(20,24,40,0.75)';
  c.lineWidth = 2.4;
  c.stroke();
  for (let i = 0; i < count; i += 1) {
    const u = (i + 0.5) / count;
    const px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2;
    const py = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * (Math.max(y1, y2) + sag) + u * u * y2;
    const w = Math.abs(x2 - x1) / count * 0.42;
    poly(c, [[px - w, py], [px + w, py], [px, py + w * 1.9]],
      i === skipColourAt ? altColour : colours[i % colours.length]);
  }
}
function stringLights(c, x1, y1, x2, y2, sag, count, offAt = -1) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  c.strokeStyle = 'rgba(15,18,32,0.8)';
  c.lineWidth = 2.2;
  c.stroke();
  const colours = ['#ffd166', '#ff8fa3', '#7be0c3', '#8fd0ff', '#ffb35c'];
  for (let i = 0; i < count; i += 1) {
    const u = (i + 0.5) / count;
    const px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2;
    const py = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * (Math.max(y1, y2) + sag) + u * u * y2;
    line(c, px, py, px, py + 7, 'rgba(15,18,32,0.8)', 2);
    if (i === offAt) {
      circ(c, px, py + 13, 6, '#4a5468');
    } else {
      glow(c, px, py + 13, 20, 'rgba(255,205,110,0.35)');
      circ(c, px, py + 13, 6, colours[i % colours.length]);
      circ(c, px - 2, py + 11, 2, 'rgba(255,255,255,0.85)');
    }
  }
}

// ---------------------------------------------------------------- bookshop
function paintBookshop(c, alt, t) {
  gradV(c, 0, 0, 600, 600, [[0, '#2b2a52'], [0.45, '#57406b'], [0.75, '#8a5570'], [1, '#3c3350']]);
  starField(c, 46, 101, t, 150);
  circ(c, 66, 62, 26, '#f7e8c3');
  circ(c, 56, 54, 22, '#3a3260');
  // Far rooftops and chimneys.
  poly(c, [[0, 190], [70, 130], [150, 190]], '#241f42');
  poly(c, [[430, 180], [520, 112], [600, 180]], '#241f42');
  box(c, 96, 104, 16, 44, '#241f42');
  box(c, 500, 88, 16, 40, '#241f42');
  for (let i = 0; i < 5; i += 1) {
    ell(c, 104 + Math.sin(t * 0.7 + i) * 4 + i * 3, 96 - i * 13, 9 + i * 3, 6 + i * 2, 'rgba(230,225,245,0.20)');
  }
  // Left building with the poster.
  gradV(c, 0, 150, 152, 360, [[0, '#4d4468'], [1, '#37304f']]);
  speckle(c, 4, 160, 144, 340, 130, 'rgba(255,255,255,0.05)', 201);
  litWindow(c, 22, 168, 34, 46, true);
  litWindow(c, 92, 168, 34, 46, false);
  // Poster (difference: the star).
  shadow(c, 84, 286, 40, 8);
  rr(c, 46, 192, 76, 94, 4); c.fillStyle = '#f2e3c6'; c.fill();
  rr(c, 52, 198, 64, 58, 3); c.fillStyle = '#31517d'; c.fill();
  circ(c, 84, 222, 15, '#f5a94b');
  if (!alt('poster')) {
    c.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 ? 6 : 14;
      const px = 84 + Math.cos(a) * r;
      const py = 222 + Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fillStyle = '#fff3cf'; c.fill();
  }
  txt(c, 'POETRY', 84, 266, 15, '#7a4a52');
  txt(c, 'NIGHT · FRI', 84, 280, 10.5, '#7a4a52');
  litWindow(c, 22, 316, 34, 46, false);
  litWindow(c, 92, 316, 34, 46, true);
  // Right building with the clock.
  gradV(c, 478, 150, 122, 360, [[0, '#54436a'], [1, '#3a3152']]);
  speckle(c, 482, 160, 114, 340, 110, 'rgba(255,255,255,0.05)', 301);
  poly(c, [[470, 152], [539, 96], [608, 152]], '#2c2547');
  circ(c, 508, 128, 37, '#f7efdd');
  circ(c, 508, 128, 37, 'rgba(0,0,0,0)');
  c.beginPath(); c.arc(508, 128, 37, 0, Math.PI * 2);
  c.strokeStyle = '#2c2438'; c.lineWidth = 7; c.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = i * Math.PI / 6;
    line(c, 508 + Math.cos(a) * 27, 128 + Math.sin(a) * 27,
      508 + Math.cos(a) * 32, 128 + Math.sin(a) * 32, '#2c2438', i % 3 ? 2 : 3.5);
  }
  const hourA = alt('clock') ? -0.5 : -2.2;
  const minA = alt('clock') ? 2.4 : 0.7;
  line(c, 508, 128, 508 + Math.cos(hourA) * 18, 128 + Math.sin(hourA) * 18, '#2c2438', 5);
  line(c, 508, 128, 508 + Math.cos(minA) * 26, 128 + Math.sin(minA) * 26, '#c94f42', 3.5);
  circ(c, 508, 128, 4, '#2c2438');
  litWindow(c, 496, 196, 32, 44, true);
  litWindow(c, 548, 196, 32, 44, true);
  litWindow(c, 548, 392, 32, 44, false);
  // The bookshop itself.
  gradV(c, 150, 104, 330, 406, [[0, '#8a5560'], [1, '#6b4050']]);
  speckle(c, 154, 110, 322, 394, 260, 'rgba(0,0,0,0.10)', 401, 3);
  speckle(c, 154, 110, 322, 394, 160, 'rgba(255,220,190,0.07)', 501, 2.4);
  poly(c, [[138, 108], [315, 44], [492, 108]], '#3a2c4c');
  poly(c, [[138, 108], [315, 44], [492, 108], [492, 118], [138, 118]], '#2c2139');
  for (let i = 0; i < 9; i += 1) {
    line(c, 170 + i * 36, 100 - Math.abs(i - 4) * -2, 185 + i * 36, 108, 'rgba(255,255,255,0.10)', 3);
  }
  circ(c, 315, 82, 17, '#f5a94b');
  litWindow(c, 196, 70, 30, 30, true);
  litWindow(c, 404, 70, 30, 30, false);
  // Sign board with the shop number (difference).
  shadow(c, 315, 172, 150, 9);
  rr(c, 164, 122, 302, 52, 8); c.fillStyle = '#2e4a4f'; c.fill();
  rr(c, 164, 122, 302, 52, 8); c.strokeStyle = '#f2c94c'; c.lineWidth = 3; c.stroke();
  circ(c, 196, 148, 21, '#f2c94c');
  txt(c, alt('shop-number') ? '29' : '24', 196, 149, 21, '#2e4a4f');
  txt(c, 'MAPLE & INK', 342, 141, 30, '#f7efdd', 'center', DISPLAY_FONT);
  txt(c, 'BOOKS · MAPS · TEA', 342, 163, 12.5, '#f2c94c');
  // Door.
  rr(c, 166, 252, 62, 258, 6); c.fillStyle = '#256b6b'; c.fill();
  rr(c, 174, 264, 46, 96, 4); gradV(c, 174, 264, 46, 96, [[0, '#ffe3a1'], [1, '#f5a94b']]);
  line(c, 197, 264, 197, 360, '#256b6b', 4);
  circ(c, 218, 392, 5, '#f2c94c');
  rr(c, 176, 380, 42, 56, 4); c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 3; c.stroke();
  rr(c, 176, 446, 42, 50, 4); c.stroke();
  // Wreath on the door glass.
  c.beginPath(); c.arc(197, 306, 17, 0, Math.PI * 2);
  c.strokeStyle = '#3f9e63'; c.lineWidth = 8; c.stroke();
  for (let i = 0; i < 7; i += 1) {
    const a = i * 0.9;
    circ(c, 197 + Math.cos(a) * 17, 306 + Math.sin(a) * 17, 3.4, i % 2 ? '#e56b9f' : '#ffd166');
  }
  txt(c, 'OPEN', 197, 474, 13, '#ffe3a1');
  // Shop window: warm interior, shelves of books, a reader's lamp.
  rr(c, 238, 238, 232, 196, 6); c.fillStyle = '#2c2438'; c.fill();
  gradV(c, 246, 246, 216, 180, [[0, '#ffdf9e'], [1, '#e8903f']]);
  box(c, 246, 318, 216, 8, '#7a4a2c');
  box(c, 246, 382, 216, 8, '#7a4a2c');
  bookRow(c, 254, 318, 13, 3, 44);
  bookRow(c, 254, 382, 12, 17, 42);
  bookRow(c, 392, 426, 6, 29, 36);
  // Globe and stacked books in the window.
  circ(c, 300, 402, 20, '#7fb8d8');
  ell(c, 292, 396, 9, 6, '#7ba05b', -0.5);
  ell(c, 308, 410, 8, 5, '#7ba05b', 0.4);
  line(c, 300, 422, 300, 430, '#5a4030', 5);
  for (let i = 0; i < 3; i += 1) {
    rr(c, 338, 414 - i * 11, 44 - i * 5, 10, 2);
    c.fillStyle = ['#c94f42', '#2e7f86', '#e0a458'][i]; c.fill();
  }
  glow(c, 430, 282, 52, 'rgba(255,240,200,0.55)');
  line(c, 430, 246, 430, 272, '#5a4030', 3);
  poly(c, [[414, 290], [446, 290], [438, 268], [422, 268]], '#c94f42');
  circ(c, 430, 292, 5, '#fff3cf');
  // Window mullions and glass shine.
  line(c, 354, 246, 354, 426, '#2c2438', 6);
  c.fillStyle = 'rgba(255,255,255,0.16)';
  poly(c, [[262, 426], [330, 246], [366, 246], [298, 426]], 'rgba(255,255,255,0.16)');
  // Awning (difference: stripe colour).
  const stripeA = alt('awning') ? '#1f8a8a' : '#e4574d';
  for (let i = 0; i < 10; i += 1) {
    const x = 232 + i * 24.4;
    poly(c, [[x, 196], [x + 24.4, 196], [x + 29, 232], [x - 4, 232]],
      i % 2 ? '#f7efdd' : stripeA);
    circ(c, x + 12, 232, 12.5, i % 2 ? '#f7efdd' : stripeA);
  }
  box(c, 230, 190, 248, 8, '#2c2438');
  stringLights(c, 240, 244, 468, 244, 16, 9);
  // Window box of flowers (difference: flower colours).
  rr(c, 238, 468, 196, 34, 5); c.fillStyle = '#5a4030'; c.fill();
  box(c, 238, 468, 196, 7, '#75543a');
  for (let i = 0; i < 26; i += 1) {
    const fx = 248 + i * 7.2;
    ell(c, fx, 462 - hash(i * 3 + 9) * 12, 8, 5, i % 2 ? '#3f9e63' : '#57b877', hash(i) - 0.5);
  }
  const flowerCols = alt('flowers') ? ['#9b5de5', '#f7efdd', '#c77dff'] : ['#ff6b57', '#ffd166', '#ff8fa3'];
  for (let i = 0; i < 15; i += 1) {
    const fx = 252 + i * 12.4;
    const fy = 456 - hash(i * 7 + 4) * 16;
    for (let p = 0; p < 5; p += 1) {
      const a = p * Math.PI * 2 / 5;
      circ(c, fx + Math.cos(a) * 4.4, fy + Math.sin(a) * 4.4, 3.8, flowerCols[i % 3]);
    }
    circ(c, fx, fy, 3, '#fff3cf');
  }
  plantPot(c, 462, 508, 0.95);
  plantPot(c, 160, 510, 0.8, '#2e7f5b');
  // Crates and the cat (difference).
  shadow(c, 472, 512, 52, 10);
  rr(c, 432, 462, 82, 48, 4); c.fillStyle = '#9a6b44'; c.fill();
  rr(c, 442, 422, 64, 42, 4); c.fillStyle = '#b07e50'; c.fill();
  for (const [x, y, w] of [[432, 462, 82], [442, 422, 64]]) {
    line(c, x + 4, y + 4, x + w - 4, y + 40, 'rgba(70,45,25,0.55)', 4);
    line(c, x + w - 4, y + 4, x + 4, y + 40, 'rgba(70,45,25,0.55)', 4);
  }
  bookRow(c, 448, 422, 4, 41, 30);
  if (!alt('cat')) sittingCat(c, 472, 462, 0.92, '#78809e');
  else {
    ell(c, 466, 456, 12, 4, '#d8d2c4');
    circ(c, 456, 456, 4.5, '#d8d2c4');
    line(c, 476, 456, 486, 450, '#d8d2c4', 3);
    line(c, 476, 456, 486, 462, '#d8d2c4', 3);
  }
  // Street lamp (difference: lamp colour).
  lampPost(c, 548, 512, 300, alt('lamp') ? '#7be0c3' : '#ffd98a',
    alt('lamp') ? 'rgba(123,224,195,0.4)' : 'rgba(255,205,110,0.42)');
  // The reader under an umbrella (difference: umbrella colour).
  shadow(c, 118, 514, 46, 9);
  poly(c, [[100, 512], [108, 428], [132, 428], [140, 512]], '#31517d');   // coat
  box(c, 114, 428, 12, 84, '#27405f');
  circ(c, 120, 412, 14, '#f2c49b');
  poly(c, [[104, 406], [136, 406], [128, 390], [112, 390]], '#5a4030');  // hat brim-ish hair
  line(c, 106, 452, 92, 486, '#31517d', 10);
  rr(c, 76, 482, 30, 36, 4); c.fillStyle = '#c94f42'; c.fill();           // book bag
  txt(c, 'B', 91, 500, 17, '#f7efdd', 'center', DISPLAY_FONT);
  ell(c, 106, 516, 11, 5, '#232a3d');
  ell(c, 134, 516, 11, 5, '#232a3d');
  line(c, 126, 442, 126, 352, '#232a3d', 4);
  const umb = alt('umbrella') ? '#f2b33d' : '#e4574d';
  c.beginPath();
  c.arc(118, 386, 62, Math.PI, 0);
  c.closePath();
  c.fillStyle = umb;
  c.fill();
  for (let i = 0; i < 6; i += 1) {
    const a = Math.PI + i * Math.PI / 5;
    line(c, 118, 352, 118 + Math.cos(a) * 62, 386 + Math.sin(a) * 62, 'rgba(0,0,0,0.22)', 3);
    circ(c, 118 + Math.cos(a + 0.31) * 60, 388 + Math.sin(a + 0.31) * 60, 6, umb);
  }
  circ(c, 118, 322, 5, '#f7efdd');
  // Bicycle leaning by the left building.
  c.beginPath(); c.arc(52, 492, 20, 0, Math.PI * 2);
  c.strokeStyle = '#c8d2e8'; c.lineWidth = 3.5; c.stroke();
  c.beginPath(); c.arc(112, 492, 20, 0, Math.PI * 2); c.stroke();
  line(c, 52, 492, 80, 458, '#e0a458', 4);
  line(c, 80, 458, 112, 492, '#e0a458', 4);
  line(c, 80, 458, 96, 492, '#e0a458', 4);
  line(c, 70, 454, 88, 454, '#5a4030', 5);
  line(c, 106, 452, 120, 452, '#c8d2e8', 4);
  // Pigeons.
  for (const [px, py, flip] of [[356, 528, 1], [392, 540, -1], [210, 536, 1]]) {
    ell(c, px, py, 11, 8, '#8b93a3');
    circ(c, px + flip * 10, py - 7, 5.5, '#6d7a99');
    poly(c, [[px - flip * 10, py], [px - flip * 20, py - 6], [px - flip * 18, py + 3]], '#6d7a99');
    circ(c, px + flip * 12, py - 8, 1.4, '#14161f');
  }
  // Wet cobbled street with reflections.
  gradV(c, 0, 510, 600, 90, [[0, '#453d5e'], [1, '#2c2745']]);
  for (let row = 0; row < 4; row += 1) {
    for (let i = 0; i < 15; i += 1) {
      const x = 14 + i * 41 + (row % 2) * 20;
      const y = 524 + row * 20;
      ell(c, x, y, 18, 7, row % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.16)');
    }
  }
  ell(c, 330, 556, 96, 13, 'rgba(245,169,75,0.30)');
  ell(c, 548, 552, 44, 10, alt('lamp') ? 'rgba(123,224,195,0.35)' : 'rgba(255,205,110,0.35)');
  ell(c, 118, 560, 58, 10, 'rgba(140,170,230,0.28)');
  for (let i = 0; i < 26; i += 1) {
    const rx = hash(i * 13 + 7) * 600;
    const ry = 522 + hash(i * 13 + 8) * 68;
    c.beginPath();
    c.ellipse(rx, ry, 5 + ((t * 14 + i * 3) % 9), 2.4, 0, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(190,215,255,0.4)';
    c.lineWidth = 1.4;
    c.stroke();
  }
  // Rain.
  c.strokeStyle = 'rgba(190,215,255,0.42)';
  c.lineWidth = 1.6;
  c.beginPath();
  for (let i = 0; i < 110; i += 1) {
    const rx = (hash(i * 17 + 3) * 640 + t * 60) % 640 - 20;
    const ry = (hash(i * 17 + 4) * 620 + t * 340) % 620 - 10;
    c.moveTo(rx, ry);
    c.lineTo(rx - 4, ry + 13);
  }
  c.stroke();
  bunting(c, 6, 138, 150, 118, 26, ['#ff8fa3', '#ffd166', '#7be0c3', '#8fd0ff'], 7);
}

// ------------------------------------------------------------- observatory
function paintObservatory(c, alt, t) {
  gradV(c, 0, 0, 600, 600, [[0, '#0d1430'], [0.5, '#1d2a52'], [0.78, '#4a3a5e'], [1, '#7a4a4a']]);
  starField(c, 190, 701, t, 380);
  // Milky way band.
  for (let i = 0; i < 90; i += 1) {
    const u = i / 90;
    const x = 40 + u * 430;
    const y = 300 - u * 250 + (hash(i * 3 + 1) - 0.5) * 64;
    c.globalAlpha = 0.05 + hash(i * 3) * 0.10;
    circ(c, x, y, 3 + hash(i * 3 + 2) * 9, '#cfe0ff');
  }
  c.globalAlpha = 1;
  // Shooting star.
  const sx = 120 + (t * 46) % 340;
  line(c, sx, 84, sx - 46, 108, 'rgba(255,255,255,0.75)', 2.4);
  circ(c, sx, 84, 3, '#ffffff');
  // Moon (difference: size).
  const moonR = alt('moon') ? 24 : 38;
  glow(c, 492, 96, 92, 'rgba(250,235,190,0.35)');
  circ(c, 492, 96, moonR, '#f7e8c3');
  circ(c, 492 - moonR * 0.32, 96 - moonR * 0.2, moonR * 0.18, '#e4d2a8');
  circ(c, 492 + moonR * 0.3, 96 + moonR * 0.34, moonR * 0.13, '#e4d2a8');
  circ(c, 492 + moonR * 0.12, 96 - moonR * 0.44, moonR * 0.1, '#e4d2a8');
  // Mesas and dunes.
  poly(c, [[0, 392], [90, 330], [210, 330], [260, 392]], '#4a3350');
  poly(c, [[380, 392], [470, 342], [600, 342], [600, 392]], '#4a3350');
  speckle(c, 0, 330, 600, 66, 90, 'rgba(255,210,170,0.10)', 801);
  gradV(c, 0, 392, 600, 208, [[0, '#a86a4e'], [0.4, '#8a563e'], [1, '#5e3a2e']]);
  for (let i = 0; i < 7; i += 1) {
    c.beginPath();
    c.ellipse(60 + i * 88, 440 + (i % 3) * 44, 96, 17, 0, Math.PI, Math.PI * 2);
    c.strokeStyle = 'rgba(255,220,180,0.16)';
    c.lineWidth = 4;
    c.stroke();
  }
  speckle(c, 0, 400, 600, 196, 320, 'rgba(0,0,0,0.14)', 901, 2.6);
  speckle(c, 0, 400, 600, 196, 180, 'rgba(255,225,190,0.12)', 1001, 2);
  // Observatory base.
  shadow(c, 300, 472, 150, 16);
  gradV(c, 196, 306, 208, 162, [[0, '#e8dcc4'], [1, '#c9b28c']]);
  gradV(c, 196, 306, 208, 162, [[0, 'rgba(255,255,255,0.35)'], [1, 'rgba(90,60,40,0.25)']]);
  for (let i = 0; i < 6; i += 1) box(c, 196, 330 + i * 24, 208, 2, 'rgba(120,90,60,0.25)');
  box(c, 188, 296, 224, 14, '#8a6a4e');
  litWindow(c, 216, 348, 36, 48, true, '#5a4632');
  litWindow(c, 348, 348, 36, 48, true, '#5a4632');
  rr(c, 278, 378, 44, 90, 20); c.fillStyle = '#31517d'; c.fill();
  circ(c, 312, 426, 4, '#ffd166');
  txt(c, 'OBSERVATORY', 300, 330, 15, '#5a4632');
  // Dome with its slit (difference: open or closed).
  c.beginPath();
  c.arc(300, 298, 112, Math.PI, 0);
  c.closePath();
  const domeGrad = c.createLinearGradient(188, 186, 412, 298);
  domeGrad.addColorStop(0, '#f2ead8');
  domeGrad.addColorStop(0.55, '#cfc4ae');
  domeGrad.addColorStop(1, '#9a8c74');
  c.fillStyle = domeGrad;
  c.fill();
  for (let i = 0; i < 5; i += 1) {
    c.beginPath();
    c.arc(300, 298, 112 - i * 4, Math.PI + 0.25 + i * 0.5, Math.PI + 0.62 + i * 0.5);
    c.strokeStyle = 'rgba(120,105,80,0.35)';
    c.lineWidth = 2.4;
    c.stroke();
  }
  if (!alt('dome-slit')) {
    poly(c, [[282, 298], [318, 298], [330, 196], [300, 186], [272, 200]], '#141c36');
    poly(c, [[300, 186], [330, 196], [338, 298], [318, 298]], '#8a7c64');
    // Telescope nose poking out of the slit.
    c.save();
    c.translate(304, 252);
    c.rotate(-0.62);
    rr(c, -11, -58, 22, 74, 8); c.fillStyle = '#c94f42'; c.fill();
    box(c, -13, -62, 26, 12, '#f2c94c');
    c.restore();
  } else {
    c.beginPath();
    c.arc(300, 298, 112, Math.PI * 1.38, Math.PI * 1.66);
    c.strokeStyle = 'rgba(120,105,80,0.6)';
    c.lineWidth = 5;
    c.stroke();
    line(c, 282, 196, 282, 298, 'rgba(120,105,80,0.5)', 3);
    line(c, 318, 196, 318, 298, 'rgba(120,105,80,0.5)', 3);
  }
  box(c, 186, 292, 228, 10, '#8a6a4e');
  // Pennant on the dome-side pole (difference: colour).
  line(c, 196, 330, 196, 238, '#5a4632', 5);
  poly(c, [[196, 240], [240, 252], [196, 266]], alt('flag') ? '#ffd166' : '#ff6b57');
  circ(c, 196, 236, 5, '#ffd166');
  // Tripod telescope on the terrace (difference: where it points).
  shadow(c, 392, 402, 44, 9);
  line(c, 392, 348, 362, 400, '#3a3f52', 6);
  line(c, 392, 348, 422, 400, '#3a3f52', 6);
  line(c, 392, 348, 392, 402, '#2c3040', 6);
  c.save();
  c.translate(392, 330);
  c.rotate(alt('telescope') ? 0.55 : -0.72);
  rr(c, -13, -64, 26, 92, 9); c.fillStyle = '#2e7f86'; c.fill();
  box(c, -15, -70, 30, 14, '#f2c94c');
  box(c, -13, 12, 26, 8, '#f2c94c');
  circ(c, 0, -63, 8, '#bfe8ff');
  c.restore();
  circ(c, 392, 348, 9, '#3a3f52');
  // Saguaro cactus (difference: the extra arm).
  shadow(c, 96, 512, 40, 9);
  const cactus = '#2e7d5b';
  rr(c, 82, 330, 30, 182, 15); c.fillStyle = cactus; c.fill();
  rr(c, 48, 392, 16, 62, 8); c.fill();
  rr(c, 48, 438, 42, 16, 8); c.fill();
  if (alt('cactus-arm')) {
    rr(c, 130, 372, 16, 56, 8); c.fill();
    rr(c, 104, 414, 42, 16, 8); c.fill();
  }
  for (let i = 0; i < 5; i += 1) {
    line(c, 88 + i * 5, 344, 88 + i * 5, 500, 'rgba(255,255,255,0.14)', 2);
  }
  circ(c, 97, 326, 8, '#ff8fa3');
  circ(c, 97, 326, 3.5, '#ffd166');
  // Owl on the cactus.
  ell(c, 66, 382, 10, 13, '#8a6a4e');
  circ(c, 62, 376, 3.4, '#ffd166');
  circ(c, 70, 376, 3.4, '#ffd166');
  poly(c, [[63, 381], [69, 381], [66, 385]], '#e0a458');
  // Smaller cacti, rocks, shrubs.
  for (const [x, y, s] of [[520, 470, 0.55], [170, 452, 0.42], [452, 540, 0.5], [40, 548, 0.6]]) {
    rr(c, x - 9 * s * 2, y - 74 * s * 2, 18 * s * 2, 74 * s * 2, 9 * s * 2);
    c.fillStyle = '#357a58'; c.fill();
    circ(c, x, y - 78 * s * 2, 5 * s * 2, '#ff8fa3');
  }
  for (let i = 0; i < 16; i += 1) {
    const x = hash(i * 19 + 2) * 600;
    const y = 452 + hash(i * 19 + 3) * 136;
    if (x > 180 && x < 420 && y < 490) continue;
    ell(c, x, y, 10 + hash(i) * 18, 6 + hash(i + 4) * 8, i % 2 ? '#7a5a48' : '#8f6a52');
    ell(c, x - 4, y - 4, 7, 4, 'rgba(255,230,200,0.25)');
  }
  for (let i = 0; i < 12; i += 1) {
    const x = 24 + hash(i * 23 + 5) * 552;
    const y = 470 + hash(i * 23 + 6) * 112;
    for (let b = 0; b < 6; b += 1) {
      line(c, x, y, x + (b - 2.5) * 6, y - 14 - hash(i * 7 + b) * 10, '#6b7a4a', 2.6);
    }
  }
  // Wooden sign (difference: the number).
  shadow(c, 150, 548, 52, 9);
  line(c, 126, 548, 126, 486, '#5a4030', 8);
  line(c, 176, 548, 176, 486, '#5a4030', 8);
  rr(c, 92, 472, 118, 44, 6); c.fillStyle = '#8a6a4e'; c.fill();
  rr(c, 92, 472, 118, 44, 6); c.strokeStyle = '#5a4030'; c.lineWidth = 3; c.stroke();
  txt(c, alt('sign') ? 'STAR LANE 9' : 'STAR LANE 7', 151, 494, 18, '#f7efdd');
  // String lights to the right pole (difference: one bulb out).
  line(c, 540, 512, 540, 396, '#5a4030', 6);
  stringLights(c, 404, 352, 540, 402, 52, 8, alt('lights') ? 3 : -1);
  // Crates, barrel, ladder, path stones.
  rr(c, 428, 452, 46, 40, 4); c.fillStyle = '#9a6b44'; c.fill();
  line(c, 432, 456, 470, 488, 'rgba(70,45,25,0.55)', 4);
  line(c, 470, 456, 432, 488, 'rgba(70,45,25,0.55)', 4);
  ell(c, 492, 492, 17, 6, '#6b4a34');
  rr(c, 475, 452, 34, 40, 8); c.fillStyle = '#7a5638'; c.fill();
  box(c, 475, 462, 34, 5, '#4a3423');
  box(c, 475, 478, 34, 5, '#4a3423');
  line(c, 222, 468, 240, 372, '#8a6a4e', 5);
  line(c, 246, 468, 262, 372, '#8a6a4e', 5);
  for (let i = 0; i < 5; i += 1) {
    line(c, 226 + i * 4, 452 - i * 19, 250 + i * 3.4, 452 - i * 19, '#a87e56', 4);
  }
  for (let i = 0; i < 6; i += 1) {
    ell(c, 300 + Math.sin(i * 1.4) * 26, 486 + i * 19, 26 - i * 2, 8, 'rgba(240,220,195,0.35)');
  }
  // Campfire glow at the left.
  glow(c, 252, 536, 56, 'rgba(255,160,80,0.4)');
  for (let i = 0; i < 7; i += 1) {
    const a = i * Math.PI / 3.5;
    circ(c, 252 + Math.cos(a) * 24, 544 + Math.sin(a) * 7, 7, '#6b5a52');
  }
  poly(c, [[238, 544], [252, 508 + Math.sin(t * 7) * 4], [266, 544]], '#ff8a4d');
  poly(c, [[244, 544], [252, 522 + Math.cos(t * 9) * 3], [260, 544]], '#ffd166');
  // Desert fox (difference: present or gone).
  if (!alt('fox')) {
    shadow(c, 516, 552, 40, 8);
    ell(c, 512, 528, 26, 17, '#e08a4d');
    circ(c, 538, 512, 14, '#e89a5a');
    poly(c, [[528, 502], [530, 484], [540, 498]], '#e08a4d');
    poly(c, [[542, 500], [550, 484], [552, 502]], '#e08a4d');
    poly(c, [[548, 514], [562, 520], [548, 526]], '#f7efdd');
    circ(c, 542, 510, 2.4, '#241a12');
    c.beginPath();
    c.arc(482, 536, 20, Math.PI * 0.9, Math.PI * 1.9);
    c.strokeStyle = '#e08a4d'; c.lineWidth = 13; c.lineCap = 'round'; c.stroke();
    circ(c, 466, 522, 8, '#f7efdd');
    line(c, 500, 542, 500, 554, '#c9743d', 6);
    line(c, 526, 542, 526, 554, '#c9743d', 6);
  } else {
    for (let i = 0; i < 5; i += 1) {
      ell(c, 486 + i * 17, 548 + (i % 2) * 8, 6, 3.6, 'rgba(60,35,25,0.5)', 0.4);
    }
  }
}

// -------------------------------------------------------------------- reef
function fish(c, x, y, s, colour, flip = 1, stripes = false) {
  ell(c, x, y, 17 * s, 10 * s, colour);
  poly(c, [[x - flip * 15 * s, y], [x - flip * 28 * s, y - 11 * s], [x - flip * 28 * s, y + 11 * s]], colour);
  poly(c, [[x - flip * 2 * s, y - 9 * s], [x + flip * 6 * s, y - 17 * s], [x + flip * 10 * s, y - 8 * s]], colour);
  if (stripes) {
    for (let i = 0; i < 3; i += 1) {
      ell(c, x + flip * (6 - i * 8) * s, y, 3 * s, 9 * s, 'rgba(20,30,60,0.75)');
    }
  }
  circ(c, x + flip * 10 * s, y - 2 * s, 2.2 * s, '#10203a');
  circ(c, x + flip * 11 * s, y - 3 * s, 0.9 * s, '#ffffff');
}
function coralBranch(c, x, y, h, colour, seed) {
  c.strokeStyle = colour;
  c.lineCap = 'round';
  for (let i = 0; i < 7; i += 1) {
    const a = -Math.PI / 2 + (i - 3) * 0.36;
    const len = h * (0.55 + hash(seed + i) * 0.5);
    const ex = x + Math.cos(a) * len;
    const ey = y + Math.sin(a) * len;
    c.lineWidth = 7 - Math.abs(i - 3);
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.6, ex, ey);
    c.stroke();
    circ(c, ex, ey, 4.4, colour);
  }
}
function paintReef(c, alt, t) {
  gradV(c, 0, 0, 600, 600, [[0, '#3fa7c4'], [0.45, '#1f7fa8'], [1, '#0d4a70']]);
  // Light rays from the surface.
  for (let i = 0; i < 6; i += 1) {
    const x = 30 + i * 104 + Math.sin(t * 0.4 + i) * 8;
    poly(c, [[x, 0], [x + 44, 0], [x + 118, 600], [x + 34, 600]], 'rgba(220,250,255,0.10)');
  }
  speckle(c, 0, 0, 600, 520, 240, 'rgba(255,255,255,0.20)', 1101, 2);
  // Far rock silhouettes and a sunken arch.
  poly(c, [[0, 470], [0, 300], [90, 250], [150, 330], [140, 470]], '#14506e');
  poly(c, [[600, 470], [600, 280], [510, 240], [455, 340], [465, 470]], '#14506e');
  c.beginPath();
  c.arc(300, 470, 150, Math.PI, 0);
  c.arc(300, 470, 104, 0, Math.PI, true);
  c.closePath();
  c.fillStyle = '#17597a';
  c.fill();
  speckle(c, 150, 320, 300, 150, 90, 'rgba(255,255,255,0.10)', 1201);
  // Sandy floor.
  gradV(c, 0, 478, 600, 122, [[0, '#e8d9ae'], [1, '#c2a878']]);
  for (let i = 0; i < 8; i += 1) {
    c.beginPath();
    c.ellipse(40 + i * 78, 520 + (i % 3) * 26, 62, 11, 0, Math.PI, Math.PI * 2);
    c.strokeStyle = 'rgba(150,120,80,0.35)';
    c.lineWidth = 3.4;
    c.stroke();
  }
  speckle(c, 0, 484, 600, 110, 260, 'rgba(120,95,60,0.30)', 1301, 2.4);
  // Seaweed beds.
  for (let i = 0; i < 15; i += 1) {
    const x = 18 + i * 40 + hash(i * 7) * 16;
    if (x > 430 && x < 545) continue;
    const h = 74 + hash(i * 7 + 1) * 88;
    c.beginPath();
    c.moveTo(x, 540);
    c.quadraticCurveTo(x + Math.sin(t * 1.2 + i) * 13, 540 - h * 0.55,
      x + Math.sin(t * 1.2 + i * 1.3) * 19, 540 - h);
    c.strokeStyle = i % 3 ? '#2e9e6b' : '#57b877';
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.stroke();
    ell(c, x + Math.sin(t * 1.2 + i * 1.3) * 19, 538 - h, 6, 11, '#7bc96f', 0.4);
  }
  // Corals.
  coralBranch(c, 58, 512, 86, '#ff8fa3', 21);
  coralBranch(c, 556, 522, 74, '#ffb35c', 33);
  coralBranch(c, 196, 536, 58, '#c77dff', 45);
  // Fan coral (difference: colour).
  const fan = alt('coral') ? '#9b5de5' : '#ff7a59';
  for (let i = 0; i < 11; i += 1) {
    const a = -Math.PI / 2 + (i - 5) * 0.17;
    line(c, 372, 486, 372 + Math.cos(a) * 74, 486 + Math.sin(a) * 74, fan, 4.4);
  }
  c.beginPath();
  c.arc(372, 486, 74, Math.PI * 1.18, Math.PI * 1.82);
  c.strokeStyle = fan; c.lineWidth = 4; c.stroke();
  c.beginPath();
  c.arc(372, 486, 48, Math.PI * 1.15, Math.PI * 1.85);
  c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 3; c.stroke();
  // Anemones and shells.
  for (const [x, y, col] of [[140, 548, '#ff8fa3'], [428, 552, '#7be0c3'], [300, 562, '#ffb35c']]) {
    ell(c, x, y, 26, 12, col);
    for (let i = 0; i < 12; i += 1) {
      const a = Math.PI + i * Math.PI / 11;
      line(c, x, y - 4, x + Math.cos(a) * 24, y - 4 + Math.sin(a) * 22, col, 4);
      circ(c, x + Math.cos(a) * 24, y - 4 + Math.sin(a) * 22, 3.4, '#ffffff');
    }
  }
  for (let i = 0; i < 9; i += 1) {
    const x = 36 + hash(i * 31 + 2) * 530;
    const y = 540 + hash(i * 31 + 3) * 46;
    ell(c, x, y, 11, 7, i % 2 ? '#f7e8d8' : '#f2c4ce', hash(i));
    line(c, x - 8, y, x + 8, y, 'rgba(150,110,90,0.5)', 1.8);
  }
  // Fish schools.
  const schoolCols = ['#ffd166', '#ff8fa3', '#7be0c3', '#8fd0ff'];
  for (let i = 0; i < 17; i += 1) {
    const x = 46 + hash(i * 37 + 1) * 510 + Math.sin(t * 0.9 + i * 2.1) * 7;
    const y = 64 + hash(i * 37 + 2) * 250;
    if (Math.abs(x - 150) < 74 && Math.abs(y - 150) < 52) continue;
    if (Math.abs(x - 438) < 62 && Math.abs(y - 176) < 48) continue;
    fish(c, x, y, 0.62 + hash(i * 37 + 3) * 0.5, schoolCols[i % 4], i % 3 ? 1 : -1, i % 5 === 0);
  }
  fish(c, 96, 268, 1.15, '#ff6b57', 1, true);
  fish(c, 512, 96, 1.0, '#ffd166', -1, false);
  fish(c, 250, 300, 0.95, '#7be0c3', 1, false);
  // Jellyfish drifting.
  for (const [jx, jy, col] of [[86, 96, '#f2a7c3'], [540, 216, '#a7c3f2']]) {
    const bob = Math.sin(t * 1.1 + jx) * 7;
    c.beginPath();
    c.arc(jx, jy + bob, 24, Math.PI, 0);
    c.closePath();
    c.fillStyle = col;
    c.globalAlpha = 0.82;
    c.fill();
    c.globalAlpha = 1;
    for (let i = 0; i < 5; i += 1) {
      c.beginPath();
      c.moveTo(jx - 18 + i * 9, jy + bob + 2);
      c.quadraticCurveTo(jx - 22 + i * 9 + Math.sin(t * 2 + i) * 5, jy + bob + 30,
        jx - 18 + i * 9, jy + bob + 52);
      c.strokeStyle = col;
      c.lineWidth = 3.4;
      c.stroke();
    }
    circ(c, jx - 8, jy + bob - 12, 4, 'rgba(255,255,255,0.7)');
  }
  // Turtle (difference: which way it faces).
  const tFlip = alt('turtle') ? -1 : 1;
  const tx = 150 + Math.sin(t * 0.6) * 6;
  const ty = 150 + Math.cos(t * 0.8) * 5;
  ell(c, tx, ty, 46, 34, '#3f8f5f');
  ell(c, tx, ty, 36, 25, '#57a86b');
  for (let i = 0; i < 6; i += 1) {
    const a = i * Math.PI / 3;
    poly(c, [[tx + Math.cos(a) * 16, ty + Math.sin(a) * 11],
      [tx + Math.cos(a + 0.6) * 26, ty + Math.sin(a + 0.6) * 18],
      [tx + Math.cos(a - 0.6) * 26, ty + Math.sin(a - 0.6) * 18]], '#2e7d4f');
  }
  circ(c, tx, ty, 12, '#7bc96f');
  ell(c, tx + tFlip * 44, ty - 24, 17, 8, '#57a86b', tFlip * -0.7);
  ell(c, tx - tFlip * 40, ty + 26, 16, 8, '#57a86b', tFlip * 0.6);
  circ(c, tx + tFlip * 52, ty - 6, 13, '#7bc96f');
  circ(c, tx + tFlip * 57, ty - 10, 2.6, '#10203a');
  ell(c, tx + tFlip * 56, ty + 1, 5, 3, '#f2a7c3');
  // Angelfish (difference: stripes).
  fish(c, 438, 176 + Math.sin(t * 1.3) * 5, 1.65, '#ffd166', -1, !alt('angelfish'));
  // Bubble column (difference: how many). Both pictures use fixed, evenly
  // spaced slots over the same span, so no two bubbles ever land on top of
  // each other: picture A gets one strand of six, picture B two staggered
  // strands of eleven. They only sway and bob a pixel or two in place.
  const manyBubbles = alt('bubbles');
  const bubbleCount = manyBubbles ? 11 : 6;
  for (let i = 0; i < bubbleCount; i += 1) {
    const by = 198 - i * (manyBubbles ? 12 : 24) + Math.sin(t * 1.6 + i * 0.9) * 1.6;
    const strand = manyBubbles ? (i % 2 ? 11 : -11) : 0;
    const bx = 318 + strand + Math.sin(t * 1.4 + i * 1.1) * 2;
    const br = manyBubbles ? 4.6 + (i % 3) * 0.9 : 5.5 + (i % 3) * 1.2;
    c.beginPath();
    c.arc(bx, by, br, 0, Math.PI * 2);
    c.fillStyle = 'rgba(205,242,255,0.12)';
    c.fill();
    c.strokeStyle = 'rgba(230,250,255,0.9)';
    c.lineWidth = 2;
    c.stroke();
    circ(c, bx - br * 0.35, by - br * 0.35, 1.5, 'rgba(255,255,255,0.9)');
  }
  ell(c, 318, 216, 30, 10, '#8a9a7a');
  // Seahorse (difference: present or gone).
  if (!alt('seahorse')) {
    const sx = 548;
    const sy = 330 + Math.sin(t * 1.6) * 5;
    c.beginPath();
    c.moveTo(sx, sy - 34);
    c.quadraticCurveTo(sx + 20, sy - 16, sx + 8, sy + 8);
    c.quadraticCurveTo(sx - 4, sy + 28, sx + 12, sy + 36);
    c.strokeStyle = '#ffb35c';
    c.lineWidth = 13;
    c.lineCap = 'round';
    c.stroke();
    circ(c, sx + 2, sy - 38, 11, '#ffb35c');
    poly(c, [[sx + 8, sy - 42], [sx + 28, sy - 36], [sx + 8, sy - 30]], '#ffb35c');
    poly(c, [[sx - 4, sy - 48], [sx + 2, sy - 60], [sx + 8, sy - 47]], '#ff8a4d');
    ell(c, sx - 8, sy - 6, 12, 6, '#ffd166', -0.6);
    circ(c, sx + 5, sy - 41, 2.4, '#10203a');
    for (let i = 0; i < 4; i += 1) {
      line(c, sx - 4 + i * 3, sy - 22 + i * 14, sx + 10 + i * 2, sy - 20 + i * 14, 'rgba(160,90,40,0.6)', 2.4);
    }
  }
  // Shell sign (difference: arrow direction).
  line(c, 66, 392, 66, 348, '#6b5a44', 7);
  ell(c, 66, 330, 34, 28, '#f2d8b8');
  for (let i = 0; i < 5; i += 1) {
    line(c, 66, 352, 66 + (i - 2) * 13, 308 + Math.abs(i - 2) * 5, 'rgba(180,140,100,0.65)', 2.6);
  }
  const arrowDir = alt('sign-shell') ? -1 : 1;
  line(c, 66 - arrowDir * 16, 330, 66 + arrowDir * 16, 330, '#c94f42', 6);
  poly(c, [[66 + arrowDir * 24, 330], [66 + arrowDir * 10, 320], [66 + arrowDir * 10, 340]], '#c94f42');
  // Diving helmet (difference: where it sits).
  const hx = alt('helmet') ? 282 : 234;
  shadow(c, hx, 516, 40, 9);
  c.beginPath();
  c.arc(hx, 478, 34, Math.PI, 0);
  c.lineTo(hx + 34, 512);
  c.lineTo(hx - 34, 512);
  c.closePath();
  const brass = c.createLinearGradient(hx - 34, 444, hx + 34, 512);
  brass.addColorStop(0, '#e8c476');
  brass.addColorStop(0.6, '#c49a4a');
  brass.addColorStop(1, '#96702e');
  c.fillStyle = brass;
  c.fill();
  circ(c, hx, 478, 19, '#173d57');
  c.beginPath(); c.arc(hx, 478, 19, 0, Math.PI * 2);
  c.strokeStyle = '#7a5a24'; c.lineWidth = 6; c.stroke();
  line(c, hx - 19, 478, hx + 19, 478, '#7a5a24', 4);
  line(c, hx, 459, hx, 497, '#7a5a24', 4);
  circ(c, hx - 27, 466, 7, '#173d57');
  circ(c, hx + 27, 466, 7, '#173d57');
  box(c, hx - 38, 508, 76, 9, '#7a5a24');
  circ(c, hx, 440, 6, '#c49a4a');
  // Starfish (difference: colour).
  const starCol = alt('starfish') ? '#9b5de5' : '#ff8a4d';
  c.save();
  c.translate(110, 516);
  c.rotate(0.4);
  c.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 ? 15 : 34;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath();
  c.fillStyle = starCol;
  c.fill();
  c.restore();
  for (let i = 0; i < 9; i += 1) {
    circ(c, 110 + (hash(i * 3 + 1) - 0.5) * 40, 516 + (hash(i * 3 + 2) - 0.5) * 40, 2.6, 'rgba(255,255,255,0.75)');
  }
  // Treasure chest (difference: lid open or shut).
  shadow(c, 486, 546, 56, 10);
  rr(c, 440, 494, 92, 50, 6); c.fillStyle = '#7a4a2c'; c.fill();
  box(c, 440, 514, 92, 5, '#5a3420');
  box(c, 478, 494, 16, 50, '#c49a4a');
  if (!alt('chest')) {
    c.beginPath();
    c.arc(486, 496, 46, Math.PI, 0);
    c.closePath();
    c.fillStyle = '#8a5636';
    c.fill();
    box(c, 478, 452, 16, 44, '#c49a4a');
  } else {
    glow(c, 486, 492, 54, 'rgba(255,215,110,0.55)');
    for (let i = 0; i < 14; i += 1) {
      circ(c, 452 + hash(i * 7 + 1) * 68, 486 - hash(i * 7 + 2) * 12, 6.5, '#ffd166');
      circ(c, 452 + hash(i * 7 + 1) * 68, 484 - hash(i * 7 + 2) * 12, 2.4, '#fff3cf');
    }
    c.save();
    c.translate(440, 494);
    c.rotate(-1.15);
    c.beginPath();
    c.arc(46, 0, 46, Math.PI, 0);
    c.closePath();
    c.fillStyle = '#8a5636';
    c.fill();
    c.restore();
    circ(c, 486, 474, 7, '#ff6b8a');
    circ(c, 462, 482, 5.5, '#7be0c3');
    circ(c, 510, 482, 5.5, '#8fd0ff');
  }
  rr(c, 476, 508, 20, 24, 4); c.fillStyle = '#f2c94c'; c.fill();
  circ(c, 486, 518, 4.4, '#7a5a24');
  // Crab.
  ell(c, 352, 552, 20, 12, '#e4574d');
  circ(c, 330, 538, 9, '#e4574d');
  circ(c, 374, 538, 9, '#e4574d');
  circ(c, 346, 544, 2.6, '#10203a');
  circ(c, 358, 544, 2.6, '#10203a');
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i += 1) {
      line(c, 352 + s * 16, 556, 352 + s * (30 + i * 5), 566 + i * 3, '#c94f42', 3.6);
    }
  }
  // Tank glass: riveted frame corners and a diagonal sheen.
  poly(c, [[0, 600], [210, 0], [330, 0], [120, 600]], 'rgba(255,255,255,0.05)');
  for (let i = 0; i < 8; i += 1) {
    circ(c, 16 + i * 81, 14, 5, 'rgba(220,240,255,0.5)');
    circ(c, 16 + i * 81, 586, 5, 'rgba(220,240,255,0.5)');
  }
}

// --------------------------------------------------------------- cable car
function cableCar(c, x, y, s, body, t, sway = 0) {
  const dx = Math.sin(t * 0.9 + x) * sway;
  line(c, x + dx, y - 52 * s, x + dx, y - 14 * s, '#3a3f52', 5 * s);
  circ(c, x + dx, y - 54 * s, 7 * s, '#3a3f52');
  shadow(c, x + dx, y + 96 * s, 52 * s, 9 * s);
  rr(c, x - 52 * s + dx, y - 16 * s, 104 * s, 84 * s, 14 * s);
  c.fillStyle = body;
  c.fill();
  rr(c, x - 52 * s + dx, y - 16 * s, 104 * s, 20 * s, 10 * s);
  c.fillStyle = 'rgba(255,255,255,0.28)';
  c.fill();
  for (let i = 0; i < 3; i += 1) {
    rr(c, x - 42 * s + i * 32 * s + dx, y - 6 * s, 26 * s, 34 * s, 5 * s);
    gradV(c, x - 42 * s + i * 32 * s + dx, y - 6 * s, 26 * s, 34 * s,
      [[0, '#ffe3a1'], [1, '#f5a94b']]);
  }
  circ(c, x - 16 * s + dx, y + 18 * s, 8 * s, '#5a4030');
  circ(c, x + 18 * s + dx, y + 18 * s, 8 * s, '#31517d');
  box(c, x - 52 * s + dx, y + 38 * s, 104 * s, 7 * s, 'rgba(0,0,0,0.25)');
  txt(c, '7', x + dx, y + 56 * s, 19 * s, '#ffffff');
  ell(c, x + dx, y - 18 * s, 56 * s, 8 * s, '#f4f9ff');
}
function paintCablecar(c, alt, t) {
  gradV(c, 0, 0, 600, 600, [[0, '#7fb2dd'], [0.42, '#c8dff2'], [0.72, '#f2d9c0'], [1, '#e8eef7']]);
  circ(c, 84, 78, 34, '#fff3cf');
  glow(c, 84, 78, 84, 'rgba(255,240,200,0.5)');
  for (const [cx, cy, s] of [[210, 70, 1], [452, 52, 0.8], [540, 118, 0.65]]) {
    ell(c, cx, cy, 52 * s, 17 * s, 'rgba(255,255,255,0.9)');
    ell(c, cx - 30 * s, cy + 6 * s, 34 * s, 13 * s, 'rgba(255,255,255,0.85)');
    ell(c, cx + 34 * s, cy + 5 * s, 38 * s, 14 * s, 'rgba(255,255,255,0.85)');
  }
  // Mountain ranges.
  poly(c, [[0, 340], [130, 150], [260, 340]], '#7d94b8');
  poly(c, [[130, 150], [176, 224], [150, 240], [128, 214], [104, 238], [84, 222]], '#f4f9ff');
  poly(c, [[330, 340], [478, 132], [600, 300], [600, 340]], '#6d84ab');
  poly(c, [[478, 132], [524, 208], [496, 226], [474, 198], [450, 222], [432, 206]], '#f4f9ff');
  poly(c, [[150, 360], [300, 210], [450, 360]], '#8fa8c8');
  poly(c, [[300, 210], [338, 272], [314, 286], [296, 262], [276, 284], [260, 270]], '#ffffff');
  speckle(c, 0, 150, 600, 210, 160, 'rgba(255,255,255,0.25)', 1401, 2.4);
  // Pine forest band.
  for (let i = 0; i < 22; i += 1) {
    const x = 8 + i * 28 + hash(i * 9) * 12;
    pineTree(c, x, 392 + hash(i * 9 + 1) * 22, 74 + hash(i * 9 + 2) * 46, '#245c48', true);
  }
  // Snow ground.
  gradV(c, 0, 388, 600, 212, [[0, '#f7fbff'], [1, '#cfdff2']]);
  speckle(c, 0, 396, 600, 196, 260, 'rgba(140,175,220,0.35)', 1501, 2.4);
  ell(c, 120, 556, 130, 20, 'rgba(170,200,235,0.4)');
  ell(c, 480, 574, 140, 18, 'rgba(170,200,235,0.4)');
  // Cables and support tower.
  line(c, -10, 118, 610, 268, '#3a3f52', 3.4);
  line(c, -10, 142, 610, 292, '#3a3f52', 2.6);
  line(c, 318, 430, 300, 216, '#5a4632', 9);
  line(c, 282, 430, 300, 216, '#5a4632', 9);
  line(c, 252, 222, 352, 238, '#5a4632', 8);
  for (let i = 0; i < 4; i += 1) {
    line(c, 292 + i * 6, 386 - i * 42, 312 - i * 3, 386 - i * 42, '#7a5f42', 5);
  }
  // Pennant string on the left cable (difference: one colour).
  bunting(c, 96, 140, 292, 186, 30, ['#ff6b57', '#ffd166', '#5ee0b8', '#8fd0ff'], 8,
    alt('flags') ? 6 : -1, '#9b5de5');
  // Cable cars: near one and the far one (difference: far car colour).
  cableCar(c, 428, 208, 0.78, alt('car-colour') ? '#2e9e6b' : '#e4574d', t, 3);
  cableCar(c, 150, 196, 1.02, '#31517d', t, 4);
  // Station building.
  shadow(c, 300, 532, 158, 15);
  gradV(c, 196, 352, 208, 176, [[0, '#a86a4e'], [1, '#7d4e36']]);
  for (let i = 0; i < 7; i += 1) box(c, 196, 374 + i * 22, 208, 2.4, 'rgba(60,35,20,0.35)');
  poly(c, [[178, 356], [300, 288], [422, 356]], '#5a3423');
  poly(c, [[178, 356], [300, 288], [422, 356], [422, 368], [178, 368]], '#f4f9ff');
  for (let i = 0; i < 9; i += 1) {
    const x = 196 + i * 26;
    poly(c, [[x, 366], [x + 7, 366], [x + 3.5, 386 + hash(i * 3) * 12]], 'rgba(210,235,255,0.9)');
  }
  box(c, 366, 300, 20, 40, '#7d4e36');
  for (let i = 0; i < 4; i += 1) {
    ell(c, 376 + Math.sin(t * 0.8 + i * 1.6) * 5 + i * 4, 292 - i * 15, 10 + i * 4, 7 + i * 2.4,
      'rgba(255,255,255,0.55)');
  }
  // Station clock (difference: the time).
  circ(c, 300, 330, 30, '#f7efdd');
  c.beginPath(); c.arc(300, 330, 30, 0, Math.PI * 2);
  c.strokeStyle = '#3a2c20'; c.lineWidth = 6; c.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = i * Math.PI / 6;
    line(c, 300 + Math.cos(a) * 21, 330 + Math.sin(a) * 21,
      300 + Math.cos(a) * 25, 330 + Math.sin(a) * 25, '#3a2c20', 2.4);
  }
  const sHour = alt('station-clock') ? 2.6 : -1.1;
  const sMin = alt('station-clock') ? -2.8 : 0.4;
  line(c, 300, 330, 300 + Math.cos(sHour) * 14, 330 + Math.sin(sHour) * 14, '#3a2c20', 4.4);
  line(c, 300, 330, 300 + Math.cos(sMin) * 20, 330 + Math.sin(sMin) * 20, '#c94f42', 3.2);
  circ(c, 300, 330, 3.6, '#3a2c20');
  litWindow(c, 216, 392, 38, 50, true, '#4a3423');
  litWindow(c, 346, 392, 38, 50, true, '#4a3423');
  rr(c, 278, 446, 44, 82, 6); c.fillStyle = '#31517d'; c.fill();
  rr(c, 286, 456, 28, 34, 4); gradV(c, 286, 456, 28, 34, [[0, '#ffe3a1'], [1, '#f5a94b']]);
  circ(c, 314, 500, 4, '#ffd166');
  // Banner (difference: the word).
  rr(c, 222, 408, 156, 40, 6); c.fillStyle = '#c94f42'; c.fill();
  rr(c, 222, 408, 156, 40, 6); c.strokeStyle = '#f7efdd'; c.lineWidth = 3; c.stroke();
  txt(c, alt('banner') ? 'SKI LOFT' : 'SKI LIFT', 300, 429, 25, '#f7efdd');
  // Side cabin with the window cat (difference).
  gradV(c, 420, 372, 104, 140, [[0, '#8a5f42'], [1, '#6b4630']]);
  poly(c, [[412, 376], [472, 330], [532, 376]], '#4a3423');
  poly(c, [[412, 376], [472, 330], [532, 376], [532, 386], [412, 386]], '#f4f9ff');
  litWindow(c, 434, 352, 76, 68, true, '#4a3423');
  if (!alt('window-cat')) {
    ell(c, 472, 408, 17, 13, '#3a3f52');
    circ(c, 472, 388, 11, '#3a3f52');
    poly(c, [[463, 381], [465, 369], [471, 379]], '#3a3f52');
    poly(c, [[481, 381], [479, 369], [473, 379]], '#3a3f52');
    circ(c, 468, 387, 1.9, '#ffd166');
    circ(c, 476, 387, 1.9, '#ffd166');
  } else {
    plantPot(c, 472, 420, 0.72);
  }
  rr(c, 452, 446, 40, 66, 5); c.fillStyle = '#256b6b'; c.fill();
  circ(c, 484, 482, 3.6, '#ffd166');
  // Platform, queue of skiers, sled and crates.
  box(c, 176, 526, 352, 12, '#8a6a4e');
  for (let i = 0; i < 12; i += 1) box(c, 184 + i * 29, 526, 3, 12, 'rgba(60,40,25,0.5)');
  const coatCols = ['#e4574d', '#2e7f86', '#e0a458', '#5b7fb8'];
  for (let i = 0; i < 4; i += 1) {
    const x = 216 + i * 34;
    const bob = Math.sin(t * 2 + i * 1.8) * 1.6;
    shadow(c, x, 528, 15, 5);
    poly(c, [[x - 11, 526], [x - 8, 482 + bob], [x + 8, 482 + bob], [x + 11, 526]], coatCols[i]);
    circ(c, x, 470 + bob, 9.5, '#f2c49b');
    poly(c, [[x - 10, 466 + bob], [x + 10, 466 + bob], [x + 6, 454 + bob], [x - 6, 454 + bob]], coatCols[(i + 1) % 4]);
    circ(c, x, 452 + bob, 4, '#ffffff');
    line(c, x + 12, 492 + bob, x + 16, 526, '#8a93a3', 3);
  }
  rr(c, 540, 500, 44, 34, 4); c.fillStyle = '#9a6b44'; c.fill();
  line(c, 544, 504, 580, 530, 'rgba(70,45,25,0.55)', 4);
  // Ski rack (difference: one pair missing).
  line(c, 92, 528, 92, 442, '#5a4632', 6);
  line(c, 176, 528, 176, 442, '#5a4632', 6);
  line(c, 84, 452, 184, 452, '#5a4632', 6);
  const skiCols = ['#e4574d', '#ffd166', '#2e7f86'];
  const pairs = alt('skis') ? 2 : 3;
  for (let i = 0; i < pairs; i += 1) {
    const x = 106 + i * 30;
    line(c, x, 528, x + 8, 438, skiCols[i], 6);
    line(c, x + 11, 528, x + 19, 438, skiCols[i], 6);
    poly(c, [[x + 5, 440], [x + 12, 440], [x + 8, 428]], skiCols[i]);
    poly(c, [[x + 16, 440], [x + 23, 440], [x + 19, 428]], skiCols[i]);
  }
  // Tall pine with a star (difference: star lit or gone).
  pineTree(c, 84, 470, 218, '#1f5c46', true);
  if (!alt('pine-star')) {
    glow(c, 84, 300, 40, 'rgba(255,220,130,0.55)');
    c.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 ? 8 : 19;
      const px = 84 + Math.cos(a) * r;
      const py = 300 + Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    c.fillStyle = '#ffd166';
    c.fill();
  }
  pineTree(c, 560, 500, 150, '#245c48', true);
  pineTree(c, 36, 540, 130, '#1f5c46', true);
  // Snowman (difference: the scarf).
  shadow(c, 512, 548, 40, 9);
  circ(c, 512, 522, 27, '#ffffff');
  circ(c, 512, 482, 20, '#ffffff');
  circ(c, 512, 450, 14.5, '#ffffff');
  circ(c, 507, 447, 2.2, '#232a3d');
  circ(c, 517, 447, 2.2, '#232a3d');
  poly(c, [[512, 451], [532, 455], [512, 457]], '#ff8a4d');
  circ(c, 512, 480, 3, '#232a3d');
  circ(c, 512, 494, 3, '#232a3d');
  line(c, 494, 476, 468, 452, '#7a5a3a', 4.4);
  line(c, 530, 476, 554, 458, '#7a5a3a', 4.4);
  if (!alt('snowman')) {
    rr(c, 496, 460, 32, 11, 5); c.fillStyle = '#e4574d'; c.fill();
    rr(c, 518, 468, 11, 30, 4); c.fill();
    box(c, 518, 490, 11, 4, '#f7efdd');
  }
  poly(c, [[496, 440], [528, 440], [520, 420], [504, 420]], '#31517d');
  box(c, 492, 438, 40, 6, '#31517d');
  // Platform lamp (difference: lamp colour).
  lampPost(c, 548, 540, 420, alt('lamp-pair') ? '#8fd0ff' : '#ffd98a',
    alt('lamp-pair') ? 'rgba(143,208,255,0.4)' : 'rgba(255,205,110,0.4)');
  // Signpost and falling snow.
  line(c, 150, 580, 150, 520, '#5a4632', 6);
  poly(c, [[128, 528], [182, 528], [194, 538], [182, 548], [128, 548]], '#2e7f86');
  txt(c, 'SUMMIT', 158, 539, 12.5, '#f7efdd');
  c.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 130; i += 1) {
    const x = (hash(i * 13 + 1) * 620 + Math.sin(t + i) * 12 + t * 18) % 620 - 10;
    const y = (hash(i * 13 + 2) * 620 + t * (36 + hash(i) * 40)) % 620 - 10;
    circ(c, x, y, 1.6 + hash(i * 13 + 3) * 2.4, 'rgba(255,255,255,0.9)');
  }
}

// ------------------------------------------------------------------ bakery
function loaf(c, x, y, s, colour = '#d99a55') {
  ell(c, x, y, 30 * s, 17 * s, colour);
  ell(c, x, y - 5 * s, 26 * s, 13 * s, '#eab877');
  for (let i = 0; i < 3; i += 1) {
    line(c, x - 14 * s + i * 14 * s, y - 13 * s, x - 6 * s + i * 14 * s, y - 5 * s,
      'rgba(255,240,210,0.85)', 3.4 * s);
  }
}
function jar(c, x, y, s, fill, lid = '#c94f42') {
  rr(c, x - 17 * s, y - 34 * s, 34 * s, 38 * s, 7 * s);
  c.fillStyle = 'rgba(235,245,250,0.85)';
  c.fill();
  rr(c, x - 14 * s, y - 26 * s, 28 * s, 27 * s, 5 * s);
  c.fillStyle = fill;
  c.fill();
  rr(c, x - 18 * s, y - 42 * s, 36 * s, 10 * s, 4 * s);
  c.fillStyle = lid;
  c.fill();
  ell(c, x, y - 12 * s, 10 * s, 8 * s, '#f7efdd');
  circ(c, x, y - 12 * s, 3.4 * s, fill);
}
function paintBakery(c, alt, t) {
  gradV(c, 0, 0, 600, 600, [[0, '#5e3a3a'], [0.55, '#7a4a3e'], [1, '#4a2e2c']]);
  // Wall tiles.
  for (let row = 0; row < 9; row += 1) {
    for (let col = 0; col < 12; col += 1) {
      const x = col * 52 + (row % 2) * 26 - 26;
      const y = 24 + row * 52;
      rr(c, x + 2, y + 2, 48, 48, 5);
      c.fillStyle = (row + col) % 2 ? 'rgba(255,225,190,0.07)' : 'rgba(0,0,0,0.08)';
      c.fill();
    }
  }
  // Floor boards and rug.
  gradV(c, 0, 512, 600, 88, [[0, '#8a5f42'], [1, '#5e3f2a']]);
  for (let i = 0; i < 12; i += 1) line(c, i * 54, 512, i * 54 - 18, 600, 'rgba(50,30,18,0.5)', 3);
  ell(c, 300, 566, 190, 26, '#a84a4a');
  ell(c, 300, 566, 158, 19, '#c96a5a');
  ell(c, 300, 566, 120, 13, '#e0a458');
  // Bunting across the top (difference: one flag).
  bunting(c, 8, 40, 300, 66, 40, ['#ff8fa3', '#ffd166', '#7be0c3', '#f7efdd'], 8);
  bunting(c, 300, 66, 592, 40, 40, ['#ffd166', '#7be0c3', '#ff8fa3', '#f7efdd'], 8,
    alt('bunting') ? 2 : -1, '#5b7fb8');
  // Hanging lamps.
  for (const lx of [150, 330, 510]) {
    line(c, lx, 0, lx, 74, '#2c1e1c', 3.4);
    glow(c, lx, 104, 66, 'rgba(255,215,140,0.42)');
    poly(c, [[lx - 30, 104], [lx + 30, 104], [lx + 14, 72], [lx - 14, 72]], '#2e6b6b');
    circ(c, lx, 106, 7, '#ffe9b0');
  }
  // Menu board (difference: a price).
  shadow(c, 116, 238, 62, 9);
  rr(c, 52, 104, 128, 130, 8); c.fillStyle = '#2c3436'; c.fill();
  rr(c, 52, 104, 128, 130, 8); c.strokeStyle = '#a87e56'; c.lineWidth = 6; c.stroke();
  txt(c, 'TODAY', 116, 128, 19, '#ffd166', 'center', DISPLAY_FONT);
  line(c, 72, 142, 160, 142, 'rgba(247,239,221,0.5)', 2);
  txt(c, alt('menu') ? 'RYE . . . 6' : 'RYE . . . 4', 116, 162, 17, '#f7efdd');
  txt(c, 'SOUR . . 5', 116, 188, 17, '#f7efdd');
  txt(c, 'BUN . . . 3', 116, 214, 17, '#f7efdd');
  // Window with dawn outside.
  rr(c, 196, 104, 104, 118, 8); c.fillStyle = '#4a3423'; c.fill();
  gradV(c, 204, 112, 88, 102, [[0, '#2b3a63'], [0.7, '#b86a7a'], [1, '#f2b33d']]);
  circ(c, 262, 140, 13, '#f7e8c3');
  poly(c, [[204, 214], [238, 172], [268, 214]], '#3a3350');
  poly(c, [[246, 214], [276, 182], [292, 214]], '#2c2745');
  line(c, 248, 112, 248, 214, '#4a3423', 5);
  line(c, 204, 163, 292, 163, '#4a3423', 5);
  plantPot(c, 226, 214, 0.55);
  // Shelves of loaves (difference: one loaf missing from the top shelf).
  for (const sy of [252, 332]) {
    box(c, 208, sy, 252, 10, '#6b4630');
    box(c, 208, sy, 252, 3, '#8a5f42');
    poly(c, [[224, sy + 10], [240, sy + 10], [224, sy + 30]], '#4a3423');
    poly(c, [[428, sy + 10], [444, sy + 10], [444, sy + 30]], '#4a3423');
  }
  loaf(c, 252, 232, 0.95);
  if (!alt('loaves')) loaf(c, 330, 228, 1.05, '#c9853f');
  else {
    // A dusting of flour where the loaf sat.
    ell(c, 330, 244, 30, 7, 'rgba(255,248,235,0.75)');
    speckle(c, 302, 232, 56, 14, 22, 'rgba(255,248,235,0.8)', 1601, 2);
  }
  loaf(c, 408, 232, 0.95, '#e0aa60');
  for (let i = 0; i < 3; i += 1) loaf(c, 254 + i * 66, 314, 0.82, i % 2 ? '#d99a55' : '#c9853f');
  // Jars row, with the jam jar (difference: flavour colour).
  box(c, 52, 372, 196, 10, '#6b4630');
  jar(c, 84, 368, 0.95, '#e0a458', '#2e7f86');
  jar(c, 140, 368, 0.95, '#7ba05b', '#e0a458');
  jar(c, 196, 368, 1.05, alt('jar') ? '#57b877' : '#d94f6b', '#f2c94c');
  // Wheat sheaf in a vase.
  poly(c, [[66, 512], [94, 512], [88, 462], [72, 462]], '#2e7f86');
  for (let i = 0; i < 7; i += 1) {
    const a = -Math.PI / 2 + (i - 3) * 0.22;
    const ex = 80 + Math.cos(a) * 62;
    const ey = 462 + Math.sin(a) * 62;
    line(c, 80, 466, ex, ey, '#d9a84e', 3);
    ell(c, ex, ey, 6, 13, '#e8c476', a + Math.PI / 2);
  }
  // Pretzel sign (difference: the salt).
  line(c, 516, 96, 516, 118, '#2c1e1c', 4);
  glow(c, 516, 168, 62, 'rgba(255,205,130,0.35)');
  c.beginPath();
  c.arc(516, 168, 40, 0, Math.PI * 2);
  c.strokeStyle = '#b5763a';
  c.lineWidth = 17;
  c.stroke();
  c.beginPath();
  c.arc(492, 188, 19, 0, Math.PI * 2);
  c.strokeStyle = '#c9853f';
  c.lineWidth = 13;
  c.stroke();
  c.beginPath();
  c.arc(540, 188, 19, 0, Math.PI * 2);
  c.stroke();
  line(c, 492, 150, 540, 192, '#b5763a', 12);
  line(c, 540, 150, 492, 192, '#c9853f', 12);
  if (!alt('pretzel')) {
    for (let i = 0; i < 16; i += 1) {
      const a = hash(i * 7 + 1) * Math.PI * 2;
      circ(c, 516 + Math.cos(a) * 40, 168 + Math.sin(a) * 40, 2.6, '#ffffff');
    }
    for (let i = 0; i < 7; i += 1) {
      circ(c, 496 + i * 7, 158 + i * 5, 2.4, '#ffffff');
    }
  }
  // The oven (difference: fire bright or low).
  shadow(c, 500, 514, 74, 11);
  rr(c, 428, 282, 150, 230, 14); c.fillStyle = '#6b4a44'; c.fill();
  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      rr(c, 436 + col * 36 + (row % 2) * 18 - 9, 292 + row * 27, 32, 22, 4);
      c.fillStyle = (row + col) % 2 ? 'rgba(255,210,180,0.10)' : 'rgba(0,0,0,0.12)';
      c.fill();
    }
  }
  box(c, 420, 270, 166, 16, '#4a3423');
  c.beginPath();
  c.arc(503, 386, 56, Math.PI, 0);
  c.lineTo(559, 452);
  c.lineTo(447, 452);
  c.closePath();
  c.fillStyle = '#2c1a16';
  c.fill();
  c.beginPath();
  c.arc(503, 386, 56, Math.PI, 0);
  c.lineTo(559, 452);
  c.lineTo(447, 452);
  c.closePath();
  c.strokeStyle = '#a87e56';
  c.lineWidth = 7;
  c.stroke();
  if (!alt('oven-glow')) {
    glow(c, 503, 410, 74, 'rgba(255,150,70,0.55)');
    for (let i = 0; i < 5; i += 1) {
      const fx = 466 + i * 19;
      const fh = 44 + Math.sin(t * 6 + i * 1.9) * 9;
      poly(c, [[fx - 11, 448], [fx, 448 - fh], [fx + 11, 448]], i % 2 ? '#ff8a4d' : '#ffb35c');
      poly(c, [[fx - 6, 448], [fx, 448 - fh * 0.6], [fx + 6, 448]], '#ffd166');
    }
    loaf(c, 478, 436, 0.62, '#eab877');
    loaf(c, 530, 436, 0.62, '#eab877');
  } else {
    glow(c, 503, 430, 40, 'rgba(255,120,60,0.28)');
    for (let i = 0; i < 9; i += 1) {
      circ(c, 462 + hash(i * 11 + 1) * 82, 438 - hash(i * 11 + 2) * 10, 5.5,
        i % 3 ? '#5a3a34' : '#ff8a4d');
    }
    loaf(c, 503, 428, 0.7, '#a87a4e');
  }
  line(c, 452, 452, 452, 486, '#8a93a3', 5);
  circ(c, 452, 492, 8, '#8a93a3');
  txt(c, 'HOT', 503, 306, 15, '#ffd166');
  // Counter with cake dome, croissants and the scale (difference: needle).
  shadow(c, 300, 540, 220, 13);
  rr(c, 128, 470, 344, 66, 8); c.fillStyle = '#7a4a34'; c.fill();
  box(c, 118, 458, 364, 16, '#a87e56');
  box(c, 118, 458, 364, 5, '#c49a6a');
  for (let i = 0; i < 4; i += 1) {
    rr(c, 146 + i * 82, 486, 62, 38, 5);
    c.strokeStyle = 'rgba(40,22,14,0.55)';
    c.lineWidth = 3;
    c.stroke();
  }
  // Cake under glass.
  ell(c, 176, 458, 44, 8, '#e8dcc4');
  rr(c, 144, 424, 64, 32, 6); c.fillStyle = '#f2c4ce'; c.fill();
  box(c, 144, 436, 64, 6, '#ffffff');
  for (let i = 0; i < 5; i += 1) circ(c, 154 + i * 12, 422, 5.5, '#d94f6b');
  c.beginPath();
  c.arc(176, 458, 46, Math.PI, 0);
  c.closePath();
  c.fillStyle = 'rgba(220,240,250,0.28)';
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.65)';
  c.lineWidth = 2.6;
  c.stroke();
  circ(c, 176, 408, 5, '#c49a4a');
  // Croissant tray.
  ell(c, 292, 460, 52, 9, '#c8d2e8');
  for (let i = 0; i < 4; i += 1) {
    const x = 258 + i * 24;
    c.beginPath();
    c.arc(x, 448, 13, Math.PI * 0.15, Math.PI * 0.95);
    c.strokeStyle = '#d99a55';
    c.lineWidth = 10;
    c.lineCap = 'round';
    c.stroke();
  }
  // Brass scale (difference: where the needle rests).
  line(c, 392, 458, 392, 408, '#c49a4a', 6);
  ell(c, 392, 460, 24, 6, '#96702e');
  circ(c, 392, 452, 21, '#f7efdd');
  c.beginPath(); c.arc(392, 452, 21, 0, Math.PI * 2);
  c.strokeStyle = '#96702e'; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 7; i += 1) {
    const a = Math.PI * 0.8 + i * Math.PI * 1.4 / 6;
    line(c, 392 + Math.cos(a) * 15, 452 + Math.sin(a) * 15,
      392 + Math.cos(a) * 19, 452 + Math.sin(a) * 19, '#7a5a24', 2);
  }
  const needleA = alt('scale') ? -0.35 : -2.5;
  line(c, 392, 452, 392 + Math.cos(needleA) * 16, 452 + Math.sin(needleA) * 16, '#c94f42', 3.4);
  circ(c, 392, 452, 3.4, '#7a5a24');
  line(c, 352, 408, 432, 408, '#c49a4a', 5);
  line(c, 356, 408, 344, 428, '#c49a4a', 2.6);
  line(c, 356, 408, 368, 428, '#c49a4a', 2.6);
  ell(c, 356, 430, 19, 6, '#c49a4a');
  loaf(c, 356, 420, 0.55);
  line(c, 428, 408, 416, 428, '#c49a4a', 2.6);
  line(c, 428, 408, 440, 428, '#c49a4a', 2.6);
  ell(c, 428, 430, 19, 6, '#c49a4a');
  circ(c, 428, 420, 9, '#8a93a3');
  // Flour sacks and rolling pin.
  for (const [x, s] of [[540, 1], [496, 0.8]]) {
    rr(c, x - 26 * s, 512 - 52 * s, 52 * s, 54 * s, 12 * s);
    c.fillStyle = '#e8dcc4';
    c.fill();
    box(c, x - 26 * s, 512 - 52 * s, 52 * s, 10 * s, '#c9b28c');
    txt(c, 'FLOUR', x, 512 - 24 * s, 13 * s, '#8a6a4e');
  }
  line(c, 140, 452, 196, 452, '#d9b98a', 13);
  line(c, 128, 452, 142, 452, '#8a5f42', 7);
  line(c, 194, 452, 208, 452, '#8a5f42', 7);
  // Stool (difference: cushion colour).
  shadow(c, 250, 556, 40, 8);
  line(c, 228, 556, 238, 512, '#5a4030', 7);
  line(c, 272, 556, 262, 512, '#5a4030', 7);
  line(c, 232, 540, 268, 540, '#5a4030', 5);
  ell(c, 250, 508, 38, 14, alt('stool') ? '#2e8a8a' : '#e4574d');
  ell(c, 250, 503, 34, 11, alt('stool') ? '#3aa3a3' : '#ff7a66');
  circ(c, 250, 502, 4, '#f7efdd');
  // Bakery cat (difference: asleep or awake) on its cushion.
  ell(c, 96, 534, 48, 15, '#5b7fb8');
  ell(c, 96, 530, 42, 12, '#7b9cc8');
  if (!alt('cat-bakery')) {
    ell(c, 96, 516, 34, 17, '#e0a458');
    circ(c, 122, 508, 14, '#e8b06a');
    poly(c, [[112, 499], [114, 486], [121, 497]], '#e0a458');
    poly(c, [[128, 497], [134, 486], [136, 500]], '#e0a458');
    line(c, 116, 509, 121, 509, '#5a4030', 2.2);
    line(c, 126, 509, 131, 509, '#5a4030', 2.2);
    c.beginPath();
    c.arc(70, 522, 17, Math.PI * 0.4, Math.PI * 1.5);
    c.strokeStyle = '#e0a458'; c.lineWidth = 8; c.lineCap = 'round'; c.stroke();
    txt(c, 'z', 146, 484 - Math.sin(t * 1.6) * 4, 19, '#f7efdd', 'center', DISPLAY_FONT);
    txt(c, 'z', 160, 466 - Math.sin(t * 1.6 + 1) * 4, 14, '#f7efdd', 'center', DISPLAY_FONT);
  } else {
    sittingCat(c, 96, 532, 1.0, '#e0a458', true);
  }
  // Steam curls over the counter.
  for (let i = 0; i < 4; i += 1) {
    const x = 258 + i * 26;
    c.beginPath();
    c.moveTo(x, 428);
    c.quadraticCurveTo(x + Math.sin(t * 2 + i * 2) * 8, 408, x, 390);
    c.strokeStyle = 'rgba(255,245,230,0.5)';
    c.lineWidth = 3.4;
    c.lineCap = 'round';
    c.stroke();
  }
}

// -------------------------------------------------------------------- dome
function paintDome(c, alt, t) {
  gradV(c, 0, 0, 600, 600, [[0, '#bfe3d8'], [0.5, '#e6f2d8'], [1, '#cfe0b8']]);
  circ(c, 512, 72, 30, '#fff3cf');
  glow(c, 512, 72, 80, 'rgba(255,243,207,0.55)');
  // Glass dome arcs and ribs.
  for (let i = 0; i < 5; i += 1) {
    c.beginPath();
    c.arc(300, 470, 296 - i * 52, Math.PI, 0);
    c.strokeStyle = `rgba(90,140,150,${0.5 - i * 0.07})`;
    c.lineWidth = 3.4;
    c.stroke();
  }
  for (let i = 0; i < 9; i += 1) {
    const a = Math.PI + i * Math.PI / 8;
    line(c, 300, 470, 300 + Math.cos(a) * 296, 470 + Math.sin(a) * 296,
      'rgba(90,140,150,0.38)', 3);
  }
  poly(c, [[70, 470], [250, 60], [330, 60], [170, 470]], 'rgba(255,255,255,0.13)');
  // Distant tree line inside the glass.
  for (let i = 0; i < 13; i += 1) {
    const x = 16 + i * 48;
    circ(c, x, 408 - hash(i * 7) * 36, 34 + hash(i * 7 + 1) * 18,
      i % 2 ? 'rgba(90,150,100,0.55)' : 'rgba(70,130,90,0.55)');
  }
  // Ground, paths and flower beds.
  gradV(c, 0, 428, 600, 172, [[0, '#7ab86b'], [1, '#4a8a52']]);
  speckle(c, 0, 436, 600, 156, 300, 'rgba(30,90,45,0.35)', 1701, 2.6);
  speckle(c, 0, 436, 600, 156, 150, 'rgba(230,255,210,0.30)', 1801, 2);
  poly(c, [[262, 600], [292, 486], [308, 486], [344, 600]], '#e3d3ae');
  poly(c, [[0, 540], [238, 500], [252, 516], [0, 574]], '#e3d3ae');
  poly(c, [[600, 540], [362, 500], [348, 516], [600, 574]], '#e3d3ae');
  speckle(c, 250, 490, 100, 106, 60, 'rgba(150,125,90,0.5)', 1901, 2.4);
  const bedCols = ['#ff8fa3', '#ffd166', '#c77dff', '#ffffff', '#ff6b57'];
  for (let i = 0; i < 64; i += 1) {
    const x = 14 + hash(i * 29 + 1) * 572;
    const y = 470 + hash(i * 29 + 2) * 118;
    if (Math.abs(x - 300) < 74 && y > 440) continue;
    circ(c, x, y, 3.6, bedCols[i % 5]);
    circ(c, x, y, 1.5, '#fff8e0');
  }
  // Big tree, left of centre.
  shadow(c, 150, 486, 86, 13);
  c.beginPath();
  c.moveTo(138, 486);
  c.quadraticCurveTo(146, 380, 128, 300);
  c.lineTo(150, 296);
  c.quadraticCurveTo(162, 384, 168, 486);
  c.closePath();
  c.fillStyle = '#6b4a34';
  c.fill();
  line(c, 148, 340, 92, 268, '#6b4a34', 13);
  line(c, 150, 322, 222, 252, '#6b4a34', 11);
  line(c, 146, 300, 150, 216, '#6b4a34', 10);
  for (let i = 0; i < 26; i += 1) {
    const a = hash(i * 17 + 1) * Math.PI * 2;
    const r = 26 + hash(i * 17 + 2) * 78;
    circ(c, 150 + Math.cos(a) * r * 1.15, 238 + Math.sin(a) * r * 0.78,
      26 + hash(i * 17 + 3) * 22, i % 3 ? '#3f9e63' : '#57b877');
  }
  for (let i = 0; i < 18; i += 1) {
    circ(c, 76 + hash(i * 19 + 1) * 170, 176 + hash(i * 19 + 2) * 120, 5,
      i % 2 ? '#ff8fa3' : '#ffd166');
  }
  // Hanging plants from the ribs.
  for (const [hx, hy] of [[120, 150], [470, 120], [380, 84]]) {
    line(c, hx, hy - 60, hx, hy, 'rgba(90,120,90,0.8)', 2.6);
    ell(c, hx, hy + 8, 24, 14, '#c96f4a');
    for (let i = 0; i < 8; i += 1) {
      const a = Math.PI * (0.15 + i * 0.1);
      line(c, hx, hy + 6, hx + Math.cos(a) * 30, hy + 6 + Math.sin(a) * 44, '#3f9e63', 4);
      ell(c, hx + Math.cos(a) * 30, hy + 10 + Math.sin(a) * 44, 8, 4.6, '#57b877', a);
    }
  }
  // Hanging lantern (difference: lit or dim).
  line(c, 300, 36, 300, 92, 'rgba(70,90,80,0.9)', 3.4);
  if (!alt('lantern')) glow(c, 300, 122, 66, 'rgba(255,220,140,0.55)');
  rr(c, 276, 94, 48, 56, 12);
  c.fillStyle = alt('lantern') ? '#8a9a8e' : '#ffd98a';
  c.fill();
  for (let i = 0; i < 4; i += 1) line(c, 276, 106 + i * 12, 324, 106 + i * 12, 'rgba(120,90,40,0.55)', 2.6);
  box(c, 272, 88, 56, 9, '#4a5a4e');
  box(c, 284, 150, 32, 7, '#4a5a4e');
  line(c, 300, 157, 300, 176, '#c94f42', 4);
  circ(c, 300, 180, 5, '#c94f42');
  // Butterfly (difference: wing colour).
  const bx = 140 + Math.sin(t * 1.7) * 9;
  const by = 190 + Math.cos(t * 2.3) * 7;
  const flap = 0.55 + Math.abs(Math.sin(t * 9)) * 0.45;
  const wing = alt('butterfly') ? '#5b8fe0' : '#ff9e4d';
  ell(c, bx - 17 * flap, by - 8, 18 * flap, 12, wing, -0.5);
  ell(c, bx + 17 * flap, by - 8, 18 * flap, 12, wing, 0.5);
  ell(c, bx - 13 * flap, by + 9, 13 * flap, 9, wing, 0.5);
  ell(c, bx + 13 * flap, by + 9, 13 * flap, 9, wing, -0.5);
  ell(c, bx, by, 4.4, 15, '#3a2c20');
  circ(c, bx, by - 16, 5, '#3a2c20');
  line(c, bx, by - 19, bx - 11, by - 30, '#3a2c20', 2);
  line(c, bx, by - 19, bx + 11, by - 30, '#3a2c20', 2);
  circ(c, bx - 18 * flap, by - 10, 4, 'rgba(255,255,255,0.8)');
  circ(c, bx + 18 * flap, by - 10, 4, 'rgba(255,255,255,0.8)');
  // Little bird on the right branch (difference: present or gone).
  line(c, 372, 196, 486, 150, '#6b4a34', 10);
  line(c, 448, 166, 486, 118, '#6b4a34', 7);
  for (let i = 0; i < 10; i += 1) {
    circ(c, 440 + hash(i * 13 + 1) * 110, 104 + hash(i * 13 + 2) * 62,
      20 + hash(i * 13 + 3) * 16, i % 2 ? '#3f9e63' : '#57b877');
  }
  if (!alt('bird')) {
    const bob = Math.sin(t * 3) * 2;
    ell(c, 430, 140 + bob, 17, 13, '#5b8fe0', -0.3);
    circ(c, 444, 128 + bob, 10, '#7ba8e8');
    ell(c, 428, 146 + bob, 11, 8, '#f7efdd', -0.3);
    poly(c, [[452, 128 + bob], [464, 132 + bob], [452, 136 + bob]], '#f2b33d');
    circ(c, 447, 126 + bob, 2.2, '#14161f');
    poly(c, [[416, 146 + bob], [398, 158 + bob], [414, 156 + bob]], '#31517d');
    line(c, 430, 152 + bob, 430, 162, '#e0a458', 3);
    line(c, 438, 152 + bob, 438, 160, '#e0a458', 3);
  }
  // Fern bed (difference: the extra frond).
  shadow(c, 220, 372, 58, 10);
  const fronds = alt('fern') ? 11 : 8;
  for (let i = 0; i < fronds; i += 1) {
    const a = -Math.PI / 2 + (i - (fronds - 1) / 2) * 0.3;
    const len = 62 + hash(i * 7 + 3) * 26;
    const ex = 220 + Math.cos(a) * len;
    const ey = 368 + Math.sin(a) * len;
    c.beginPath();
    c.moveTo(220, 368);
    c.quadraticCurveTo(220 + Math.cos(a) * len * 0.55, 368 + Math.sin(a) * len * 0.7, ex, ey + 12);
    c.strokeStyle = i % 2 ? '#2e8a52' : '#3f9e63';
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.stroke();
    for (let j = 1; j < 6; j += 1) {
      const u = j / 6;
      const px = 220 + Math.cos(a) * len * u;
      const py = 368 + Math.sin(a) * len * u + u * u * 12;
      ell(c, px, py, 10 * (1 - u * 0.55), 4.4, '#57b877', a + 0.7);
      ell(c, px, py, 10 * (1 - u * 0.55), 4.4, '#57b877', a - 0.7);
    }
  }
  // Orchid stand (difference: bloom colour).
  shadow(c, 468, 372, 46, 9);
  line(c, 444, 372, 456, 318, '#6b4a34', 6);
  line(c, 492, 372, 480, 318, '#6b4a34', 6);
  box(c, 436, 312, 64, 9, '#8a5f42');
  plantPot(c, 468, 314, 0.9, '#2e8a52', '#5b7fb8');
  const bloom = alt('orchid') ? '#ff6b9d' : '#f7f2fa';
  for (const [ox, oy] of [[446, 268], [468, 252], [490, 268], [457, 286], [480, 288]]) {
    line(c, 468, 292, ox, oy + 8, '#2e8a52', 3);
    for (let p = 0; p < 5; p += 1) {
      const a = p * Math.PI * 2 / 5 - Math.PI / 2;
      ell(c, ox + Math.cos(a) * 9, oy + Math.sin(a) * 9, 9, 6, bloom, a);
    }
    circ(c, ox, oy, 4.4, '#ffd166');
  }
  // Plant label sign (difference: the word).
  line(c, 84, 432, 84, 398, '#6b4a34', 6);
  rr(c, 44, 362, 80, 38, 6); c.fillStyle = '#f7efdd'; c.fill();
  rr(c, 44, 362, 80, 38, 6); c.strokeStyle = '#6b4a34'; c.lineWidth = 3; c.stroke();
  txt(c, alt('sign-dome') ? 'PALM' : 'FERN', 84, 377, 17, '#2e6b45');
  txt(c, 'No. 12', 84, 392, 11.5, '#8a6a4e');
  // Bench with a book (difference: book there or gone).
  shadow(c, 168, 536, 84, 10);
  for (let i = 0; i < 3; i += 1) box(c, 96, 462 + i * 17, 144, 11, '#8a5f42');
  box(c, 96, 508, 144, 12, '#a87e56');
  box(c, 104, 520, 10, 20, '#4a3423');
  box(c, 222, 520, 10, 20, '#4a3423');
  line(c, 104, 508, 104, 462, '#4a3423', 7);
  line(c, 232, 508, 232, 462, '#4a3423', 7);
  if (!alt('bench-book')) {
    rr(c, 140, 486, 56, 22, 4); c.fillStyle = '#c94f42'; c.fill();
    rr(c, 146, 490, 44, 14, 3); c.fillStyle = '#f7efdd'; c.fill();
    line(c, 168, 490, 168, 504, '#c9b28c', 2.6);
    for (let i = 0; i < 3; i += 1) {
      line(c, 150, 494 + i * 4, 164, 494 + i * 4, '#a9b4cc', 1.8);
      line(c, 172, 494 + i * 4, 186, 494 + i * 4, '#a9b4cc', 1.8);
    }
  } else {
    ell(c, 168, 502, 24, 6, 'rgba(60,40,25,0.25)');
  }
  plantPot(c, 262, 538, 0.85);
  // Fountain (difference: jet shape).
  shadow(c, 300, 520, 92, 13);
  ell(c, 300, 492, 88, 30, '#b8c4cc');
  ell(c, 300, 486, 80, 25, '#7fc4d8');
  ell(c, 300, 484, 66, 19, '#a8dcea');
  for (let i = 0; i < 5; i += 1) {
    c.beginPath();
    c.ellipse(300, 486, 18 + i * 13 + Math.sin(t * 2.4 + i) * 2, 6 + i * 4, 0, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,0.55)';
    c.lineWidth = 2.2;
    c.stroke();
  }
  rr(c, 288, 420, 24, 58, 8); c.fillStyle = '#9fb2bc'; c.fill();
  ell(c, 300, 422, 34, 12, '#b8c4cc');
  ell(c, 300, 419, 28, 9, '#7fc4d8');
  circ(c, 300, 404, 11, '#9fb2bc');
  c.strokeStyle = 'rgba(210,245,255,0.9)';
  c.lineCap = 'round';
  if (!alt('fountain')) {
    // Tall central jet with falling arcs.
    for (let i = -2; i <= 2; i += 1) {
      c.beginPath();
      c.moveTo(300, 396);
      c.quadraticCurveTo(300 + i * 16, 338, 300 + i * 34, 420);
      c.lineWidth = 3.6 - Math.abs(i) * 0.7;
      c.stroke();
    }
    for (let i = 0; i < 12; i += 1) {
      circ(c, 300 + (hash(i * 7 + 1) - 0.5) * 90, 352 + hash(i * 7 + 2) * 60, 2.6,
        'rgba(230,250,255,0.9)');
    }
  } else {
    // Low wide fan.
    for (let i = -3; i <= 3; i += 1) {
      c.beginPath();
      c.moveTo(300, 400);
      c.quadraticCurveTo(300 + i * 26, 372, 300 + i * 44, 430);
      c.lineWidth = 3.2;
      c.stroke();
    }
    ell(c, 300, 402, 26, 10, 'rgba(230,250,255,0.85)');
  }
  // Koi pond corner with the frog (difference: frog there or gone).
  ell(c, 420, 556, 92, 34, '#7fc4d8');
  ell(c, 420, 552, 80, 27, '#a8dcea');
  ell(c, 380, 548, 20, 9, '#ff9e4d', 0.4);
  ell(c, 452, 562, 17, 8, '#f7efdd', -0.3);
  ell(c, 404, 566, 15, 7, '#ff6b57', 0.2);
  for (const [lx, ly] of [[356, 540], [486, 546], [430, 536]]) {
    ell(c, lx, ly, 17, 8, '#3f9e63');
    poly(c, [[lx, ly], [lx + 17, ly - 4], [lx + 17, ly + 4]], '#a8dcea');
    circ(c, lx - 4, ly - 3, 4, '#ff8fa3');
  }
  if (!alt('frog')) {
    ell(c, 392, 544, 17, 12, '#57b877');
    circ(c, 384, 532, 6.5, '#57b877');
    circ(c, 400, 532, 6.5, '#57b877');
    circ(c, 384, 531, 2.6, '#14161f');
    circ(c, 400, 531, 2.6, '#14161f');
    ell(c, 392, 550, 10, 6, '#d8f2c8');
    c.beginPath();
    c.arc(392, 544, 7, 0.25, Math.PI - 0.25);
    c.strokeStyle = '#2e6b45'; c.lineWidth = 2.4; c.stroke();
  }
  // Terracotta pots (difference: one cracked).
  plantPot(c, 500, 538, 1.05);
  plantPot(c, 548, 530, 0.85, '#2e8a52');
  if (alt('pots')) {
    c.beginPath();
    c.moveTo(492, 512);
    c.lineTo(502, 522);
    c.lineTo(494, 530);
    c.lineTo(506, 538);
    c.strokeStyle = '#4a2c1c';
    c.lineWidth = 3.4;
    c.stroke();
    poly(c, [[514, 538], [532, 538], [524, 526]], '#c96f4a');
    ell(c, 522, 542, 14, 4, '#5a4030');
  }
  // Watering can, stone lantern, mist bands, drifting seeds.
  ell(c, 96, 566, 24, 16, '#2e8a8a');
  line(c, 116, 558, 142, 540, '#2e8a8a', 8);
  circ(c, 146, 538, 7, '#256b6b');
  c.beginPath();
  c.arc(96, 556, 17, Math.PI, 0);
  c.strokeStyle = '#256b6b'; c.lineWidth = 5; c.stroke();
  rr(c, 540, 430, 34, 12, 4); c.fillStyle = '#9fb2bc'; c.fill();
  rr(c, 548, 442, 18, 24, 4); c.fillStyle = '#b8c4cc'; c.fill();
  glow(c, 557, 454, 26, 'rgba(255,220,140,0.45)');
  circ(c, 557, 454, 6, '#ffd98a');
  poly(c, [[532, 432], [582, 432], [557, 410]], '#8a9aa4');
  box(c, 552, 466, 10, 26, '#9fb2bc');
  for (let i = 0; i < 3; i += 1) {
    ell(c, 140 + i * 170 + Math.sin(t * 0.35 + i * 2) * 16, 446 + i * 22, 130, 13,
      'rgba(255,255,255,0.20)');
  }
  for (let i = 0; i < 34; i += 1) {
    const x = (hash(i * 23 + 1) * 620 + t * 14) % 620 - 10;
    const y = 90 + hash(i * 23 + 2) * 380 + Math.sin(t * 1.3 + i) * 9;
    circ(c, x, y, 2.2, 'rgba(255,255,240,0.85)');
  }
}

const PAINTERS = {
  bookshop: paintBookshop,
  observatory: paintObservatory,
  reef: paintReef,
  cablecar: paintCablecar,
  bakery: paintBakery,
  dome: paintDome,
};

/**
 * Paint one picture of a scene. The caller sets the transform so that scene
 * space (600x600) lands where it should; variant 0 is the left picture and
 * variant 1 the right one with its differences flipped.
 */
export function paintScene(c, scene, variant, time) {
  const painter = PAINTERS[scene.id] || paintBookshop;
  c.save();
  c.beginPath();
  c.rect(0, 0, 600, 600);
  c.clip();
  painter(c, (id) => variant === 1, time);
  c.restore();
}
