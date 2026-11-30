import { createSlice } from "@reduxjs/toolkit";

// World is 400 x 600 units; the component scales it to fit the screen.
export const W = 400;
export const H = 600;
export const FLOOR_Y = 550; // top of the sandy seabed
export const SWIMMER_X = 100;
export const SWIMMER_R = 14; // hitbox radius, a little smaller than the drawing
export const CORAL_W = 64;
export const GAP = 190; // generous for little swimmers
export const SPACING = 230; // horizontal distance between coral columns
export const SPEED = 2.4;
export const GRAVITY = 0.3;
export const FLAP = -6;
export const MAX_FALL = 7;

const MARGIN = 50;
const MIN_GAP_Y = MARGIN + GAP / 2;
const MAX_GAP_Y = FLOOR_Y - MARGIN - GAP / 2;

const BEST_KEY = "nibling-reef-swim-best";
const loadBest = () => {
  try {
    return Number(globalThis.localStorage?.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
};
export const saveBest = (best) => {
  try {
    globalThis.localStorage?.setItem(BEST_KEY, String(best));
  } catch {
    // Saving the best score is optional.
  }
};

export const startState = (best = 0) => ({
  status: "ready", // "ready" | "playing" | "over"
  y: H / 2,
  vy: 0,
  corals: [], // { id, x, gapY, passed }
  nextId: 1,
  sinceSpawn: SPACING, // so the first coral appears straight away
  score: 0,
  best,
});

// Circle vs the two rectangles of a coral column.
export function hitsCoral(y, coral) {
  const nearestX = Math.max(coral.x, Math.min(SWIMMER_X, coral.x + CORAL_W));
  const gapTop = coral.gapY - GAP / 2;
  const gapBottom = coral.gapY + GAP / 2;
  const dx = SWIMMER_X - nearestX;
  const clampedTop = Math.max(0, Math.min(y, gapTop));
  const clampedBottom = Math.max(gapBottom, Math.min(y, H));
  const dyTop = y - clampedTop;
  const dyBottom = y - clampedBottom;
  const r2 = SWIMMER_R * SWIMMER_R;
  return dx * dx + dyTop * dyTop < r2 || dx * dx + dyBottom * dyBottom < r2;
}

const reefSwimSlice = createSlice({
  name: "reefSwim",
  initialState: startState(loadBest()),
  reducers: {
    flap: (state) => {
      if (state.status === "over") return;
      state.status = "playing";
      state.vy = FLAP;
    },
    // `random` (0-1) decides where a new coral's gap goes; supplied here so the
    // reducer itself stays pure.
    tick: {
      prepare: (random = Math.random()) => ({ payload: random }),
      reducer: (state, action) => {
        if (state.status !== "playing") return;

        state.vy = Math.min(state.vy + GRAVITY, MAX_FALL);
        state.y += state.vy;
        if (state.y < SWIMMER_R) {
          state.y = SWIMMER_R;
          state.vy = 0;
        }

        for (const coral of state.corals) coral.x -= SPEED;
        state.corals = state.corals.filter((c) => c.x + CORAL_W > 0);
        state.sinceSpawn += SPEED;
        if (state.sinceSpawn >= SPACING) {
          state.corals.push({
            id: state.nextId++,
            x: W,
            gapY: MIN_GAP_Y + action.payload * (MAX_GAP_Y - MIN_GAP_Y),
            passed: false,
          });
          state.sinceSpawn = 0;
        }

        for (const coral of state.corals) {
          if (!coral.passed && coral.x + CORAL_W < SWIMMER_X - SWIMMER_R) {
            coral.passed = true;
            state.score += 1;
          }
        }

        const crashed =
          state.y + SWIMMER_R >= FLOOR_Y || state.corals.some((c) => hitsCoral(state.y, c));
        if (crashed) {
          state.status = "over";
          state.best = Math.max(state.best, state.score);
        }
      },
    },
    restart: (state) => startState(state.best),
  },
});

export const { flap, tick, restart } = reefSwimSlice.actions;
export const selectReefSwim = (state) => state.reefSwim;
export default reefSwimSlice.reducer;
