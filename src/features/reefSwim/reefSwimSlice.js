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
export const JELLY_R = 15; // bell hitbox radius
export const JELLY_BOB = 30; // how far a jellyfish drifts up and down
export const SONG_EVERY = 10 * W; // a seahorse visits every 10 screens of swimming
export const JELLY_FREE = 5 * W; // jellyfish stay away for 5 screens after the song
export const SEAHORSE_STOP_X = W - 80;
export const SONG_TICKS = 150; // how long the song lasts (about 2.5s)
export const FLEE_SPEED = 4;
const SINGING_PHRASES = ["Shoo, jellyfish!", "Swim along, little fish!", "Nothing to fear now!", "The coast is clear!"];
// What the seahorse says at each moment of its visit.
export function seahorsePhrase(horse) {
  if (!horse) return "";
  if (horse.phase === "arriving") return "Don't worry, I'll help!";
  if (horse.phase === "leaving") return "Swim safe! Bye!";
  const i = Math.min(SINGING_PHRASES.length - 1, Math.floor((horse.age / SONG_TICKS) * SINGING_PHRASES.length));
  return SINGING_PHRASES[i];
}

const JELLY_MIN_Y = 70;
const JELLY_MAX_Y = FLOOR_Y - 70;
const JELLY_CHANCE = 0.75;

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
  jellies: [], // { id, x, baseY, phase }
  distance: 0,
  songsPlayed: 0,
  jellyFreeUntil: 0, // distance before which no jellyfish appear
  seahorse: null, // { x, phase: "arriving" | "singing" | "leaving", age }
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

export const jellyY = (j) => j.baseY + Math.sin(j.phase) * JELLY_BOB;

export function hitsJelly(y, jelly) {
  if (jelly.fleeing) return false;
  const dx = SWIMMER_X - jelly.x;
  const dy = y - jellyY(jelly);
  const r = SWIMMER_R + JELLY_R;
  return dx * dx + dy * dy < r * r;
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
    // `random` (0-1) decides where a new coral's gap goes and `jellyRandom` (0-1)
    // whether/where a jellyfish floats between columns; both are supplied here
    // so the reducer itself stays pure.
    tick: {
      prepare: (random = Math.random(), jellyRandom = Math.random()) => ({
        payload: { random, jellyRandom },
      }),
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
        state.distance += SPEED;
        if (!state.seahorse && Math.floor(state.distance / SONG_EVERY) > state.songsPlayed) {
          state.songsPlayed += 1;
          state.seahorse = { x: W + 30, phase: "arriving", age: 0 };
        }
        const horse = state.seahorse;
        if (horse) {
          if (horse.phase === "arriving") {
            horse.x -= SPEED + 1;
            if (horse.x <= SEAHORSE_STOP_X) {
              horse.phase = "singing";
              for (const jelly of state.jellies) jelly.fleeing = true;
              state.jellyFreeUntil = state.distance + JELLY_FREE;
            }
          } else if (horse.phase === "singing") {
            horse.age += 1;
            if (horse.age >= SONG_TICKS) horse.phase = "leaving";
          } else {
            horse.x += SPEED + 1;
            if (horse.x > W + 40) state.seahorse = null;
          }
        }

        for (const jelly of state.jellies) {
          jelly.phase += 0.05;
          if (jelly.fleeing) {
            jelly.baseY -= FLEE_SPEED;
            jelly.x += FLEE_SPEED - SPEED;
          } else {
            jelly.x -= SPEED;
          }
        }
        state.jellies = state.jellies.filter(
          (j) => j.x + JELLY_R > 0 && (!j.fleeing || (j.x - JELLY_R < W + 40 && j.baseY > -JELLY_BOB - 40)),
        );
        state.sinceSpawn += SPEED;
        if (state.sinceSpawn >= SPACING) {
          const { random, jellyRandom } = action.payload;
          const isFirst = state.nextId === 1;
          state.corals.push({
            id: state.nextId++,
            x: W,
            gapY: MIN_GAP_Y + random * (MAX_GAP_Y - MIN_GAP_Y),
            passed: false,
          });
          state.sinceSpawn = 0;
          // Float a jellyfish in the open water between this column and the next.
          if (!isFirst && !state.seahorse && state.distance >= state.jellyFreeUntil && jellyRandom < JELLY_CHANCE) {
            const t = jellyRandom / JELLY_CHANCE;
            state.jellies.push({
              id: state.nextId++,
              x: W + SPACING / 2 + CORAL_W / 2,
              baseY: JELLY_MIN_Y + t * (JELLY_MAX_Y - JELLY_MIN_Y),
              phase: random * Math.PI * 2,
            });
          }
        }

        for (const coral of state.corals) {
          if (!coral.passed && coral.x + CORAL_W < SWIMMER_X - SWIMMER_R) {
            coral.passed = true;
            state.score += 1;
          }
        }

        const crashed =
          state.y + SWIMMER_R >= FLOOR_Y ||
          state.corals.some((c) => hitsCoral(state.y, c)) ||
          state.jellies.some((j) => hitsJelly(state.y, j));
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
