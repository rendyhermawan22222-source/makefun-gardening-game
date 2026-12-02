// Embergrove — sounds, made with the Web Audio API only (no files).
// A soft plip for planting, a shush for watering, a pop for harvest,
// a chime for coins, and a low buzz for mistakes. Nothing is loaded
// from the network; the mute button silences it all.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

function audio() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type, gain, when = 0) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + when);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + dur + 0.02);
}

function noise(dur, gain, when = 0) {
  const ac = audio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  const g = ac.createGain();
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1200;
  g.gain.value = gain;
  src.buffer = buf;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(ac.currentTime + when);
}

export const sfx = {
  plant() { tone(420, 0.12, 'sine', 0.15); tone(640, 0.1, 'sine', 0.1, 0.06); },
  water() { noise(0.35, 0.12); tone(300, 0.2, 'sine', 0.05); },
  harvest() { tone(520, 0.09, 'triangle', 0.16); tone(780, 0.12, 'triangle', 0.14, 0.07); },
  coin() { tone(880, 0.1, 'sine', 0.14); tone(1320, 0.16, 'sine', 0.12, 0.08); },
  error() { tone(160, 0.18, 'square', 0.06); },
  till() { noise(0.15, 0.1); tone(220, 0.08, 'triangle', 0.08); },
  spray() { noise(0.25, 0.09); },
  weed() { tone(300, 0.1, 'sine', 0.1); tone(200, 0.12, 'sine', 0.08, 0.05); },
  day() { tone(523, 0.12, 'sine', 0.12); tone(659, 0.12, 'sine', 0.12, 0.1); tone(784, 0.2, 'sine', 0.12, 0.2); },
  quest() { tone(660, 0.1, 'sine', 0.14); tone(880, 0.1, 'sine', 0.14, 0.09); tone(1100, 0.18, 'sine', 0.14, 0.18); },
};
