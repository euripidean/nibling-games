import { createSlice } from "@reduxjs/toolkit";

export const HITS_PER_LEVEL = 10;
export const PETER_DIFFICULTIES = {
  easy: { visibility: 2500, carrotChance: 0.25 },
  medium: { visibility: 1850, carrotChance: 0.3 },
  hard: { visibility: 1300, carrotChance: 0.35 },
};
export const visibilityForLevel = (difficulty, level) => PETER_DIFFICULTIES[difficulty].visibility - (level - 1) * 75;

const initialState = {
  currentLevel: 1,
  score: 0,
  isPlaying: false,
  gameOver: false,
  levelComplete: false,
  hitsThisLevel: 0,
  difficulty: "easy",
};

const whackAMoleSlice = createSlice({
  name: "whackAMole",
  initialState,
  reducers: {
    startGame(state, action) {
      const difficulty = action.payload ?? "easy";
      if (!Object.hasOwn(PETER_DIFFICULTIES, difficulty)) throw new Error("Invalid Peter Rabbit difficulty");
      state.isPlaying = true;
      state.gameOver = false;
      state.currentLevel = 1;
      state.score = 0;
      state.hitsThisLevel = 0;
      state.levelComplete = false;
      state.difficulty = difficulty;
    },
    hitMole(state) {
      if (!state.isPlaying) return;
      state.score += Math.floor(Math.random() * 8) + 3;
      state.hitsThisLevel += 1;
      if (state.hitsThisLevel === HITS_PER_LEVEL) {
        state.isPlaying = false;
        if (state.currentLevel < 10) {
          state.levelComplete = true;
          state.currentLevel += 1;
        } else {
          state.gameOver = true;
        }
      }
    },
    nextLevel(state) {
      if (!state.levelComplete) return;
      state.levelComplete = false;
      state.hitsThisLevel = 0;
      state.isPlaying = true;
    },
    endGame(state) {
      state.gameOver = true;
      state.isPlaying = false;
    },
    resetGame(state) {
      return initialState;
    },
  },
});

export const {
  startGame,
  hitMole,
  nextLevel,
  endGame,
  resetGame,
} = whackAMoleSlice.actions;

export default whackAMoleSlice.reducer;
