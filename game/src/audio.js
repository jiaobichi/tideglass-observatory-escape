// Original synthesized sounds (WebAudio, no files): taps, paper, gears, locks, and a win chime.
let ctx = null;
let muted = false;
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }

function tone(freq, at, dur, type = 'sine', gain = 0.12, slideTo = null) {
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
function noise(at, dur, gain = 0.08, freq = 900) {
  const t = ctx.currentTime + at;
  const buffer = ctx.createBuffer(1, Math.max(1, ctx.sampleRate * dur), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const amp = ctx.createGain(); amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t);
}

const SOUNDS = {
  tap: () => tone(220, 0, 0.07, 'triangle', 0.06),
  paper: () => noise(0, 0.22, 0.05, 2400),
  pickup: () => { tone(660, 0, 0.12, 'sine', 0.1); tone(990, 0.08, 0.16, 'sine', 0.09); },
  clink: () => { tone(2093, 0, 0.18, 'triangle', 0.08); tone(2637, 0.05, 0.22, 'triangle', 0.06); },
  gears: () => { for (let i = 0; i < 6; i += 1) noise(i * 0.11, 0.05, 0.07, 500 + i * 160); tone(392, 0.7, 0.3, 'sine', 0.1); },
  tick: () => tone(1400, 0, 0.04, 'square', 0.03),
  beep: () => tone(880, 0, 0.08, 'square', 0.045),
  deny: () => tone(160, 0, 0.28, 'sawtooth', 0.07, 110),
  chime: () => { tone(784, 0, 0.35, 'sine', 0.1); tone(1175, 0.12, 0.45, 'sine', 0.08); },
  unlock: () => { noise(0, 0.09, 0.12, 350); tone(196, 0.02, 0.22, 'triangle', 0.14); tone(1047, 0.16, 0.4, 'sine', 0.1); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.16, 0.55, 'sine', 0.11)),
};

export function playSound(name) {
  if (muted || !SOUNDS[name]) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    SOUNDS[name]();
  } catch { /* sound is decoration; the game plays silently without it */ }
}
