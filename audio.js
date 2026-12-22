// Lightweight Web Audio API sound effects synthesizer (zero audio files required)

import { storage } from './storage.js';

let ctx = null;
let enabled = storage.getSound();

function ensureContext() {
  if (!enabled) return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(freq, duration = 0.08, type = 'sine', gainVal = 0.08, freqEnd = null, delay = 0) {
  const ac = ensureContext();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (freqEnd != null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + duration);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(gainVal, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export const sfx = {
  isEnabled() {
    return enabled;
  },
  setEnabled(val) {
    enabled = Boolean(val);
    storage.setSound(enabled);
    if (enabled) tone(520, 0.07, 'triangle', 0.07, 680);
  },
  click() {
    tone(440, 0.045, 'triangle', 0.05, 360);
  },
  eat() {
    tone(520, 0.08, 'triangle', 0.08, 780);
    tone(780, 0.09, 'sine', 0.06, 980, 0.05);
  },
  bonus() {
    tone(660, 0.08, 'triangle', 0.08, 880);
    tone(880, 0.08, 'triangle', 0.08, 1175, 0.06);
    tone(1175, 0.14, 'sine', 0.07, 1320, 0.12);
  },
  bounce() {
    tone(320, 0.05, 'triangle', 0.055, 240);
  },
  brick(combo = 0) {
    const base = 360 + Math.min(combo, 10) * 45;
    tone(base, 0.065, 'square', 0.04, base * 1.25);
  },
  merge(val = 4) {
    const step = Math.min(12, Math.log2(val || 2));
    const f = 260 + step * 48;
    tone(f, 0.09, 'triangle', 0.065, f * 1.22);
  },
  move() {
    tone(220, 0.035, 'sine', 0.03, 190);
  },
  flip() {
    tone(390, 0.05, 'sine', 0.05, 520);
  },
  match() {
    tone(523.25, 0.09, 'triangle', 0.07, 523.25);
    tone(659.25, 0.13, 'triangle', 0.07, 659.25, 0.08);
  },
  miss() {
    tone(240, 0.11, 'sawtooth', 0.035, 170);
  },
  flag() {
    tone(560, 0.045, 'square', 0.03, 420);
  },
  reveal() {
    tone(320, 0.04, 'sine', 0.035, 420);
  },
  win() {
    tone(523.25, 0.12, 'triangle', 0.08, 523.25, 0);
    tone(659.25, 0.12, 'triangle', 0.08, 659.25, 0.1);
    tone(783.99, 0.14, 'triangle', 0.08, 783.99, 0.2);
    tone(1046.5, 0.28, 'sine', 0.09, 1046.5, 0.3);
  },
  lose() {
    tone(310, 0.14, 'sawtooth', 0.05, 220, 0);
    tone(220, 0.22, 'sawtooth', 0.05, 120, 0.13);
  },
};
