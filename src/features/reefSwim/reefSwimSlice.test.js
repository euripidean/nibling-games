import { describe, expect, it } from "vitest";
import reducer, {
  CORAL_W,
  FLAP,
  FLOOR_Y,
  GAP,
  GRAVITY,
  H,
  hitsCoral,
  flap,
  restart,
  startState,
  SWIMMER_X,
  tick,
} from "./reefSwimSlice";

const playing = (overrides = {}) => ({
  ...startState(),
  status: "playing",
  sinceSpawn: 0,
  ...overrides,
});
// A coral that is far away, with a gap centred at gapY.
const coral = (x, gapY = H / 2) => ({ id: 1, x, gapY, passed: false });

describe("flap and gravity", () => {
  it("the first flap starts the game and swims up", () => {
    const s = reducer(startState(), flap());
    expect(s.status).toBe("playing");
    expect(s.vy).toBe(FLAP);
  });

  it("does nothing until the game has started", () => {
    expect(reducer(startState(), tick(0.5))).toEqual(startState());
  });

  it("sinks over time", () => {
    const s = reducer(playing({ y: 200, vy: 0 }), tick(0.5));
    expect(s.vy).toBeCloseTo(GRAVITY);
    expect(s.y).toBeGreaterThan(200);
  });

  it("bumping the top is safe", () => {
    const s = reducer(playing({ y: 5, vy: -10 }), tick(0.5));
    expect(s.status).toBe("playing");
    expect(s.vy).toBe(0);
  });

  it("can't flap after the game is over", () => {
    const over = { ...playing(), status: "over" };
    expect(reducer(over, flap()).status).toBe("over");
  });
});

describe("coral", () => {
  it("spawns a coral on the first tick with the gap placed by the random value", () => {
    const low = reducer(playing({ sinceSpawn: 1000 }), tick(0));
    const high = reducer(playing({ sinceSpawn: 1000 }), tick(1));
    expect(low.corals).toHaveLength(1);
    expect(high.corals[0].gapY).toBeGreaterThan(low.corals[0].gapY);
  });

  it("swimming through the gap scores a point", () => {
    const s = reducer(
      playing({ y: H / 2, vy: 0, corals: [coral(SWIMMER_X - CORAL_W - 20)] }),
      tick(0.5)
    );
    expect(s.corals[0].passed).toBe(true);
    expect(s.score).toBe(1);
    expect(s.status).toBe("playing");
  });

  it("hitting a coral ends the game and records the best score", () => {
    const s = reducer(
      playing({ y: 50, score: 3, corals: [coral(SWIMMER_X - 10, 400)] }),
      tick(0.5)
    );
    expect(s.status).toBe("over");
    expect(s.best).toBe(3);
  });

  it("hitsCoral lets the swimmer through the middle of the gap", () => {
    const c = coral(SWIMMER_X - CORAL_W / 2, 300);
    expect(hitsCoral(300, c)).toBe(false);
    expect(hitsCoral(300 - GAP / 2, c)).toBe(true);
    expect(hitsCoral(300 + GAP / 2, c)).toBe(true);
  });
});

describe("seabed and restart", () => {
  it("touching the seabed ends the game", () => {
    const s = reducer(playing({ y: FLOOR_Y - 5, vy: 5 }), tick(0.5));
    expect(s.status).toBe("over");
  });

  it("restart keeps the best score", () => {
    const s = reducer({ ...playing(), status: "over", best: 7, score: 2 }, restart());
    expect(s.status).toBe("ready");
    expect(s.score).toBe(0);
    expect(s.best).toBe(7);
  });
});
