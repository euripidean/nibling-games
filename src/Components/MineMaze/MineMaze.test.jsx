import { configureStore } from "@reduxjs/toolkit";
import { renderToStaticMarkup } from "react-dom/server";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import reducer, { move, tick } from "../../features/mineMaze/mineMazeSlice";
import { playDoorUnlock, playGem, playWin, playWormCapture } from "../../utils/sounds";
import MineMaze, { dispatchMazeWithSounds } from "./MineMaze";

vi.mock("../../utils/sounds", () => ({
  playDoorUnlock: vi.fn(), playGem: vi.fn(), playWin: vi.fn(), playWormCapture: vi.fn(), prepareSounds: vi.fn(),
}));

function gameStore({ difficulty = "easy", collected = 0, worms = [], startedAt = performance.now(), nextWormAt = null } = {}) {
  const cells = Array.from({ length: 5 }, () => Array(5).fill(0));
  cells[1][1] = 1;
  cells[1][2] = 1;
  cells[1][3] = 1;
  const state = {
    ...reducer(undefined, { type: "test" }),
    cells, difficulty, collected, worms,
    status: "playing", startedAt, nextWormAt,
    position: { x: 1, y: 1 }, gems: [{ x: 2, y: 1 }],
  };
  return configureStore({ reducer: { mineMaze: reducer }, preloadedState: { mineMaze: state } });
}

beforeEach(() => vi.clearAllMocks());
const moveWithSounds = (store, direction) => dispatchMazeWithSounds(store, move(direction));

describe("maze completion", () => {
  it("displays the combined score and time for a successful escape", () => {
    const state = {
      ...reducer(undefined, { type: "test" }),
      status: "won",
      difficulty: "hard",
      collected: 4,
      elapsedSeconds: 20,
    };
    const store = configureStore({ reducer: { mineMaze: reducer }, preloadedState: { mineMaze: state } });
    const markup = renderToStaticMarkup(<Provider store={store}><MemoryRouter><MineMaze /></MemoryRouter></Provider>);
    expect(markup).toContain("You escaped in 20 seconds! 1320 points!");
    expect(markup).toContain("Time <strong>0:25</strong>");
    expect(playWin).not.toHaveBeenCalled();
  });

  it("writes the escape time without changing the in-game clock", () => {
    const state = {
      ...reducer(undefined, { type: "test" }),
      status: "won",
      difficulty: "easy",
      elapsedSeconds: 8,
    };
    const store = configureStore({ reducer: { mineMaze: reducer }, preloadedState: { mineMaze: state } });
    const markup = renderToStaticMarkup(<Provider store={store}><MemoryRouter><MineMaze /></MemoryRouter></Provider>);
    expect(markup).toContain("You escaped in 8 seconds!");
    expect(markup).toContain("Time <strong>0:08</strong>");
  });

  describe("maze movement sounds", () => {
    it("celebrates exactly once when the miner escapes", () => {
      const state = {
        ...gameStore().getState().mineMaze,
        cells: [
          [0, 0, 0, 0, 0],
          [0, 1, 1, 1, 0],
          [0, 0, 0, 1, 0],
          [0, 0, 1, 1, 0],
          [0, 0, 0, 0, 0],
        ],
        position: { x: 2, y: 3 }, gems: [], collected: 3, startedAt: 1000,
      };
      const store = configureStore({ reducer: { mineMaze: reducer }, preloadedState: { mineMaze: state } });
      dispatchMazeWithSounds(store, move("right", 2000));
      dispatchMazeWithSounds(store, move("left", 2100));
      expect(store.getState().mineMaze.status).toBe("won");
      expect(playWin).toHaveBeenCalledOnce();
    });

    it("plays once for each gem, not for walls or revisited tiles", () => {
      const store = gameStore();
      moveWithSounds(store, "up");
      expect(playGem).not.toHaveBeenCalled();
      moveWithSounds(store, "right");
      expect(store.getState().mineMaze.collected).toBe(1);
      expect(playGem).toHaveBeenCalledTimes(1);
      expect(playDoorUnlock).not.toHaveBeenCalled();
      moveWithSounds(store, "right");
      moveWithSounds(store, "left");
      expect(playGem).toHaveBeenCalledTimes(1);
    });

    it("plays the unlock sound only when the last Easy gem is collected", () => {
      const store = gameStore({ collected: 2 });
      moveWithSounds(store, "right");
      expect(playGem).toHaveBeenCalledTimes(1);
      expect(playDoorUnlock).toHaveBeenCalledTimes(1);
      moveWithSounds(store, "left");
      moveWithSounds(store, "right");
      expect(playDoorUnlock).toHaveBeenCalledTimes(1);
    });

    it("plays the capture sound when a miner walks into a worm", () => {
      const medium = gameStore({ difficulty: "medium", collected: 2 });
      moveWithSounds(medium, "right");
      expect(playGem).toHaveBeenCalledTimes(1);
      expect(playDoorUnlock).not.toHaveBeenCalled();
      vi.clearAllMocks();
      const hard = gameStore({ difficulty: "hard", worms: [{ x: 2, y: 1 }] });
      moveWithSounds(hard, "right");
      expect(hard.getState().mineMaze.status).toBe("lost");
      expect(playGem).not.toHaveBeenCalled();
      expect(playDoorUnlock).not.toHaveBeenCalled();
      expect(playWormCapture).toHaveBeenCalledTimes(1);
      expect(playWin).not.toHaveBeenCalled();
      moveWithSounds(hard, "left");
      expect(playWormCapture).toHaveBeenCalledTimes(1);
    });

    it("plays the capture sound when a worm moves into the miner, but not when time runs out", () => {
      const hard = gameStore({ difficulty: "hard", worms: [{ x: 2, y: 1 }], startedAt: 1000, nextWormAt: 2400 });
      dispatchMazeWithSounds(hard, tick(2400));
      expect(hard.getState().mineMaze).toMatchObject({ status: "lost", lossReason: "worm" });
      expect(playWormCapture).toHaveBeenCalledTimes(1);
      dispatchMazeWithSounds(hard, tick(3800));
      expect(playWormCapture).toHaveBeenCalledTimes(1);
      vi.clearAllMocks();
      const timeout = gameStore({ difficulty: "hard", startedAt: 1000 });
      dispatchMazeWithSounds(timeout, tick(46000));
      expect(timeout.getState().mineMaze).toMatchObject({ status: "lost", lossReason: "time" });
      expect(playWormCapture).not.toHaveBeenCalled();
      expect(playWin).not.toHaveBeenCalled();
    });
  });
});
