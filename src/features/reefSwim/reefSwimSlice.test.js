import { describe, expect, it, vi } from "vitest";
import reducer, {
  CORAL_W,
  DIFFICULTIES,
  EASY_GOAL,
  FLAP,
  FLOOR_Y,
  GAP,
  GRAVITY,
  H,
  hitsCoral,
  hitsJelly,
  MAX_BOOSTS,
  SONG_EVERY,
  SONG_TICKS,
  JELLY_FREE,
  seahorsePhrase,
  JELLY_R,
  flap,
  restart,
  resizeWorld,
  saveBest,
  selectDifficulty,
  startState,
  SWIMMER_X,
  tick,
  useBoost,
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
  it("moves through the reef faster while boosting, then returns to normal", () => {
    const state = playing({
      difficulty: "easy", corals: [coral(300)],
      jellies: [{ id: 2, x: 350, baseY: 200, phase: 0 }],
    });
    const normal = reducer(state, tick(0.5, 0.99));
    const boosted = reducer(state, tick(0.5, 0.99, true));
    expect(boosted.distance).toBeCloseTo(normal.distance * 2);
    expect(boosted.corals[0].x).toBeLessThan(normal.corals[0].x);
    expect(boosted.jellies[0].x).toBeLessThan(normal.jellies[0].x);
    const released = reducer(boosted, tick(0.5, 0.99, false));
    expect(released.distance - boosted.distance).toBeCloseTo(normal.distance);
  });

  it("counts a coral passed while boosting and finishes Easy at the goal", () => {
    const state = playing({ difficulty: "easy", score: EASY_GOAL - 1, corals: [coral(24)] });
    expect(reducer(state, tick(0.5, 0.99))).toMatchObject({ status: "playing", score: 14 });
    expect(reducer(state, tick(0.5, 0.99, true))).toMatchObject({ status: "won", score: 15 });
  });

  it("earns boosts after three Medium or five Hard corals, up to the limit", () => {
    for (const [difficulty, every] of [["medium", 3], ["hard", 5]]) {
      const state = playing({ difficulty, score: every - 1, boosts: 0, corals: [coral(23)] });
      expect(reducer({ ...state, score: every - 2 }, tick(0.5, 0.99)).boosts).toBe(0);
      expect(reducer(state, tick(0.5, 0.99)).boosts).toBe(1);
      expect(reducer({ ...state, boosts: MAX_BOOSTS }, tick(0.5, 0.99)).boosts).toBe(MAX_BOOSTS);
    }
  });

  it("spends limited boosts only while playing and resets them for a new game", () => {
    const state = playing({ difficulty: "medium", boosts: 1 });
    const spent = reducer(state, useBoost());
    expect(spent.boosts).toBe(0);
    expect(reducer(spent, useBoost()).boosts).toBe(0);
    expect(reducer({ ...state, difficulty: "easy" }, useBoost()).boosts).toBe(1);
    expect(reducer({ ...state, status: "over" }, useBoost()).boosts).toBe(1);
    expect(reducer(spent, restart()).boosts).toBe(1);
  });

  it("spawns a coral on the first tick with the gap placed by the random value", () => {
    const low = reducer(playing({ sinceSpawn: 1000 }), tick(0));
    const high = reducer(playing({ sinceSpawn: 1000 }), tick(1));
    expect(low.corals).toHaveLength(1);
    expect(high.corals[0].gapY).toBeGreaterThan(low.corals[0].gapY);
  });

  describe("difficulty levels", () => {
    it("uses progressively wider gaps for both collisions and newly spawned coral", () => {
      const makeState = (difficulty, y) => playing({
        difficulty, y, corals: [coral(SWIMMER_X, H / 2)],
      });
      expect(reducer(makeState("hard", 190), tick(0.5, 0.99)).status).toBe("over");
      expect(reducer(makeState("medium", 190), tick(0.5, 0.99)).status).toBe("playing");
      expect(reducer(makeState("medium", 165), tick(0.5, 0.99)).status).toBe("over");
      expect(reducer(makeState("easy", 165), tick(0.5, 0.99)).status).toBe("playing");

      for (const difficulty of ["easy", "medium", "hard"]) {
        const gap = DIFFICULTIES[difficulty].gap;
        const low = reducer(playing({ difficulty, sinceSpawn: 1000 }), tick(0, 0.99));
        const high = reducer(playing({ difficulty, sinceSpawn: 1000 }), tick(1, 0.99));
        expect(low.corals[0].gapY - gap / 2).toBe(50);
        expect(high.corals[0].gapY + gap / 2).toBe(FLOOR_Y - 50);
      }
    });

    it("slows movement and reduces jellyfish on easier levels", () => {
      const next = (difficulty, jellyRandom) => reducer(
        playing({ difficulty, nextId: 2, sinceSpawn: 1000, corals: [coral(300)] }),
        tick(0.5, jellyRandom),
      );
      const easy = next("easy", 0);
      const medium = next("medium", 0.5);
      const hard = next("hard", 0.5);
      expect(easy.corals[0].x).toBeGreaterThan(medium.corals[0].x);
      expect(medium.corals[0].x).toBeGreaterThan(hard.corals[0].x);
      expect(easy.jellies).toHaveLength(0);
      expect(medium.jellies).toHaveLength(0);
      expect(next("medium", 0.2).jellies).toHaveLength(1);
      expect(hard.jellies).toHaveLength(1);
    });

    it("keeps best scores separate and retains the original hard score", () => {
      const values = new Map([["nibling-reef-swim-best", "12"]]);
      vi.stubGlobal("localStorage", {
        getItem: (key) => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, value),
      });
      try {
        saveBest(4, "easy");
        let state = reducer(startState(4, 800, "easy"), selectDifficulty("hard"));
        expect(state).toMatchObject({ difficulty: "hard", best: 12, status: "ready" });
        state = reducer(state, selectDifficulty("easy"));
        expect(state).toMatchObject({ difficulty: "easy", best: 4 });
        state = reducer(state, flap());
        expect(reducer(state, selectDifficulty("hard"))).toEqual(state);
        expect(reducer(state, restart())).toMatchObject({ difficulty: "easy", best: 4, worldWidth: 800 });
      } finally {
        vi.unstubAllGlobals();
      }
    });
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

  it("finishes Easy after passing the fifteenth coral and keeps the best score", () => {
    const state = playing({ difficulty: "easy", score: EASY_GOAL - 1, best: 10, corals: [coral(23)] });
    const before = reducer({ ...state, corals: [coral(24)] }, tick(0.5, 0.99));
    expect(before).toMatchObject({ status: "playing", score: 14 });

    const won = reducer(state, tick(0.5, 0.99));
    expect(won).toMatchObject({ status: "won", score: 15, best: 15 });
    expect(reducer(won, tick(0.5, 0.99))).toEqual(won);
    expect(reducer(won, flap())).toEqual(won);
    expect(reducer(won, restart())).toMatchObject({ status: "ready", difficulty: "easy", score: 0, best: 15 });
    expect(reducer({ ...state, best: 20 }, tick(0.5, 0.99)).best).toBe(20);
  });

  it("keeps Medium and Hard going past 15 corals", () => {
    for (const difficulty of ["medium", "hard"]) {
      const state = playing({ difficulty, score: EASY_GOAL - 1, corals: [coral(23)] });
      expect(reducer(state, tick(0.5, 0.99))).toMatchObject({ status: "playing", score: 15 });
    }
  });

  it("ends in a crash rather than a party if the swimmer hits the seabed at the goal", () => {
    const state = playing({
      difficulty: "easy", score: EASY_GOAL - 1, y: FLOOR_Y - 14, corals: [coral(23)],
    });
    expect(reducer(state, tick(0.5, 0.99))).toMatchObject({ status: "over", score: 15, best: 15 });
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

  describe("viewport width", () => {
    it("spawns obstacles at the resized right edge and keeps the width on restart", () => {
      let state = reducer(startState(), resizeWorld(800));
      state = reducer({ ...state, status: "playing", sinceSpawn: 1000 }, tick(0.5, 0.1));
      expect(state.corals[0].x).toBe(800);
      state = reducer({ ...state, sinceSpawn: 1000 }, tick(0.5, 0.1));
      expect(state.jellies[0].x).toBeGreaterThan(800);
      expect(reducer(state, restart()).worldWidth).toBe(800);
    });

    it("brings the seahorse in from the resized right edge", () => {
      const state = reducer(playing({ worldWidth: 800, distance: SONG_EVERY - 1 }), tick(0.5, 0.99));
      expect(state.seahorse.x).toBeGreaterThan(800);
      const arriving = reducer({ ...state, seahorse: { x: 721, phase: "arriving", age: 0 } }, tick(0.5, 0.99));
      expect(arriving.seahorse.phase).toBe("singing");
    });
  });

  it("restart keeps the best score", () => {
    const s = reducer({ ...playing(), status: "over", best: 7, score: 2 }, restart());
    expect(s.status).toBe("ready");
    expect(s.score).toBe(0);
    expect(s.best).toBe(7);
  });
});

describe("jellyfish", () => {
  const jelly = (x, baseY) => ({ id: 9, x, baseY, phase: 0 });

  it("floats in between coral columns, but not before the first one", () => {
    const first = reducer(playing({ sinceSpawn: 1000 }), tick(0.5, 0.1));
    expect(first.jellies).toHaveLength(0);
    const second = reducer({ ...first, sinceSpawn: 1000 }, tick(0.5, 0.1));
    expect(second.jellies).toHaveLength(1);
  });

  it("a new jellyfish survives the next tick while still off-screen", () => {
    const first = reducer(playing({ sinceSpawn: 1000 }), tick(0.5, 0.1));
    const second = reducer({ ...first, sinceSpawn: 1000 }, tick(0.5, 0.1));
    expect(reducer(second, tick(0.5, 0.99)).jellies).toHaveLength(1);
  });

  it("sometimes leaves the water clear", () => {
    const first = reducer(playing({ sinceSpawn: 1000 }), tick(0.5, 0.1));
    const second = reducer({ ...first, sinceSpawn: 1000 }, tick(0.5, 0.99));
    expect(second.jellies).toHaveLength(0);
  });

  it("drifts left and bobs", () => {
    const next = reducer(playing({ jellies: [jelly(300, 200)] }), tick(0.5, 0.99));
    expect(next.jellies[0].x).toBeLessThan(300);
    expect(next.jellies[0].phase).toBeGreaterThan(0);
  });

  it("touching a jellyfish ends the game", () => {
    const state = playing({ y: 200, vy: 0, jellies: [jelly(SWIMMER_X + JELLY_R, 200)] });
    expect(reducer(state, tick(0.5, 0.99)).status).toBe("over");
  });

  it("hitsJelly misses a distant jellyfish", () => {
    expect(hitsJelly(100, jelly(SWIMMER_X + 200, 100))).toBe(false);
  });
});

describe("seahorse song", () => {
  const jelly = { id: 9, x: 250, baseY: 200, phase: 0 };

  it("only visits levels that have jellyfish", () => {
    for (const distance of [SONG_EVERY - 1, 2 * SONG_EVERY - 1]) {
      const easy = reducer(playing({ difficulty: "easy", distance }), tick(0.5, 0));
      expect(easy.seahorse).toBeNull();
      expect(easy.songsPlayed).toBe(0);
    }
    for (const difficulty of ["medium", "hard"]) {
      const state = reducer(playing({ difficulty, distance: SONG_EVERY - 1 }), tick(0.5, 0.99));
      expect(state.seahorse).not.toBeNull();
      expect(state.songsPlayed).toBe(1);
    }
  });

  it("a seahorse arrives every 4 screens", () => {
    const before = reducer(playing({ distance: SONG_EVERY - 10 }), tick(0.5, 0.99));
    expect(before.seahorse).toBeNull();
    const after = reducer(playing({ distance: SONG_EVERY - 1 }), tick(0.5, 0.99));
    expect(after.songsPlayed).toBe(1);
  });

  it("jellyfish flee when the song starts and stop being dangerous", () => {
    let state = playing({
      y: 200,
      jellies: [{ ...jelly, x: SWIMMER_X }],
      seahorse: { x: 321, phase: "arriving", age: 0 },
      songsPlayed: 1,
    });
    state = reducer(state, tick(0.5, 0.99));
    expect(state.seahorse.phase).toBe("singing");
    expect(state.jellies[0].fleeing).toBe(true);
    expect(state.status).toBe("playing");
  });

  it("no new jellyfish appear while the seahorse is around", () => {
    const state = playing({
      sinceSpawn: 1000,
      nextId: 5,
      seahorse: { x: 200, phase: "singing", age: 0 },
      songsPlayed: 1,
    });
    expect(reducer(state, tick(0.5, 0.1)).jellies).toHaveLength(0);
  });

  it("the seahorse leaves after the song", () => {
    const state = playing({ seahorse: { x: 200, phase: "singing", age: SONG_TICKS - 1 }, songsPlayed: 1 });
    expect(reducer(state, tick(0.5, 0.99)).seahorse.phase).toBe("leaving");
  });

  it("jellyfish stay away for a while after the song, then return", () => {
    const singingNow = playing({
      distance: 5000,
      songsPlayed: 1,
      jellyFreeUntil: 0,
      seahorse: { x: 321, phase: "arriving", age: 0 },
    });
    const state = reducer(singingNow, tick(0.5, 0.99));
    expect(state.jellyFreeUntil).toBeGreaterThan(state.distance + JELLY_FREE - 10);
    const during = reducer({ ...state, seahorse: null, sinceSpawn: 1000, nextId: 5 }, tick(0.5, 0.1));
    expect(during.jellies).toHaveLength(0);
    const after = reducer(
      { ...state, seahorse: null, distance: state.jellyFreeUntil, sinceSpawn: 1000, nextId: 5 },
      tick(0.5, 0.1),
    );
    expect(after.jellies).toHaveLength(1);
  });

  it("the seahorse says different things as the visit goes on", () => {
    const at = (phase, age = 0) => seahorsePhrase({ x: 0, phase, age });
    const phrases = new Set([
      at("arriving"),
      at("singing", 0),
      at("singing", SONG_TICKS / 2),
      at("singing", SONG_TICKS - 1),
      at("leaving"),
    ]);
    expect(phrases.size).toBe(5);
    expect(seahorsePhrase(null)).toBe("");
  });
});
