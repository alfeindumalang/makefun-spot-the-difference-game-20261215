// Sound effects synthesized with WebAudio oscillators — no audio files,
// nothing loaded. Every sound is a few short notes with an envelope.

let context = null;
let muted = false;

function ensureContext() {
  if (context === null) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

/** One enveloped note. `when` is seconds from now. */
function note(freq, when, length, type = 'sine', volume = 0.16) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + when;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

/** A bright two-note chime; rises with the find combo. */
export function playFound(combo = 1) {
  const base = 660 * Math.pow(1.059, Math.min(combo - 1, 8));
  note(base, 0, 0.16, 'triangle', 0.2);
  note(base * 1.5, 0.07, 0.22, 'triangle', 0.2);
}

/** A low buzz for a wrong click. */
export function playWrong() {
  note(160, 0, 0.22, 'sawtooth', 0.09);
  note(120, 0.05, 0.26, 'sawtooth', 0.09);
}

/** A soft sparkle when a hint rings a difference. */
export function playHint() {
  note(1180, 0, 0.14, 'sine', 0.12);
  note(1560, 0.09, 0.2, 'sine', 0.12);
}

/** The last-seconds tick. */
export function playTick() {
  note(980, 0, 0.07, 'square', 0.05);
}

/** A little fanfare for finishing a level. */
export function playWin() {
  [523, 659, 784, 1047].forEach((freq, i) => note(freq, i * 0.11, 0.34, 'triangle', 0.2));
  note(1319, 0.48, 0.5, 'triangle', 0.18);
}

/** A descending sigh when time runs out. */
export function playLose() {
  [392, 330, 262].forEach((freq, i) => note(freq, i * 0.16, 0.3, 'triangle', 0.16));
}

/** A click for buttons and level cards. */
export function playClick() {
  note(740, 0, 0.06, 'triangle', 0.1);
}
