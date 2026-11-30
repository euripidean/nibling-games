import { createSlice } from "@reduxjs/toolkit";
import { createPuzzle, SNAP } from "./jigsawUtils";

const BEST_KEY = "nibling-jigsaw-best";
const loadBest = () => {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(BEST_KEY)) || {};
  } catch {
    return {};
  }
};
export const saveBest = (best) => {
  try {
    globalThis.localStorage?.setItem(BEST_KEY, JSON.stringify(best));
  } catch {
    // Saving best times is optional.
  }
};

const emptyState = (best = {}) => ({
  phase: "setup", // "setup" | "playing" | "won"
  mode: "untimed", // "timed" | "untimed"
  target: 12,
  image: null, // { src, width, height }
  rows: 0,
  cols: 0,
  bw: 0,
  bh: 0,
  cw: 0,
  ch: 0,
  pad: 0,
  vEdges: [],
  hEdges: [],
  pieces: [],
  zCounter: 0,
  elapsed: 0,
  newBest: false,
  best, // fastest time in seconds, keyed by piece count
});

const jigsawSlice = createSlice({
  name: "jigsaw",
  initialState: emptyState(loadBest()),
  reducers: {
    start: {
      // Cutting the picture involves randomness, so it happens here rather than in the reducer.
      prepare: ({ image, target, mode }) => ({
        payload: {
          image,
          target,
          mode,
          ...createPuzzle({ width: image.width, height: image.height, target }),
        },
      }),
      reducer: (state, action) => ({
        ...emptyState(state.best),
        ...action.payload,
        phase: "playing",
        zCounter: action.payload.pieces.length,
      }),
    },
    movePiece: (state, action) => {
      if (state.phase !== "playing") return;
      const { id, x, y } = action.payload;
      const piece = state.pieces.find((p) => p.id === id);
      if (!piece || piece.placed) return;

      const homeX = piece.col * state.cw;
      const homeY = piece.row * state.ch;
      if (Math.hypot(x - homeX, y - homeY) <= SNAP * Math.min(state.cw, state.ch)) {
        piece.x = homeX;
        piece.y = homeY;
        piece.placed = true;
      } else {
        piece.x = x;
        piece.y = y;
        piece.z = ++state.zCounter;
      }

      if (state.pieces.every((p) => p.placed)) {
        state.phase = "won";
        if (state.mode === "timed") {
          const key = String(state.pieces.length);
          const previous = state.best[key];
          if (previous === undefined || state.elapsed < previous) {
            state.best[key] = state.elapsed;
            state.newBest = true;
          }
        }
      }
    },
    tick: (state) => {
      if (state.phase === "playing") state.elapsed += 1;
    },
    backToSetup: (state) => emptyState(state.best),
  },
});

export const { start, movePiece, tick, backToSetup } = jigsawSlice.actions;
export const selectJigsaw = (state) => state.jigsaw;
export default jigsawSlice.reducer;
