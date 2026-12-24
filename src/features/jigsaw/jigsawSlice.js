import { createSlice } from "@reduxjs/toolkit";
import { createPuzzle, snapsHome } from "./jigsawUtils";

const emptyState = () => ({
  phase: "setup", // "setup" | "playing" | "won"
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
});

const jigsawSlice = createSlice({
  name: "jigsaw",
  initialState: emptyState(),
  reducers: {
    start: {
      // Cutting the picture involves randomness, so it happens here rather than in the reducer.
      prepare: ({ image, target }) => ({
        payload: {
          image,
          target,
          ...createPuzzle({ width: image.width, height: image.height, target }),
        },
      }),
      reducer: (_state, action) => ({
        ...emptyState(),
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
      if (snapsHome(piece, x, y, state.cw, state.ch)) {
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
      }
    },
    backToSetup: () => emptyState(),
  },
});

export const { start, movePiece, backToSetup } = jigsawSlice.actions;
export const selectJigsaw = (state) => state.jigsaw;
export default jigsawSlice.reducer;
