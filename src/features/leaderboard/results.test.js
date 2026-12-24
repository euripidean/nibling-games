import { describe, expect, it } from "vitest";
import { isBetter, scoreEvent } from "./results";

describe("leaderboard results", () => {
  it("records completed games only, with Reef Swim difficulty", () => {
    expect(scoreEvent("reefSwim", { status: "playing" }, { status: "over", difficulty: "medium", score: 4 }))
      .toEqual({ game: "reefSwim", variant: "medium", value: 4 });
    expect(scoreEvent("reefSwim", { status: "over" }, { status: "over", difficulty: "medium", score: 4 })).toBeNull();
    expect(scoreEvent("tetris", { gameOver: false }, { gameOver: true, score: 42 }))
      .toEqual({ game: "tetris", variant: "standard", value: 42 });
    expect(scoreEvent("titanicQuiz", { finished: false }, { finished: true, score: 8 }))
      .toEqual({ game: "titanicQuiz", variant: "standard", value: 8 });
  });

  it("does not record jigsaw completions", () => {
    const won = { phase: "won", mode: "timed", pieces: Array(12).fill({}), elapsed: 85 };
    expect(scoreEvent("jigsaw", { phase: "playing" }, won)).toBeNull();
    expect(scoreEvent("jigsaw", { phase: "playing" }, { ...won, mode: "untimed" })).toBeNull();
  });

  it("records a Reef Swim victory once", () => {
    const won = { status: "won", difficulty: "easy", score: 15 };
    expect(scoreEvent("reefSwim", { status: "playing" }, won))
      .toEqual({ game: "reefSwim", variant: "easy", value: 15 });
    expect(scoreEvent("reefSwim", won, won)).toBeNull();
    expect(scoreEvent("reefSwim", won, { ...won, status: "over" })).toBeNull();
  });

  it("records carrot scores on level completion and at the end", () => {
    const playing = { isPlaying: true };
    expect(scoreEvent("whackAMole", playing, { levelComplete: true, score: 66 }))
      .toEqual({ game: "whackAMole", variant: "carrots-easy", value: 66 });
    expect(scoreEvent("whackAMole", playing, { gameOver: true, score: 600 }).value).toBe(600);
    expect(scoreEvent("whackAMole", { isPlaying: false }, { levelComplete: true, score: 66 })).toBeNull();
  });

  it("compares best times in the opposite direction to scores", () => {
    expect(isBetter("jigsaw", 30, 60)).toBe(true);
    expect(isBetter("jigsaw", 90, 60)).toBe(false);
    expect(isBetter("tetris", 90, 60)).toBe(true);
    expect(isBetter("tetris", 0, undefined)).toBe(true);
  });

  it("records a unified maze score only on escape", () => {
    const won = { status: "won", difficulty: "easy", collected: 3, elapsedSeconds: 42 };
    expect(scoreEvent("mineMaze", { status: "playing" }, won))
      .toEqual({ game: "mineMaze", variant: "points", value: 318 });
    expect(scoreEvent("mineMaze", won, won)).toBeNull();
    expect(scoreEvent("mineMaze", { status: "playing" }, { ...won, status: "lost" })).toBeNull();
    expect(isBetter("mineMaze", 320, 318, "points")).toBe(true);
    expect(isBetter("mineMaze", 300, 318, "points")).toBe(false);
  });

  it("uses the same maze record for timed difficulties", () => {
    const escaped = { status: "won", difficulty: "hard", collected: 5, elapsedSeconds: 20 };
    expect(scoreEvent("mineMaze", { status: "playing" }, escaped))
      .toEqual({ game: "mineMaze", variant: "points", value: 1620 });
    expect(scoreEvent("mineMaze", { status: "playing" }, { ...escaped, difficulty: "medium", collected: 6, elapsedSeconds: 15 }))
      .toEqual({ game: "mineMaze", variant: "points", value: 1290 });
    expect(scoreEvent("whackAMole", { isPlaying: true }, { gameOver: true, difficulty: "hard", score: 20 }))
      .toEqual({ game: "whackAMole", variant: "carrots-hard", value: 20 });
  });
});
