// Voice and sound effects, made in the browser (no audio files).
let ctx = null;

export function speak(text) {
  const synth = globalThis.speechSynthesis;
  if (!synth || typeof globalThis.SpeechSynthesisUtterance === "undefined") return;
  try {
    synth.cancel();
    const utterance = new globalThis.SpeechSynthesisUtterance(text);
    utterance.rate = 0.85;
    utterance.pitch = 1.25;
    synth.speak(utterance);
  } catch {
    // The words are on screen too, so speech is optional.
  }
}

export function stopSpeaking() {
  try {
    globalThis.speechSynthesis?.cancel();
  } catch {
    // Nothing to stop.
  }
}

function beep(freq, start, length, { type = "sine", volume = 0.18 } = {}) {
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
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
    // Sound is a bonus.
  }
}

// A happy rising run of notes.
export const playHooray = () =>
  play(() => {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => beep(f, i * 0.1, 0.25, { type: "triangle" }));
  });

// A soft, friendly "boop" for "not that one".
export const playTryAgain = () =>
  play(() => {
    beep(392, 0, 0.18, { type: "sine", volume: 0.14 });
    beep(330, 0.15, 0.25, { type: "sine", volume: 0.14 });
  });

export const playTap = () => play(() => beep(660, 0, 0.1, { type: "triangle", volume: 0.12 }));
