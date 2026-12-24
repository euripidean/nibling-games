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

export function prepareSounds() {
  const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AudioCtx) {
    console.warn("Sound effects are not supported in this browser.");
    return false;
  }
  try {
    ctx = ctx || new AudioCtx();
  } catch (error) {
    console.warn("Could not start sound effects.", error);
    return false;
  }
  if (ctx.state === "suspended") {
    ctx.resume().catch((error) => console.warn("Could not resume sound effects.", error));
  }
  return true;
}

function play(notes) {
  if (!prepareSounds()) return;
  try {
    notes();
  } catch (error) {
    console.warn("Could not play sound effects.", error);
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

export const playGem = () =>
  play(() => {
    beep(988, 0, 0.1, { type: "triangle", volume: 0.12 });
    beep(1480, 0.07, 0.18, { type: "triangle", volume: 0.12 });
  });

export const playDoorUnlock = () =>
  play(() => {
    beep(310, 0.22, 0.1, { type: "triangle", volume: 0.1, slideTo: 440 });
    beep(196, 0.34, 0.18, { type: "triangle", volume: 0.1, slideTo: 125 });
  });

export const playWormCapture = () =>
  play(() => {
    beep(330, 0, 0.18, { type: "sine", volume: 0.12, slideTo: 180 });
    beep(240, 0.13, 0.25, { type: "triangle", volume: 0.08, slideTo: 140 });
  });

export const playSquirrel = () =>
  play(() => {
    beep(1050, 0, 0.12, { type: "sine", volume: 0.08, slideTo: 1500 });
    beep(1450, 0.1, 0.14, { type: "sine", volume: 0.08, slideTo: 1100 });
  });
