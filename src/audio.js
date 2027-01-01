
/* =====================================================================
 * LIGHTWEIGHT WEB AUDIO SYNTH (NO EXTERNAL ASSETS)
 * ===================================================================== */
import { profile } from './save.js';

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
/** Reduced motion: the player's choice, else the device setting. */
export const calm = { get matches() { return profile.settings.reducedMotion ?? motion.matches; } };
export function applyMotion() {
  document.documentElement.classList.toggle('reduce-motion', calm.matches);
}
motion.addEventListener?.('change', applyMotion);
export let audioCtx = null;

export function ensureAudio() {
  if (!profile.settings.sound && !profile.settings.music) return null;
  if (!audioCtx) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    } catch (_) {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(freq, duration, type = 'sine', gainPeak = 0.08, delay = 0, slideTo = null) {
  if (!profile.settings.sound) return;
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  } catch (_) {}
}

export function sfxAha() {
  playTone(523.25, 0.28, 'triangle', 0.075, 0);
  playTone(783.99, 0.36, 'sine', 0.08, 0.07);
  playTone(1046.5, 0.42, 'sine', 0.05, 0.14);
}

export function sfxGo() {
  playTone(392.0, 0.14, 'triangle', 0.07, 0, 523.25);
}

export function sfxFall() {
  playTone(310, 0.34, 'sawtooth', 0.045, 0, 115);
}

export function sfxWin() {
  playTone(523.25, 0.22, 'triangle', 0.08, 0);
  playTone(659.25, 0.24, 'triangle', 0.08, 0.09);
  playTone(783.99, 0.28, 'triangle', 0.08, 0.18);
  playTone(1046.5, 0.50, 'sine', 0.09, 0.28);
}

export function sfxCrunch() {
  playTone(150, 0.16, 'square', 0.06, 0, 60);
  playTone(95, 0.24, 'sawtooth', 0.07, 0.05, 42);
}

/* A thin, falling shimmer: a block has changed what it is. */
export function sfxGhost() {
  playTone(1320, 0.34, 'sine', 0.05, 0, 620);
  playTone(1980, 0.26, 'sine', 0.03, 0.04, 930);
}

export function sfxRail() {
  playTone(180, 0.3, 'square', 0.025, 0, 240);
}

/* Lamp tells with an audio twin (the visual tell is the one that counts on a muted phone). */
export function sfxLampOn() {
  playTone(95, 0.22, 'sawtooth', 0.05, 0, 190);
  playTone(1900, 0.06, 'square', 0.02, 0.02);
}

export function sfxLampWarn() {
  playTone(1500, 0.05, 'square', 0.03, 0);
  playTone(1500, 0.05, 'square', 0.03, 0.09);
}

/* The mirror: a dry crack as the warning, then glass falling. */
export function sfxCrack() {
  playTone(2400, 0.06, 'square', 0.05, 0);
  playTone(1700, 0.05, 'square', 0.04, 0.1);
}

/* The cue before an unframed reversal: two clear falling bells. */
export function sfxCue() {
  playTone(1320, 0.22, 'sine', 0.09, 0);
  playTone(660, 0.35, 'sine', 0.09, 0.2);
}

/* Level 50: the hand goes up (a low swell that rises), and the silver glint (two thin high notes). */
export function sfxHand() {
  playTone(110, 0.55, 'sawtooth', 0.05, 0, 330);
}

export function sfxGlint() {
  playTone(2093, 0.12, 'sine', 0.06, 0);
  playTone(3136, 0.3, 'sine', 0.05, 0.08);
}

export function sfxShatter() {
  playTone(3100, 0.18, 'sawtooth', 0.04, 0, 900);
  playTone(2200, 0.24, 'triangle', 0.05, 0.03, 600);
}

export function sfxWind() {
  playTone(240, 0.6, 'triangle', 0.035, 0, 520);
  playTone(360, 0.6, 'sine', 0.025, 0.05, 700);
}

/* The moth's wing sound: a quick flutter (the audio twin of the moth flying in), and a rising blip when it is shaken off. */
export function sfxMoth() {
  for (let i = 0; i < 8; i++) playTone(i % 2 ? 700 : 590, 0.05, 'triangle', 0.03, i * 0.05);
}

export function sfxMothOff() {
  playTone(520, 0.14, 'triangle', 0.05, 0, 900);
}

/* The walker steps into a portal ring: a soft two-note swirl. */
export function sfxPortal() {
  playTone(420, 0.3, 'sine', 0.04, 0, 840);
  playTone(630, 0.3, 'triangle', 0.025, 0.06, 315);
}

export function sfxBite() {
  playTone(220, 0.2, 'sawtooth', 0.08, 0, 70);
  playTone(130, 0.18, 'square', 0.06, 0.1, 55);
}

export function sfxCheckpoint() {
  playTone(659.25, 0.18, 'triangle', 0.06, 0);
  playTone(880.0, 0.26, 'sine', 0.06, 0.09);
}

export function sfxClick() {
  playTone(440, 0.07, 'sine', 0.04, 0);
}


export function sfxCoin() {
  playTone(987.77, 0.1, 'triangle', 0.06, 0);
  playTone(1318.5, 0.28, 'sine', 0.06, 0.07);
}

export function vibrate(pattern) {
  if (!profile.settings.vibration) return;
  try { navigator.vibrate?.(pattern); } catch (_) {}
}

/* Ambient music: slow, quiet sine chords. Menus only, so it never covers a sound the player needs to hear. */
const CHORDS = [[146.83, 220], [130.81, 196], [174.61, 261.63], [164.81, 246.94]];
let chord = 0;
export function startMusic(inMenu) {
  setInterval(() => {
    const ac = audioCtx;
    if (!ac || ac.state !== 'running' || !profile.settings.music || document.hidden || !inMenu()) return;
    const t0 = ac.currentTime;
    for (const freq of CHORDS[chord++ % CHORDS.length]) {
      try {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.022, t0 + 1.4);
        gain.gain.linearRampToValueAtTime(0.0001, t0 + 4);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(t0);
        osc.stop(t0 + 4.05);
      } catch (_) {}
    }
  }, 3200);
}

/* Chapter 9: the sky brightens (rising), the wall takes you (flare), the ice creaks, then the slide. */
export function sfxDawn() {
  playTone(330, 0.55, 'sine', 0.07, 0, 990);
  playTone(495, 0.5, 'triangle', 0.035, 0.08, 1320);
}

export function sfxBurn() {
  playTone(880, 0.3, 'sawtooth', 0.05, 0, 1760);
  playTone(1760, 0.35, 'sine', 0.05, 0.08, 440);
}

export function sfxIceCreak() {
  playTone(1900, 0.06, 'square', 0.035, 0);
  playTone(1500, 0.08, 'square', 0.035, 0.14);
}

export function sfxSlide() {
  playTone(1400, 0.4, 'triangle', 0.06, 0, 420);
}

/* Chapter 10: the other lamp taken in hand; the walker turning back. */
export function sfxSwap() {
  playTone(620, 0.09, 'sine', 0.07, 0);
  playTone(930, 0.12, 'sine', 0.07, 0.07);
}

export function sfxTurn() {
  playTone(523.25, 0.16, 'triangle', 0.06, 0);
  playTone(392, 0.24, 'triangle', 0.06, 0.13);
}

/* Chapter 8 */
export function sfxSputter() {
  for (let i = 0; i < 5; i++) playTone(900 + (i % 2) * 500, 0.05, 'square', 0.04, i * 0.09);
}

let hum = null;
/** The hum of the block above a blind light. level < 0 = off; 0..1 = pitch and loudness. */
export function blindHum(level) {
  if (level < 0 || !profile.settings.sound) {
    if (hum) { try { hum.gain.gain.setTargetAtTime(0.0001, hum.ac.currentTime, 0.05); } catch (_) {} }
    return;
  }
  const ac = ensureAudio();
  if (!ac) return;
  try {
    if (!hum) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      gain.gain.value = 0.0001;
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      hum = { ac, osc, gain };
    }
    hum.osc.frequency.setTargetAtTime(150 + 330 * level, ac.currentTime, 0.04);
    hum.gain.gain.setTargetAtTime(0.01 + 0.07 * level, ac.currentTime, 0.04);
  } catch (_) {}
}
