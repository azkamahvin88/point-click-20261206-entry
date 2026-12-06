// audio.js — every sound in The Last Lighthouse Keeper, made with
// WebAudio oscillators and noise only. No audio files, no network.
// One job: start the ambience and play one-shot effects.

let ctx = null;
let oceanGain = null;
let oceanStarted = false;
let muted = false;

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

// A looping ocean: brown-ish noise through a lowpass, breathing slowly.
function startOcean() {
  if (oceanStarted || !ctx) return;
  oceanStarted = true;
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  oceanGain = ctx.createGain();
  oceanGain.gain.value = muted ? 0 : 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain);
  lfoGain.connect(oceanGain.gain);
  src.connect(filter);
  filter.connect(oceanGain);
  oceanGain.connect(ctx.destination);
  src.start();
  lfo.start();
}

function tone({ freq, freqEnd, dur, type, vol, delay = 0 }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function initAudio() {
  const c = ensureContext();
  if (c && c.state === 'suspended') c.resume();
  if (c) startOcean();
}

export function setMuted(value) {
  muted = value;
  if (oceanGain && ctx) {
    oceanGain.gain.setTargetAtTime(value ? 0 : 0.05, ctx.currentTime, 0.1);
  }
}

export function playClick() {
  tone({ freq: 660, freqEnd: 520, dur: 0.07, type: 'triangle', vol: 0.12 });
}

export function playPickup() {
  tone({ freq: 880, dur: 0.09, type: 'triangle', vol: 0.14 });
  tone({ freq: 1318, dur: 0.12, type: 'triangle', vol: 0.12, delay: 0.07 });
}

export function playKeyJingle() {
  tone({ freq: 1567, dur: 0.08, type: 'triangle', vol: 0.12 });
  tone({ freq: 2093, dur: 0.1, type: 'triangle', vol: 0.1, delay: 0.06 });
  tone({ freq: 2637, dur: 0.14, type: 'triangle', vol: 0.09, delay: 0.12 });
}

export function playUnlock() {
  tone({ freq: 220, freqEnd: 180, dur: 0.16, type: 'square', vol: 0.06 });
  tone({ freq: 440, dur: 0.1, type: 'triangle', vol: 0.12, delay: 0.14 });
}

export function playGullCry() {
  // Two descending cries, like a gull over the cliff.
  tone({ freq: 1400, freqEnd: 900, dur: 0.22, type: 'sawtooth', vol: 0.05 });
  tone({ freq: 1500, freqEnd: 950, dur: 0.2, type: 'sawtooth', vol: 0.045, delay: 0.28 });
}

export function playSplash() {
  tone({ freq: 300, freqEnd: 90, dur: 0.35, type: 'sine', vol: 0.1 });
}

export function playLampIgnite() {
  tone({ freq: 180, freqEnd: 720, dur: 0.5, type: 'sine', vol: 0.1 });
  tone({ freq: 90, dur: 0.8, type: 'sine', vol: 0.08, delay: 0.1 });
}

export function playShipHorn() {
  // The distant ship answers: a low two-note horn.
  tone({ freq: 196, dur: 0.9, type: 'sawtooth', vol: 0.07 });
  tone({ freq: 147, dur: 1.1, type: 'sawtooth', vol: 0.06, delay: 0.15 });
  tone({ freq: 262, dur: 0.7, type: 'sawtooth', vol: 0.05, delay: 1.1 });
}
