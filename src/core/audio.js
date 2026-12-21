/**
 * Audio procedural con WebAudio: música ambiental por región y SFX.
 * Sin assets externos. En entornos sin WebAudio (tests/node) no hace nada.
 */

let ctx = null;
let muted = false;
let musicOsc = null;
let musicGain = null;

export function initAudio() {
  if (ctx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  } catch {
    ctx = null;
  }
}

export function setMuted(m) {
  muted = m;
  if (muted) stopMusic();
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type = 'square', vol = 0.05, delay = 0) {
  if (!ctx || muted) return;
  try {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    o.connect(g);
    g.connect(ctx.destination);
    const t = ctx.currentTime + delay;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t);
    o.stop(t + dur);
  } catch {
    /* audio no disponible */
  }
}

export const SFX = {
  jump: () => tone(320, 0.12),
  attack: () => tone(180, 0.08, 'sawtooth'),
  cast: () => tone(440, 0.15, 'sine'),
  hit: () => tone(90, 0.15, 'square', 0.08),
  hurt: () => tone(120, 0.2, 'sawtooth', 0.08),
  pickup: () => {
    tone(520, 0.1);
    tone(780, 0.12, 'square', 0.05, 0.08);
  },
  bench: () => {
    tone(260, 0.2, 'sine');
    tone(390, 0.25, 'sine', 0.05, 0.1);
  },
};

function stopMusic() {
  if (musicOsc) {
    try {
      musicOsc.stop();
    } catch {
      /* ya parado */
    }
    musicOsc = null;
  }
}

const REGION_BASE = {
  'El Umbral': 110,
  Mirallamas: 220,
  'Ciénaga de Nómadas': 98,
  'Archivo de Hilos': 147,
  'Forjas de Khep': 82,
  'Jardín de Esporas': 123,
  'Nido de Tormentas': 165,
  'Corona Vacía': 55,
};

export function playMusicRegion(region) {
  if (!ctx || muted) return;
  stopMusic();
  try {
    const base = REGION_BASE[region] || 110;
    musicOsc = ctx.createOscillator();
    musicGain = ctx.createGain();
    musicOsc.type = 'sine';
    musicOsc.frequency.value = base;
    musicGain.gain.value = 0.02;
    musicOsc.connect(musicGain);
    musicGain.connect(ctx.destination);
    musicOsc.start();
  } catch {
    musicOsc = null;
  }
}
