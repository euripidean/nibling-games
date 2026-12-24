import { describe, expect, it } from "vitest";
import reducer, { clearTargets, nextLevel, startGame, tapTarget, tickGarden, visibilityForLevel } from "./whackAMoleSlice";

function collect(state, id) {
  const withCarrot = { ...state, targets: [{ id, position: 0, kind: "carrot", expiresAt: 10000 }] };
  return reducer(withCarrot, tapTarget(id, 1000, 3));
}

describe("Peter Rabbit's Garden", () => {
  it("shows multiple independent targets in different holes at each difficulty", () => {
    for (const [difficulty, count] of [["easy", 3], ["medium", 4], ["hard", 5]]) {
      for (const level of [1, 10]) {
        let state = { ...reducer(undefined, startGame(difficulty)), currentLevel: level };
        state = reducer(state, tickGarden(0, 0, 0));
        expect(state.targets).toHaveLength(0);
        for (let now = 500; now <= 2000; now += 50) {
          state = reducer(state, tickGarden(now, 0, 0, 0));
          expect(state.targets.length).toBeLessThanOrEqual(count);
          expect(new Set(state.targets.map((target) => target.position)).size).toBe(state.targets.length);
          expect(state.targets.filter((target) => target.kind === "peter").length).toBeLessThanOrEqual(1);
          if (state.targets.length === count) break;
        }
        expect(state.targets).toHaveLength(count);
        expect(state.targets.some((target) => target.kind === "carrot")).toBe(true);
        expect(state.targets.some((target) => target.kind === "peter")).toBe(true);
      }
    }
  });

  it("expires only the old target and keeps others visible", () => {
    let state = reducer(undefined, startGame("easy"));
    state = reducer(state, tickGarden(0, 0, 1));
    state = reducer(state, tickGarden(500, 0, 1));
    const first = state.targets[0];
    state = reducer(state, tickGarden(1000, 0, 1));
    const second = state.targets[1];
    state = reducer(state, tickGarden(first.expiresAt, 0, 1));
    expect(state.targets.some((target) => target.id === first.id)).toBe(false);
    expect(state.targets.some((target) => target.id === second.id)).toBe(true);
  });

  it("spawns rarer vegetables and different friends while keeping an available vegetable", () => {
    const playing = {
      ...reducer(undefined, startGame("easy")),
      nextSpawnAt: 0,
      targets: [{ id: 1, position: 0, kind: "carrot", expiresAt: 5000 }],
    };
    expect(reducer(playing, tickGarden(1000, 0, 0.27, 0)).targets[1].kind).toBe("corn");
    expect(reducer(playing, tickGarden(1000, 0, 0.4, 0)).targets[1].kind).toBe("broccoli");
    expect(reducer(playing, tickGarden(1000, 0, 0.7, 0)).targets[1].kind).toBe("carrot");
    expect([0, 0.4, 0.9].map((roll) => reducer(playing, tickGarden(1000, 0, 0, roll)).targets[1].kind))
      .toEqual(["peter", "squirrel", "hedgehog"]);
    const withFriend = { ...playing, targets: [...playing.targets, { id: 2, position: 1, kind: "squirrel", expiresAt: 5000 }] };
    expect(reducer(withFriend, tickGarden(1000, 0, 0, 0)).targets[2].kind).toBe("corn");
    expect(reducer({ ...playing, targets: [] }, tickGarden(1000, 0, 0, 0)).targets[0].kind).toBe("carrot");
  });

  it("scores bonus vegetables and applies the same penalty to woodland friends", () => {
    let state = {
      ...reducer(undefined, startGame()),
      targets: [
        { id: 1, position: 0, kind: "broccoli", expiresAt: 5000 },
        { id: 2, position: 1, kind: "corn", expiresAt: 5000 },
        { id: 3, position: 2, kind: "squirrel", expiresAt: 5000 },
        { id: 4, position: 3, kind: "hedgehog", expiresAt: 5000 },
      ],
    };
    state = reducer(state, tapTarget(1, 1000, 3));
    expect(state).toMatchObject({ score: 15, hitsThisLevel: 1 });
    state = reducer(state, tapTarget(2, 1001, 3));
    expect(state).toMatchObject({ score: 45, hitsThisLevel: 2 });
    state = reducer(state, tapTarget(3, 1002, 3));
    expect(state).toMatchObject({ score: 40, hitsThisLevel: 2, reminderFriend: "squirrel", reminderPenalty: 5 });
    state = reducer(state, tapTarget(4, 1003, 3));
    expect(state).toMatchObject({ score: 35, hitsThisLevel: 2, reminderFriend: "hedgehog", reminderPenalty: 5 });
    const almostComplete = { ...state, hitsThisLevel: 19, targets: [{ id: 5, position: 0, kind: "corn", expiresAt: 5000 }] };
    expect(reducer(almostComplete, tapTarget(5, 1004, 3))).toMatchObject({ score: 65, levelComplete: true, currentLevel: 2 });
  });

  it("scores carrots once, leaves other targets, and penalizes Peter without going below zero", () => {
    let state = reducer(undefined, startGame());
    state = {
      ...state,
      targets: [
        { id: 1, position: 0, kind: "carrot", expiresAt: 5000 },
        { id: 2, position: 1, kind: "peter", expiresAt: 5000 },
        { id: 3, position: 2, kind: "carrot", expiresAt: 5000 },
      ],
    };
    state = reducer(state, tapTarget(1, 1000, 8));
    expect(state).toMatchObject({ score: 8, hitsThisLevel: 1 });
    expect(state.targets.map((target) => target.id)).toEqual([2, 3]);
    expect(reducer(state, tapTarget(1, 1001, 8))).toEqual(state);
    state = reducer(state, tapTarget(2, 1100, 8));
    expect(state).toMatchObject({ score: 3, hitsThisLevel: 1, reminderUntil: 3600, reminderPenalty: 5 });
    expect(state.targets.map((target) => target.id)).toEqual([3]);
    const expired = reducer(state, tapTarget(3, 5000, 8));
    expect(expired).toMatchObject({ score: 3, hitsThisLevel: 1, targets: [] });
    state = { ...state, targets: [{ id: 4, position: 0, kind: "peter", expiresAt: 5000 }] };
    expect(reducer(state, tapTarget(4, 1200, 8))).toMatchObject({ score: 0, reminderPenalty: 3 });
    expect(reducer(state, tickGarden(3600, 0, 1)).reminderUntil).toBeNull();
  });

  it("advances after twenty vegetables and finishes after ten levels", () => {
    let state = reducer(undefined, startGame("hard"));
    for (let level = 1; level <= 10; level += 1) {
      for (let i = 0; i < 20; i += 1) {
        state = collect(state, i);
        if (i === 9 || i === 18) expect(state).toMatchObject({ isPlaying: true, levelComplete: false, hitsThisLevel: i + 1 });
      }
      if (level < 10) {
        expect(state).toMatchObject({ currentLevel: level + 1, isPlaying: false, levelComplete: true, targets: [] });
        const score = state.score;
        state = reducer(state, nextLevel());
        expect(state).toMatchObject({ score, hitsThisLevel: 0, isPlaying: true, difficulty: "hard" });
      }
    }
    expect(state).toMatchObject({ currentLevel: 10, isPlaying: false, gameOver: true, score: 600 });
    expect(reducer(state, nextLevel())).toEqual(state);
  });

  it("clears targets between visits and preserves difficulty selection", () => {
    let state = reducer(undefined, startGame("hard"));
    state = reducer(state, tickGarden(0, 0, 1));
    state = reducer(state, tickGarden(500, 0, 1));
    state = reducer(state, clearTargets());
    expect(state).toMatchObject({ targets: [], nextSpawnAt: null, difficulty: "hard" });
    expect(reducer(state, startGame("medium"))).toMatchObject({ difficulty: "medium", currentLevel: 1, score: 0 });
    expect(() => reducer(state, startGame("unknown"))).toThrow("Invalid Peter Rabbit difficulty");
  });

  it("makes each difficulty and successive level faster without eliminating reaction time", () => {
    for (let level = 1; level <= 10; level += 1) {
      expect(visibilityForLevel("medium", level)).toBeLessThan(visibilityForLevel("easy", level));
      expect(visibilityForLevel("hard", level)).toBeLessThan(visibilityForLevel("medium", level));
      expect(visibilityForLevel("hard", level)).toBeGreaterThan(0);
      if (level > 1) expect(visibilityForLevel("hard", level)).toBeLessThan(visibilityForLevel("hard", level - 1));
    }
  });
});
