import { createSlice } from "@reduxjs/toolkit";

// The world keeps a fixed height; its width follows the viewport.
export const W = 400;
export const H = 600;
export const FLOOR_Y = 550; // top of the sandy seabed
export const SWIMMER_X = 100;
export const SWIMMER_R = 14; // hitbox radius, a little smaller than the drawing
export const CORAL_W = 64;
export const GAP = 190; // generous for little swimmers
export const SPACING = 230; // horizontal distance between coral columns
export const SPEED = 2.4;
const SPEED_BOOST = 2;
export const GRAVITY = 0.3;
export const FLAP = -6;
export const MAX_FALL = 7;
export const JELLY_R = 15; // bell hitbox radius
export const JELLY_BOB = 30; // how far a jellyfish drifts up and down
export const SONG_EVERY = 10 * W; // fixed swimming distance between seahorse visits
export const JELLY_FREE = 5 * W; // fixed jellyfish-free distance after the song
export const SONG_TICKS = 150; // how long the song lasts (about 2.5s)
export const FLEE_SPEED = 4;
export const EASY_GOAL = 15;
export const MAX_BOOSTS = 3;
export const BOOST_EVERY = { medium: 3, hard: 5 };
export const DIFFICULTIES = {
  easy: { gap: 310, speed: 1.5, spacing: 280, gravity: 0.18, flap: -4.5, maxFall: 4.5, jellyChance: 0 },
  medium: { gap: 250, speed: 1.95, spacing: 255, gravity: 0.24, flap: -5.2, maxFall: 5.5, jellyChance: 0.35 },
  hard: { gap: GAP, speed: SPEED, spacing: SPACING, gravity: GRAVITY, flap: FLAP, maxFall: MAX_FALL, jellyChance: 0.75 },
};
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
const MARGIN = 50;

const BEST_KEY = "nibling-reef-swim-best";
const bestKey = (difficulty) => difficulty === "hard" ? BEST_KEY : `${BEST_KEY}-${difficulty}`;
const loadBest = (difficulty) => {
  try {
    return Number(globalThis.localStorage?.getItem(bestKey(difficulty))) || 0;
  } catch {
    return 0;
  }
};
export const saveBest = (best, difficulty = "hard") => {
  try {
    globalThis.localStorage?.setItem(bestKey(difficulty), String(best));
  } catch {
    // Saving the best score is optional.
  }
};

export const startState = (best = 0, worldWidth = W, difficulty = "hard") => ({
  status: "ready", // "ready" | "playing" | "over" | "won"
  difficulty,
  worldWidth,
  y: H / 2,
  vy: 0,
  corals: [], // { id, x, gapY, passed }
  nextId: 1,
  jellies: [], // { id, x, baseY, phase }
  distance: 0,
  songsPlayed: 0,
  jellyFreeUntil: 0, // distance before which no jellyfish appear
  seahorse: null, // { x, phase: "arriving" | "singing" | "leaving", age }
  sinceSpawn: DIFFICULTIES[difficulty].spacing, // so the first coral appears straight away
  score: 0,
  best,
  boosts: 1,
});

// Circle vs the two rectangles of a coral column.
export function hitsCoral(y, coral, gap = GAP) {
  const nearestX = Math.max(coral.x, Math.min(SWIMMER_X, coral.x + CORAL_W));
  const gapTop = coral.gapY - gap / 2;
  const gapBottom = coral.gapY + gap / 2;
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
  initialState: startState(loadBest("easy"), W, "easy"),
  reducers: {
    resizeWorld: (state, action) => {
      state.worldWidth = action.payload;
    },
    selectDifficulty: {
      prepare: (difficulty) => {
        if (!Object.hasOwn(DIFFICULTIES, difficulty)) throw new Error(`Unknown Reef Swim difficulty: ${difficulty}`);
        return { payload: { difficulty, best: loadBest(difficulty) } };
      },
      reducer: (state, action) => {
        if (state.status !== "ready") return;
        state.difficulty = action.payload.difficulty;
        state.best = action.payload.best;
        state.sinceSpawn = DIFFICULTIES[state.difficulty].spacing;
      },
    },
    flap: (state) => {
      if (state.status === "over" || state.status === "won") return;
      state.status = "playing";
      state.vy = DIFFICULTIES[state.difficulty].flap;
    },
    useBoost: (state) => {
      if (state.status === "playing" && state.difficulty !== "easy" && state.boosts > 0) {
        state.boosts -= 1;
      }
    },
    // `random` (0-1) decides where a new coral's gap goes and `jellyRandom` (0-1)
    // whether/where a jellyfish floats between columns; both are supplied here
    // so the reducer itself stays pure.
    tick: {
      prepare: (random = Math.random(), jellyRandom = Math.random(), boosting = false) => ({
        payload: { random, jellyRandom, boosting },
      }),
      reducer: (state, action) => {
        if (state.status !== "playing") return;
        const { gap, speed: normalSpeed, spacing, gravity, maxFall, jellyChance } = DIFFICULTIES[state.difficulty];
        const speed = normalSpeed * (action.payload.boosting ? SPEED_BOOST : 1);

        state.vy = Math.min(state.vy + gravity, maxFall);
        state.y += state.vy;
        if (state.y < SWIMMER_R) {
          state.y = SWIMMER_R;
          state.vy = 0;
        }

        for (const coral of state.corals) coral.x -= speed;
        state.corals = state.corals.filter((c) => c.x + CORAL_W > 0);
        state.distance += speed;
        if (jellyChance > 0 && !state.seahorse && Math.floor(state.distance / SONG_EVERY) > state.songsPlayed) {
          state.songsPlayed += 1;
          state.seahorse = { x: state.worldWidth + 30, phase: "arriving", age: 0 };
        }
        const horse = state.seahorse;
        if (horse) {
          if (horse.phase === "arriving") {
            horse.x -= speed + 1;
            if (horse.x <= state.worldWidth - 80) {
              horse.phase = "singing";
              for (const jelly of state.jellies) jelly.fleeing = true;
              state.jellyFreeUntil = state.distance + JELLY_FREE;
            }
          } else if (horse.phase === "singing") {
            horse.age += 1;
            if (horse.age >= SONG_TICKS) horse.phase = "leaving";
          } else {
            horse.x += speed + 1;
            if (horse.x > state.worldWidth + 40) state.seahorse = null;
          }
        }

        for (const jelly of state.jellies) {
          jelly.phase += 0.05;
          if (jelly.fleeing) {
            jelly.baseY -= FLEE_SPEED;
            jelly.x += FLEE_SPEED - speed;
          } else {
            jelly.x -= speed;
          }
        }
        state.jellies = state.jellies.filter(
          (j) => j.x + JELLY_R > 0 && (!j.fleeing || (j.x - JELLY_R < state.worldWidth + 40 && j.baseY > -JELLY_BOB - 40)),
        );
        state.sinceSpawn += speed;
        if (state.sinceSpawn >= spacing) {
          const { random, jellyRandom } = action.payload;
          const isFirst = state.nextId === 1;
          state.corals.push({
            id: state.nextId++,
            x: state.worldWidth,
            gapY: MARGIN + gap / 2 + random * (FLOOR_Y - 2 * MARGIN - gap),
            passed: false,
          });
          state.sinceSpawn = 0;
          // Float a jellyfish in the open water between this column and the next.
          if (!isFirst && !state.seahorse && state.distance >= state.jellyFreeUntil && jellyRandom < jellyChance) {
            const t = jellyRandom / jellyChance;
            state.jellies.push({
              id: state.nextId++,
              x: state.worldWidth + spacing / 2 + CORAL_W / 2,
              baseY: JELLY_MIN_Y + t * (JELLY_MAX_Y - JELLY_MIN_Y),
              phase: random * Math.PI * 2,
            });
          }
        }

        for (const coral of state.corals) {
          if (!coral.passed && coral.x + CORAL_W < SWIMMER_X - SWIMMER_R) {
            coral.passed = true;
            state.score += 1;
            const boostEvery = BOOST_EVERY[state.difficulty];
            if (boostEvery && state.score % boostEvery === 0) {
              state.boosts = Math.min(MAX_BOOSTS, state.boosts + 1);
            }
          }
        }

        const crashed =
          state.y + SWIMMER_R >= FLOOR_Y ||
          state.corals.some((c) => hitsCoral(state.y, c, gap)) ||
          state.jellies.some((j) => hitsJelly(state.y, j));
        if (crashed) {
          state.status = "over";
          state.best = Math.max(state.best, state.score);
        } else if (state.difficulty === "easy" && state.score >= EASY_GOAL) {
          state.status = "won";
          state.best = Math.max(state.best, state.score);
        }
      },
    },
    restart: (state) => startState(state.best, state.worldWidth, state.difficulty),
  },
});

export const { flap, tick, restart, resizeWorld, selectDifficulty, useBoost } = reefSwimSlice.actions;
export const selectReefSwim = (state) => state.reefSwim;
export default reefSwimSlice.reducer;
