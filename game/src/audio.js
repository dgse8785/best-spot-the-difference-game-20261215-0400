// audio.js — tiny WebAudio synth. No audio files: every sound is a few
// oscillators with envelopes, made on the spot. Browsers require a user
// gesture first, so the context is created lazily on the first click/key.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { type = 'sine', at = 0, dur = 0.16, gain = 0.16, slideTo = null } = {}) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sound = {
  unlock() { ensureContext(); },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  get muted() { return muted; },
  // A bright two-note chime, rising with the streak.
  found(streak = 0) {
    const base = 660 * Math.pow(1.059, Math.min(streak, 8));
    tone(base, { type: 'triangle', dur: 0.14, gain: 0.2 });
    tone(base * 1.5, { type: 'triangle', at: 0.07, dur: 0.22, gain: 0.2 });
    tone(base * 2, { type: 'sine', at: 0.07, dur: 0.18, gain: 0.08 });
  },
  wrong() {
    tone(196, { type: 'square', dur: 0.16, gain: 0.07, slideTo: 147 });
    tone(147, { type: 'square', at: 0.1, dur: 0.2, gain: 0.07, slideTo: 110 });
  },
  hint() {
    tone(880, { type: 'sine', dur: 0.3, gain: 0.12, slideTo: 1318 });
    tone(1318, { type: 'sine', at: 0.16, dur: 0.34, gain: 0.1 });
  },
  tick() {
    tone(1175, { type: 'sine', dur: 0.06, gain: 0.06 });
  },
  levelClear() {
    [523, 659, 784, 1047].forEach((f, i) =>
      tone(f, { type: 'triangle', at: i * 0.11, dur: 0.3, gain: 0.18 }));
  },
  gameClear() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) =>
      tone(f, { type: 'triangle', at: i * 0.13, dur: 0.36, gain: 0.18 }));
  },
  timeUp() {
    [392, 330, 262].forEach((f, i) =>
      tone(f, { type: 'triangle', at: i * 0.16, dur: 0.34, gain: 0.16 }));
  },
  click() {
    tone(740, { type: 'triangle', dur: 0.07, gain: 0.1 });
  },
};
