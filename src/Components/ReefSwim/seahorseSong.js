// A short, jaunty tune made with the browser's Web Audio API (no audio files).
// [frequency in Hz, length in beats]; one beat is 0.15s so the tune lasts ~2.4s.
const BEAT = 0.15;
const TUNE = [
  [523.25, 1], [659.25, 1], [783.99, 1], [659.25, 1],
  [880.0, 2], [783.99, 2],
  [698.46, 1], [659.25, 1], [587.33, 1], [698.46, 1],
  [783.99, 2], [1046.5, 3],
];

let ctx = null;
let stopFns = [];

export function stopSong() {
  stopFns.forEach((stop) => stop());
  stopFns = [];
}

export function playSong() {
  const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    ctx = ctx || new AudioCtx();
    if (ctx.state === "suspended") ctx.resume();
    stopSong();

    let t = ctx.currentTime + 0.05;
    for (const [freq, beats] of TUNE) {
      const len = beats * BEAT;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + len * 0.95);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + len);
      stopFns.push(() => {
        try {
          osc.stop();
        } catch {
          // Already stopped.
        }
      });
      t += len;
    }
  } catch {
    // Sound is a bonus; the game works without it.
  }
}
