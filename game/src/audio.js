// Sound from bare oscillators: a chime that climbs with your streak, a soft
// thud for a wrong click, a sweep for a hint and a small fanfare at the end
// of a scene. The context is created on the first click or key press, as
// browsers require, and M mutes everything.

let context = null;
let muted = false;

function ensureContext() {
  if (context) {
    if (context.state === 'suspended') context.resume();
    return context;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  context = new AudioCtor();
  return context;
}

function tone(freq, start, length, type = 'sine', gain = 0.16, slideTo = null) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const at = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + length);
  amp.gain.setValueAtTime(0, at);
  amp.gain.linearRampToValueAtTime(gain, at + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

export const sound = {
  unlock() {
    ensureContext();
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  get muted() {
    return muted;
  },
  find(streak) {
    const base = 523 * Math.pow(2, Math.min(streak, 8) / 12);
    tone(base, 0, 0.22, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.3, 'sine', 0.16);
    tone(base * 2, 0.14, 0.38, 'triangle', 0.1);
  },
  wrong() {
    tone(160, 0, 0.22, 'triangle', 0.16, 92);
  },
  warm() {
    tone(330, 0, 0.16, 'sine', 0.1, 392);
  },
  hint() {
    tone(392, 0, 0.34, 'sine', 0.12, 784);
  },
  flip() {
    tone(220, 0, 0.18, 'sawtooth', 0.035, 440);
  },
  click() {
    tone(660, 0, 0.07, 'triangle', 0.08);
  },
  complete() {
    [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.13, 0.5, 'triangle', 0.16));
    tone(1318, 0.56, 0.8, 'sine', 0.14);
  },
};
