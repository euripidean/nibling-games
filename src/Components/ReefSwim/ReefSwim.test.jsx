import { configureStore } from "@reduxjs/toolkit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import reducer, { EASY_GOAL, FLOOR_Y, startState, SWIMMER_R, tick } from "../../features/reefSwim/reefSwimSlice";
import { playGem, playWin, playWrong } from "../../utils/sounds";
import { dispatchReefWithSounds, pressReefBoost, swimReef } from "./ReefSwim";

vi.mock("../../utils/sounds", () => ({
  playGem: vi.fn(), playWin: vi.fn(), playWrong: vi.fn(), prepareSounds: vi.fn(),
}));

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.unstubAllGlobals());

function reefStore(overrides = {}) {
  const state = {
    ...startState(0, 400, "easy"),
    status: "playing", sinceSpawn: 0,
    corals: [{ id: 1, x: 23, gapY: 300, passed: false }],
    nextId: 2,
    ...overrides,
  };
  return configureStore({ reducer: { reefSwim: reducer }, preloadedState: { reefSwim: state } });
}

describe("reef sounds", () => {
  it("passes coral without playing a sound", () => {
    const store = reefStore();
    dispatchReefWithSounds(store, tick(0, 1));
    dispatchReefWithSounds(store, tick(0, 1));
    expect(store.getState().reefSwim.score).toBe(1);
    expect(playGem).not.toHaveBeenCalled();
    expect(playWin).not.toHaveBeenCalled();
    expect(playWrong).not.toHaveBeenCalled();
  });

  describe("reef haptics", () => {
    it("vibrates for touch swims during play, but not keyboard swims or after the game", () => {
      const vibrate = vi.fn();
      vi.stubGlobal("navigator", { vibrate });
      const store = reefStore();
      swimReef(store, true);
      expect(store.getState().reefSwim.vy).toBeLessThan(0);
      expect(vibrate).toHaveBeenCalledOnce();
      swimReef(store);
      swimReef(reefStore({ status: "over" }), true);
      expect(vibrate).toHaveBeenCalledOnce();
    });

    it("vibrates for a successful touch boost, not an unavailable boost", () => {
      const vibrate = vi.fn();
      vi.stubGlobal("navigator", { vibrate });
      pressReefBoost({ press: () => true }, true);
      pressReefBoost({ press: () => false }, true);
      pressReefBoost({ press: () => true });
      expect(vibrate).toHaveBeenCalledOnce();
    });

    it("keeps swimming and boosting when vibration is unavailable", () => {
      vi.stubGlobal("navigator", {});
      const store = reefStore();
      const boost = { press: vi.fn(() => true) };
      swimReef(store, true);
      pressReefBoost(boost, true);
      expect(store.getState().reefSwim.vy).toBeLessThan(0);
      expect(boost.press).toHaveBeenCalledOnce();
    });
  });

  it("plays a celebration at the Easy goal and a gentle sound on a crash", () => {
    const winning = reefStore({ score: EASY_GOAL - 1 });
    dispatchReefWithSounds(winning, tick(0, 1));
    expect(winning.getState().reefSwim.status).toBe("won");
    expect(playWin).toHaveBeenCalledOnce();
    expect(playGem).not.toHaveBeenCalled();
    const crashing = reefStore({ y: FLOOR_Y - SWIMMER_R, corals: [] });
    dispatchReefWithSounds(crashing, tick(0, 1));
    dispatchReefWithSounds(crashing, tick(0, 1));
    expect(crashing.getState().reefSwim.status).toBe("over");
    expect(playWrong).toHaveBeenCalledOnce();
  });
});
