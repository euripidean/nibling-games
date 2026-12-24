import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

describe("maze sound effects", () => {
  it("schedules distinct gem, unlock, worm, squirrel and victory sounds", async () => {
    const oscillators = [];
    const context = {
      state: "running",
      currentTime: 10,
      destination: {},
      createGain: () => ({
        gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
      }),
      createOscillator: () => {
        const oscillator = {
          frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
          connect: vi.fn((gain) => gain),
          start: vi.fn(),
          stop: vi.fn(),
        };
        oscillators.push(oscillator);
        return oscillator;
      },
    };
    vi.stubGlobal("AudioContext", vi.fn(function () { return context; }));
    const { playGem, playDoorUnlock, playWormCapture, playSquirrel, playWin } = await import("./sounds");
    playGem();
    playDoorUnlock();
    playWormCapture();
    playSquirrel();
    playWin();
    expect(oscillators.map((oscillator) => oscillator.frequency.setValueAtTime.mock.calls[0][0]))
      .toEqual([988, 1480, 310, 196, 330, 240, 1050, 1450, 523.25, 659.25, 783.99, 1046.5, 523.25, 659.25, 783.99, 1046.5]);
    expect(oscillators.map((oscillator) => oscillator.start.mock.calls[0][0]))
      .toEqual([10, 10.07, 10.22, 10.34, 10, 10.13, 10, 10.1, 10, 10.12, 10.24, 10.36, 10.55, 10.55, 10.55, 10.55]);
  });

  it("prepares a suspended audio context before timer-driven sounds", async () => {
    const resume = vi.fn().mockResolvedValue();
    const context = { state: "suspended", resume };
    vi.stubGlobal("AudioContext", vi.fn(function () { return context; }));
    const { prepareSounds } = await import("./sounds");
    expect(prepareSounds()).toBe(true);
    expect(resume).toHaveBeenCalledOnce();
  });

  it("reports an unavailable audio API without stopping the game", async () => {
    vi.stubGlobal("AudioContext", undefined);
    vi.stubGlobal("webkitAudioContext", undefined);
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { playGem } = await import("./sounds");
    expect(() => playGem()).not.toThrow();
    expect(warning).toHaveBeenCalledWith("Sound effects are not supported in this browser.");
  });
});
