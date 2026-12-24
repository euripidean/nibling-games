import { createSlice } from "@reduxjs/toolkit";
import { shuffle } from "../../utils/random";

export const MAZE_SIZE = 11;
export const GEM_COUNT = 3;
export const START = { x: 1, y: 1 };
export const exitForSize = (size) => ({ x: size - 2, y: size - 2 });
export const EXIT = exitForSize(MAZE_SIZE);
export const MAZE_DIFFICULTIES = {
  easy: { size: MAZE_SIZE, gems: GEM_COUNT, seconds: null },
  medium: { size: 15, gems: 9, seconds: 60 },
  hard: { size: 17, gems: 9, seconds: 45 },
};

const WORM_STEP_MS = 1400;
const HARD_ESCAPE_ROUTES = 6;
const FIRST_FADE_MS = 20000;
const GEM_FADE_MS = 10000;
const DIRECTIONS = [[0, -1], [0, 1], [-1, 0], [1, 0]];

export function formatMazeTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function formatMazeDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const remainingSeconds = seconds % 60;
  const parts = [];
  if (hours) parts.push(`${hours} hour${hours === 1 ? "" : "s"}`);
  if (minutes) parts.push(`${minutes} minute${minutes === 1 ? "" : "s"}`);
  if (remainingSeconds || !parts.length) {
    parts.push(`${remainingSeconds} second${remainingSeconds === 1 ? "" : "s"}`);
  }
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];
}

export function createMaze(random = Math.random, gemCount = GEM_COUNT, { bypassExit = false, size = MAZE_SIZE, branching = false, escapeRoutes = 0 } = {}) {
  if (!Number.isInteger(size) || size < 5 || size % 2 === 0) throw new Error("Invalid maze size");
  if (!Number.isInteger(escapeRoutes) || escapeRoutes < 0) throw new Error("Invalid escape route count");
  const exit = exitForSize(size);
  // Reserve a gem-free dead end so there is always a wrong turn.
  const wrongTurn = branching ? { x: 1, y: size - 2 } : null;
  const cells = Array.from({ length: size }, () => Array(size).fill(0));
  const stack = [START];
  cells[START.y][START.x] = 1;

  while (stack.length) {
    const index = branching ? Math.floor(random() * stack.length) : stack.length - 1;
    const { x, y } = stack[index];
    const neighbors = [
      { x: x + 2, y }, { x: x - 2, y }, { x, y: y + 2 }, { x, y: y - 2 },
    ].filter((next) => next.x > 0 && next.x < size - 1 &&
      next.y > 0 && next.y < size - 1 && cells[next.y][next.x] === 0 &&
      !(wrongTurn && next.x === wrongTurn.x && next.y === wrongTurn.y));
    if (!neighbors.length) {
      stack.splice(index, 1);
      continue;
    }
    const next = neighbors[Math.floor(random() * neighbors.length)];
    cells[(y + next.y) / 2][(x + next.x) / 2] = 1;
    cells[next.y][next.x] = 1;
    stack.push(next);
  }

  if (bypassExit && cells[exit.y][exit.x - 1] && cells[exit.y - 1][exit.x]) {
    // Connect both approaches through the room diagonally above the exit.
    cells[exit.y - 1][exit.x - 2] = 1;
    cells[exit.y - 2][exit.x - 1] = 1;
  }

  if (wrongTurn) {
    const options = [{ x: wrongTurn.x, y: wrongTurn.y - 2 }, { x: wrongTurn.x + 2, y: wrongTurn.y }]
      .filter((neighbor) => neighbor.x !== exit.x || neighbor.y !== exit.y);
    const neighbor = options[Math.floor(random() * options.length)];
    cells[wrongTurn.y][wrongTurn.x] = 1;
    cells[(wrongTurn.y + neighbor.y) / 2][(wrongTurn.x + neighbor.x) / 2] = 1;
  }

  if (escapeRoutes) {
    const candidates = [];
    for (let y = 1; y < size - 1; y += 1) {
      for (let x = 1; x < size - 1; x += 1) {
        if (cells[y][x] || (x + y) % 2 === 0 ||
          (wrongTurn && Math.abs(x - wrongTurn.x) + Math.abs(y - wrongTurn.y) === 1)) continue;
        if ((cells[y][x - 1] && cells[y][x + 1]) || (cells[y - 1][x] && cells[y + 1][x])) {
          candidates.push({ x, y });
        }
      }
    }
    if (candidates.length < escapeRoutes) throw new Error("Not enough walls for escape routes");
    const remaining = shuffle(candidates, random);
    const opened = [];
    while (opened.length < escapeRoutes) {
      let best = 0;
      let bestDistance = -1;
      for (let i = 0; i < remaining.length; i += 1) {
        const distance = opened.length
          ? Math.min(...opened.map((cell) => Math.abs(cell.x - remaining[i].x) + Math.abs(cell.y - remaining[i].y)))
          : 0;
        if (distance > bestDistance) {
          best = i;
          bestDistance = distance;
        }
      }
      const [cell] = remaining.splice(best, 1);
      cells[cell.y][cell.x] = 1;
      opened.push(cell);
    }
  }

  const rooms = [];
  for (let y = 1; y < size - 1; y += 2) {
    for (let x = 1; x < size - 1; x += 2) {
      if ((x !== START.x || y !== START.y) && (x !== exit.x || y !== exit.y) &&
        !(wrongTurn && x === wrongTurn.x && y === wrongTurn.y)) rooms.push({ x, y });
    }
  }
  return { cells, gems: shuffle(rooms, random).slice(0, gemCount) };
}

function distancesFrom(cells, start) {
  const distances = new Map([[`${start.x},${start.y}`, 0]]);
  const queue = [start];
  for (let i = 0; i < queue.length; i += 1) {
    const { x, y } = queue[i];
    for (const [dx, dy] of DIRECTIONS) {
      const next = { x: x + dx, y: y + dy };
      const key = `${next.x},${next.y}`;
      if (cells[next.y]?.[next.x] && !distances.has(key)) {
        distances.set(key, distances.get(`${x},${y}`) + 1);
        queue.push(next);
      }
    }
  }
  return distances;
}

function wormSpawns(cells, gems) {
  const distances = distancesFrom(cells, START);
  const size = cells.length;
  const exit = exitForSize(size);
  const candidates = [];
  for (let y = 1; y < size - 1; y += 1) {
    for (let x = 1; x < size - 1; x += 1) {
      if (cells[y][x] && !(x === exit.x && y === exit.y) &&
        !gems.some((gem) => gem.x === x && gem.y === y)) {
        candidates.push({ x, y });
      }
    }
  }
  return candidates.sort((a, b) => distances.get(`${b.x},${b.y}`) - distances.get(`${a.x},${a.y}`)).slice(0, 2);
}

function advanceMaze(state, now) {
  if (state.status !== "playing" || !MAZE_DIFFICULTIES[state.difficulty]?.seconds) return;
  const deadline = state.startedAt + MAZE_DIFFICULTIES[state.difficulty].seconds * 1000;
  while (state.status === "playing") {
    const next = Math.min(deadline, state.nextWormAt ?? Infinity, state.nextGemFadeAt ?? Infinity);
    if (now < next) break;
    if (next === deadline) {
      state.status = "lost";
      state.lossReason = "time";
      break;
    }
    if (next === state.nextWormAt) {
      const distances = distancesFrom(state.cells, state.position);
      state.worms = state.worms.map((worm) => {
        const options = DIRECTIONS.map(([dx, dy]) => ({ x: worm.x + dx, y: worm.y + dy }))
          .filter(({ x, y }) => state.cells[y]?.[x]);
        return options.reduce((best, candidate) =>
          distances.get(`${candidate.x},${candidate.y}`) < distances.get(`${best.x},${best.y}`) ? candidate : best, worm);
      });
      state.nextWormAt += WORM_STEP_MS;
      if (state.worms.some((worm) => worm.x === state.position.x && worm.y === state.position.y)) {
        state.status = "lost";
        state.lossReason = "worm";
      }
    }
    if (state.status === "playing" && next === state.nextGemFadeAt) {
      state.gems.shift();
      state.nextGemFadeAt += GEM_FADE_MS;
    }
  }
}

const initialState = {
  cells: [],
  gems: [],
  position: START,
  collected: 0,
  startedAt: null,
  elapsedSeconds: null,
  status: "ready",
  exitLocked: false,
  difficulty: "easy",
  worms: [],
  nextWormAt: null,
  nextGemFadeAt: null,
  lossReason: null,
};

const mineMazeSlice = createSlice({
  name: "mineMaze",
  initialState,
  reducers: {
    startMaze: {
      prepare: (startedAt, difficulty = "easy") => {
        if (!Object.hasOwn(MAZE_DIFFICULTIES, difficulty)) throw new Error("Invalid maze difficulty");
        const time = startedAt ?? performance.now();
        const settings = MAZE_DIFFICULTIES[difficulty];
        const maze = createMaze(Math.random, settings.gems, {
          size: settings.size, bypassExit: difficulty !== "easy", branching: difficulty !== "easy",
          escapeRoutes: difficulty === "hard" ? HARD_ESCAPE_ROUTES : 0,
        });
        return { payload: {
          ...maze, difficulty, startedAt: time,
          worms: difficulty === "hard" ? wormSpawns(maze.cells, maze.gems) : [],
          nextWormAt: difficulty === "hard" ? time + WORM_STEP_MS : null,
          nextGemFadeAt: difficulty === "hard" ? time + FIRST_FADE_MS : null,
        } };
      },
      reducer: (_state, action) => ({
        ...initialState,
        ...action.payload,
        status: "playing",
      }),
    },
    move: {
      prepare: (direction, now = performance.now()) => ({ payload: { direction, now } }),
      reducer: (state, action) => {
        if (state.status !== "playing") return;
        advanceMaze(state, action.payload.now);
        if (state.status !== "playing") return;
        const directions = {
          up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0],
        };
        const direction = directions[action.payload.direction];
        if (!direction) return;
        const x = state.position.x + direction[0];
        const y = state.position.y + direction[1];
        if (!state.cells[y]?.[x]) return;
        const exit = exitForSize(state.cells.length);
        state.exitLocked = x === exit.x && y === exit.y &&
          (state.difficulty ?? "easy") === "easy" && state.collected < GEM_COUNT;
        state.position = { x, y };
        if (state.worms?.some((worm) => worm.x === x && worm.y === y)) {
          state.status = "lost";
          state.lossReason = "worm";
          return;
        }
        const gemIndex = state.gems.findIndex((gem) => gem.x === x && gem.y === y);
        if (gemIndex !== -1) {
          state.gems.splice(gemIndex, 1);
          state.collected += 1;
        }
        if (x === exit.x && y === exit.y && ((state.difficulty ?? "easy") !== "easy" || state.collected === GEM_COUNT)) {
          state.status = "won";
          state.elapsedSeconds = Math.floor(Math.max(0, action.payload.now - state.startedAt) / 1000);
        }
      },
    },
    tick: {
      prepare: (now = performance.now()) => ({ payload: now }),
      reducer: (state, action) => { advanceMaze(state, action.payload); },
    },
    resetMaze: () => initialState,
  },
});

export const { startMaze, move, resetMaze, tick } = mineMazeSlice.actions;
export default mineMazeSlice.reducer;
