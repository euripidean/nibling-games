// Tiny sound effects made with the Web Audio API (no audio files).
let ctx = null;

function beep(freq, start, length, { type = "sine", volume = 0.2, slideTo } = {}) {
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

function play(notes) {
  const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    ctx = ctx || new AudioCtx();
    if (ctx.state === "suspended") ctx.resume();
    notes();
  } catch {
    // Sound is a bonus; the game works without it.
  }
}

// A bright two-note "ding!" when a piece clicks into place.
export const playCorrect = () =>
  play(() => {
    beep(784, 0, 0.14, { type: "triangle" });
    beep(1174.7, 0.09, 0.28, { type: "triangle" });
  });

// A soft, low "bonk" when a piece is put down in the wrong spot.
export const playWrong = () =>
  play(() => beep(220, 0, 0.22, { type: "square", volume: 0.08, slideTo: 140 }));

// A rising "ta-da!" fanfare for finishing the puzzle.
export const playWin = () =>
  play(() => {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => beep(f, i * 0.12, 0.2, { type: "triangle" }));
    [523.25, 659.25, 783.99, 1046.5].forEach((f) => beep(f, 0.55, 0.7, { type: "triangle", volume: 0.1 }));
  });
