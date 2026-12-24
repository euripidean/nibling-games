import { describe, expect, it } from "vitest";
import reducer, { createMaze, EXIT, GEM_COUNT, MAZE_SIZE, move, resetMaze, START, startMaze } from "./mineMazeSlice";

function seededRandom(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

describe("Gem Mine Maze", () => {
  it("generates connected mines with distinct reachable gems and a reachable exit", () => {
    for (let seed = 0; seed < 100; seed += 1) {
      const { cells, gems } = createMaze(seededRandom(seed));
      const seen = new Set([`${START.x},${START.y}`]);
      const queue = [START];
      for (let i = 0; i < queue.length; i += 1) {
        const { x, y } = queue[i];
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const next = { x: x + dx, y: y + dy };
          const key = `${next.x},${next.y}`;
          if (cells[next.y]?.[next.x] && !seen.has(key)) {
            seen.add(key);
            queue.push(next);
          }
        }
      }
      expect(cells).toHaveLength(MAZE_SIZE);
      expect(cells.every((row) => row.length === MAZE_SIZE)).toBe(true);
      expect(seen.size).toBe(cells.flat().filter(Boolean).length);
      expect(seen.has(`${EXIT.x},${EXIT.y}`)).toBe(true);
      expect(new Set(gems.map(({ x, y }) => `${x},${y}`)).size).toBe(GEM_COUNT);
      for (const gem of gems) {
        expect(seen.has(`${gem.x},${gem.y}`)).toBe(true);
        expect(gem).not.toEqual(START);
        expect(gem).not.toEqual(EXIT);
      }
    }
  });

  it("blocks walls, collects gems once, and finishes only after all gems", () => {
    const cells = Array.from({ length: MAZE_SIZE }, () => Array(MAZE_SIZE).fill(0));
    cells[EXIT.y][EXIT.x - 1] = 1;
    cells[EXIT.y][EXIT.x] = 1;
    const playing = {
      cells, gems: [{ x: EXIT.x - 1, y: EXIT.y }], position: { x: EXIT.x, y: EXIT.y },
      collected: 2, steps: 4, status: "playing", exitLocked: false,
    };
    expect(reducer(playing, move("up"))).toEqual(playing);
    const collected = reducer(playing, move("left"));
    expect(collected).toMatchObject({ collected: 3, steps: 5, gems: [] });
    const won = reducer(collected, move("right"));
    expect(won).toMatchObject({ status: "won", steps: 6, position: EXIT });
    expect(reducer(won, move("left"))).toEqual(won);
  });

  it("lets a player cross the locked exit and resets a previous maze", () => {
    const cells = Array.from({ length: MAZE_SIZE }, () => Array(MAZE_SIZE).fill(0));
    cells[EXIT.y][EXIT.x - 1] = 1;
    cells[EXIT.y][EXIT.x] = 1;
    const playing = {
      cells, gems: [], position: { x: EXIT.x - 1, y: EXIT.y },
      collected: 0, steps: 0, status: "playing", exitLocked: false,
    };
    const atExit = reducer(playing, move("right"));
    expect(atExit).toMatchObject({ status: "playing", position: EXIT, steps: 1, exitLocked: true });
    expect(reducer(atExit, move("left"))).toMatchObject({ status: "playing", exitLocked: false, steps: 2 });
    expect(reducer(atExit, resetMaze())).toMatchObject({ status: "ready", cells: [], steps: 0 });
    expect(reducer(atExit, startMaze())).toMatchObject({ status: "playing", position: START, collected: 0, steps: 0 });
  });
});
