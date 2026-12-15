// Tiny original WebAudio chimes: no files, no network, starts on first tap.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, at, dur, type = "sine", gain = 0.12) {
  const ac = ensure(); if (!ac || muted) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  const t = ac.currentTime + at;
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}
export function chimeFound(streak) {
  const base = 660 + Math.min(streak, 6) * 60;
  tone(base, 0, 0.22, "sine", 0.14);
  tone(base * 1.5, 0.07, 0.3, "sine", 0.11);
  tone(base * 2, 0.14, 0.36, "triangle", 0.07);
}
export function thudWrong() {
  tone(150, 0, 0.18, "triangle", 0.13);
  tone(110, 0.05, 0.22, "triangle", 0.1);
}
export function hintBell() { tone(1180, 0, 0.4, "sine", 0.07); tone(1770, 0.1, 0.45, "sine", 0.05); }
export function fanfare() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.5, "triangle", 0.12));
  tone(1318, 0.56, 0.8, "sine", 0.1);
}
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
