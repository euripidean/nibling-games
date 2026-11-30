import { createSlice } from "@reduxjs/toolkit";
import {
  addBlockToGrid,
  canMoveTo,
  clearRows,
  defaultState,
  nextRotation,
  randomShape,
  SPAWN_X,
  SPAWN_Y,
} from "./tetrisUtils";
import { DEFAULT_THEME, THEMES } from "./themes";

// Randomness is supplied by action `prepare` callbacks so reducers stay pure.
const tetrisSlice = createSlice({
  name: "tetris",
  initialState: { ...defaultState(), theme: DEFAULT_THEME },
  reducers: {
    pause: (state) => {
      state.isRunning = false;
    },
    resume: (state) => {
      state.isRunning = true;
    },
    setTheme: (state, action) => {
      if (THEMES[action.payload]) state.theme = action.payload;
    },
    moveLeft: (state) => {
      const { shape, grid, x, y, rotation } = state;
      if (!state.gameOver && canMoveTo(shape, grid, x - 1, y, rotation)) state.x -= 1;
    },
    moveRight: (state) => {
      const { shape, grid, x, y, rotation } = state;
      if (!state.gameOver && canMoveTo(shape, grid, x + 1, y, rotation)) state.x += 1;
    },
    rotate: (state) => {
      const { shape, grid, x, y, rotation } = state;
      const newRotation = nextRotation(shape, rotation);
      if (!state.gameOver && canMoveTo(shape, grid, x, y, newRotation)) {
        state.rotation = newRotation;
      }
    },
    moveDown: {
      // `incoming` is the shape that will follow the next one.
      prepare: (incoming = randomShape()) => ({ payload: incoming }),
      reducer: (state, action) => {
        if (state.gameOver) return;
        const { x, y, shape, grid, rotation, nextShape } = state;
        if (canMoveTo(shape, grid, x, y + 1, rotation)) {
          state.y = y + 1;
          return;
        }
        const { newGrid, gameOver } = addBlockToGrid(shape, grid, x, y, rotation);
        if (gameOver) {
          state.gameOver = true;
          return;
        }
        const { newGrid: cleared, points } = clearRows(newGrid);
        state.grid = cleared;
        state.score += points;
        state.shape = nextShape;
        state.nextShape = action.payload;
        state.x = SPAWN_X;
        state.y = SPAWN_Y;
        state.rotation = 0;
      },
    },
    restart: {
      prepare: (shape, nextShape) => ({ payload: defaultState(shape, nextShape) }),
      reducer: (state, action) => ({ ...action.payload, theme: state.theme }),
    },
  },
});

export const { pause, resume, setTheme, moveLeft, moveRight, rotate, moveDown, restart } =
  tetrisSlice.actions;

export const selectTetris = (state) => state.tetris;
export default tetrisSlice.reducer;
