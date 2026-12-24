import { createSlice } from "@reduxjs/toolkit";
import { shuffle } from "../../utils/random";

export const MAZE_SIZE = 11;
export const GEM_COUNT = 3;
export const START = { x: 1, y: 1 };
export const EXIT = { x: MAZE_SIZE - 2, y: MAZE_SIZE - 2 };

export function formatMazeTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function createMaze(random = Math.random) {
  const cells = Array.from({ length: MAZE_SIZE }, () => Array(MAZE_SIZE).fill(0));
  const stack = [START];
  cells[START.y][START.x] = 1;

  while (stack.length) {
    const { x, y } = stack[stack.length - 1];
    const neighbors = [
      { x: x + 2, y }, { x: x - 2, y }, { x, y: y + 2 }, { x, y: y - 2 },
    ].filter((next) => next.x > 0 && next.x < MAZE_SIZE - 1 &&
      next.y > 0 && next.y < MAZE_SIZE - 1 && cells[next.y][next.x] === 0);
    if (!neighbors.length) {
      stack.pop();
      continue;
    }
    const next = neighbors[Math.floor(random() * neighbors.length)];
    cells[(y + next.y) / 2][(x + next.x) / 2] = 1;
    cells[next.y][next.x] = 1;
    stack.push(next);
  }

  const rooms = [];
  for (let y = 1; y < MAZE_SIZE - 1; y += 2) {
    for (let x = 1; x < MAZE_SIZE - 1; x += 2) {
      if ((x !== START.x || y !== START.y) && (x !== EXIT.x || y !== EXIT.y)) rooms.push({ x, y });
    }
  }
  return { cells, gems: shuffle(rooms, random).slice(0, GEM_COUNT) };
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
};

const mineMazeSlice = createSlice({
  name: "mineMaze",
  initialState,
  reducers: {
    startMaze: {
      prepare: (startedAt) => {
        const maze = createMaze();
        return { payload: { ...maze, startedAt: startedAt ?? performance.now() } };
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
        const directions = {
          up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0],
        };
        const direction = directions[action.payload.direction];
        if (!direction) return;
        const x = state.position.x + direction[0];
        const y = state.position.y + direction[1];
        if (!state.cells[y]?.[x]) return;
        state.exitLocked = x === EXIT.x && y === EXIT.y && state.collected < GEM_COUNT;
        state.position = { x, y };
        const gemIndex = state.gems.findIndex((gem) => gem.x === x && gem.y === y);
        if (gemIndex !== -1) {
          state.gems.splice(gemIndex, 1);
          state.collected += 1;
        }
        if (x === EXIT.x && y === EXIT.y && state.collected === GEM_COUNT) {
          state.status = "won";
          state.elapsedSeconds = Math.floor(Math.max(0, action.payload.now - state.startedAt) / 1000);
        }
      },
    },
    resetMaze: () => initialState,
  },
});

export const { startMaze, move, resetMaze } = mineMazeSlice.actions;
export default mineMazeSlice.reducer;
