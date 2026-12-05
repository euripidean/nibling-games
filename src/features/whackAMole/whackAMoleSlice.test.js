import { describe, expect, it } from "vitest";
import reducer, { hitMole, nextLevel, startGame } from "./whackAMoleSlice";

describe("whack-a-mole level progression", () => {
  it("advances on the tenth catch and waits for the player", () => {
    let state = reducer(undefined, startGame());
    for (let i = 0; i < 9; i++) state = reducer(state, hitMole());
    expect(state).toMatchObject({ currentLevel: 1, hitsThisLevel: 9, isPlaying: true });

    state = reducer(state, hitMole());
    expect(state).toMatchObject({
      currentLevel: 2,
      hitsThisLevel: 10,
      isPlaying: false,
      levelComplete: true,
    });
    expect(reducer(state, hitMole())).toEqual(state);

    const score = state.score;
    state = reducer(state, nextLevel());
    expect(state).toMatchObject({
      currentLevel: 2,
      hitsThisLevel: 0,
      score,
      isPlaying: true,
      levelComplete: false,
    });
  });

  it("finishes after ten catches in each of the ten levels", () => {
    let state = reducer(undefined, startGame());
    for (let level = 1; level <= 10; level++) {
      for (let i = 0; i < 10; i++) state = reducer(state, hitMole());
      if (level < 10) state = reducer(state, nextLevel());
    }
    expect(state).toMatchObject({ currentLevel: 10, isPlaying: false, gameOver: true });
    expect(reducer(state, nextLevel())).toEqual(state);
  });
});
