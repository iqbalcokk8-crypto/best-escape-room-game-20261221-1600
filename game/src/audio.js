// audio.js — tiny Web Audio synth: clicks, locks, chimes. No audio files.
let ctx = null;
export let muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}
export function tone(freq, dur = 0.12, type = "sine", gain = 0.08, when = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  const t = c.currentTime + when;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  click: () => tone(660, 0.06, "triangle", 0.05),
  pickup: () => { tone(880, 0.1, "sine", 0.07); tone(1320, 0.14, "sine", 0.06, 0.07); },
  unlock: () => { tone(523, 0.12, "triangle", 0.09); tone(784, 0.16, "triangle", 0.09, 0.1); tone(1046, 0.22, "sine", 0.08, 0.2); },
  wrong: () => tone(160, 0.18, "sawtooth", 0.05),
  door: () => { tone(196, 0.3, "triangle", 0.1); tone(294, 0.35, "triangle", 0.09, 0.15); },
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.3, "sine", 0.09, i * 0.13)),
};
