import { createSlice } from "@reduxjs/toolkit";

export const VEGETABLES_PER_LEVEL = 20;
export const PETER_PENALTY = 5;
export const PETER_DIFFICULTIES = {
  easy: { visibility: 2500, peterChance: 0.25, maxTargets: 3 },
  medium: { visibility: 1850, peterChance: 0.3, maxTargets: 4 },
  hard: { visibility: 1300, peterChance: 0.35, maxTargets: 5 },
};
export const visibilityForLevel = (difficulty, level) => PETER_DIFFICULTIES[difficulty].visibility - (level - 1) * 75;

const GRID_SIZE = 9;
const FIRST_APPEARANCE_DELAY = 500;
const REMINDER_DURATION = 2500;
const FRIENDS = ["peter", "squirrel", "hedgehog"];
const BONUS_POINTS = { broccoli: 15, corn: 30 };

const initialState = {
  currentLevel: 1,
  score: 0,
  isPlaying: false,
  gameOver: false,
  levelComplete: false,
  hitsThisLevel: 0,
  difficulty: "easy",
  targets: [],
  nextSpawnAt: null,
  nextTargetId: 0,
  reminderUntil: null,
  reminderPenalty: 0,
  reminderFriend: null,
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
      state.targets = [];
      state.nextSpawnAt = null;
      state.nextTargetId = 0;
      state.reminderUntil = null;
      state.reminderPenalty = 0;
      state.reminderFriend = null;
    },
    tickGarden: {
      prepare: (now = performance.now(), positionRoll = Math.random(), kindRoll = Math.random(), friendRoll = Math.random()) => ({
        payload: { now, positionRoll, kindRoll, friendRoll },
      }),
      reducer: (state, { payload: { now, positionRoll, kindRoll, friendRoll } }) => {
        if (!state.isPlaying) return;
        if (state.reminderUntil !== null && now >= state.reminderUntil) state.reminderUntil = null;
        if (state.targets.some((target) => now >= target.expiresAt)) {
          state.targets = state.targets.filter((target) => now < target.expiresAt);
        }
        if (state.nextSpawnAt === null) {
          state.nextSpawnAt = now + FIRST_APPEARANCE_DELAY;
          return;
        }
        const settings = PETER_DIFFICULTIES[state.difficulty];
        if (now < state.nextSpawnAt || state.targets.length >= settings.maxTargets) return;
        const available = Array.from({ length: GRID_SIZE }, (_, position) => position)
          .filter((position) => !state.targets.some((target) => target.position === position));
        const visibility = visibilityForLevel(state.difficulty, state.currentLevel);
        const hasVegetable = state.targets.some((target) => !FRIENDS.includes(target.kind));
        const canSpawnFriend = hasVegetable && !state.targets.some((target) => FRIENDS.includes(target.kind));
        let kind = "carrot";
        if (canSpawnFriend && kindRoll < settings.peterChance) {
          kind = FRIENDS[Math.floor(friendRoll * FRIENDS.length)];
        } else if (hasVegetable) {
          const vegetableRoll = canSpawnFriend
            ? (kindRoll - settings.peterChance) / (1 - settings.peterChance) : kindRoll;
          kind = vegetableRoll < 0.1 ? "corn" : vegetableRoll < 0.3 ? "broccoli" : "carrot";
        }
        state.targets.push({
          id: state.nextTargetId++, position: available[Math.floor(positionRoll * available.length)],
          kind, expiresAt: now + visibility,
        });
        state.nextSpawnAt = now + Math.max(50, Math.floor(visibility / (settings.maxTargets + 2)));
      },
    },
    tapTarget: {
      prepare: (id, now = performance.now(), points = Math.floor(Math.random() * 8) + 3) => ({
        payload: { id, now, points },
      }),
      reducer: (state, { payload: { id, now, points } }) => {
        if (!state.isPlaying) return;
        const index = state.targets.findIndex((target) => target.id === id);
        if (index === -1) return;
        const [target] = state.targets.splice(index, 1);
        if (now >= target.expiresAt) return;
        if (FRIENDS.includes(target.kind)) {
          state.reminderPenalty = Math.min(state.score, PETER_PENALTY);
          state.score -= state.reminderPenalty;
          state.reminderUntil = now + REMINDER_DURATION;
          state.reminderFriend = target.kind;
          return;
        }
        state.reminderUntil = null;
        state.score += BONUS_POINTS[target.kind] ?? points;
        state.hitsThisLevel += 1;
        if (state.hitsThisLevel === VEGETABLES_PER_LEVEL) {
          state.isPlaying = false;
          state.targets = [];
          state.nextSpawnAt = null;
          if (state.currentLevel < 10) {
            state.levelComplete = true;
            state.currentLevel += 1;
          } else {
            state.gameOver = true;
          }
        }
      },
    },
    clearTargets(state) {
      state.targets = [];
      state.nextSpawnAt = null;
      state.reminderUntil = null;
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
  tickGarden,
  tapTarget,
  clearTargets,
  nextLevel,
  endGame,
  resetGame,
} = whackAMoleSlice.actions;

export default whackAMoleSlice.reducer;
