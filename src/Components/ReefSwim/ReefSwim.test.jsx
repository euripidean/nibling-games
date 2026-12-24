import { configureStore } from "@reduxjs/toolkit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import reducer, { EASY_GOAL, FLOOR_Y, startState, SWIMMER_R, tick } from "../../features/reefSwim/reefSwimSlice";
import { playGem, playWin, playWrong } from "../../utils/sounds";
import { dispatchReefWithSounds } from "./ReefSwim";

vi.mock("../../utils/sounds", () => ({
  playGem: vi.fn(), playWin: vi.fn(), playWrong: vi.fn(), prepareSounds: vi.fn(),
}));

beforeEach(() => vi.clearAllMocks());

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
