import { createSlice } from "@reduxjs/toolkit";

export const HITS_PER_LEVEL = 10;

const initialState = {
  currentLevel: 1,
  score: 0,
  isPlaying: false,
  gameOver: false,
  levelComplete: false,
  hitsThisLevel: 0,
};

const whackAMoleSlice = createSlice({
  name: "whackAMole",
  initialState,
  reducers: {
    startGame(state) {
      state.isPlaying = true;
      state.gameOver = false;
      state.currentLevel = 1;
      state.score = 0;
      state.hitsThisLevel = 0;
      state.levelComplete = false;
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
