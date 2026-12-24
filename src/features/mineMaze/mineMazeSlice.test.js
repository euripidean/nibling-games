import { describe, expect, it, vi } from "vitest";
import reducer, { createMaze, EXIT, exitForSize, formatMazeDuration, formatMazeTime, GEM_COUNT, MAZE_DIFFICULTIES, MAZE_SIZE, move, resetMaze, START, startMaze, tick } from "./mineMazeSlice";

function seededRandom(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

function pathTo(cells, start, end) {
  const exit = exitForSize(cells.length);
  const queue = [{ ...start, path: [] }];
  const seen = new Set([`${start.x},${start.y}`]);
  for (let i = 0; i < queue.length; i += 1) {
    const { x, y, path } = queue[i];
    if (x === end.x && y === end.y) return path;
    for (const [direction, dx, dy] of [["up", 0, -1], ["down", 0, 1], ["left", -1, 0], ["right", 1, 0]]) {
      const next = { x: x + dx, y: y + dy };
      const key = `${next.x},${next.y}`;
      const crossesExit = next.x === exit.x && next.y === exit.y && (end.x !== exit.x || end.y !== exit.y);
      if (cells[next.y]?.[next.x] && !seen.has(key) && !crossesExit) {
        seen.add(key);
        queue.push({ ...next, path: [...path, direction] });
      }
    }
  }
  return null;
}

function mazeChoices({ cells, gems }) {
  const exit = exitForSize(cells.length);
  let junctions = 0;
  let emptyDeadEnds = 0;
  for (let y = 0; y < cells.length; y += 1) {
    for (let x = 0; x < cells.length; x += 1) {
      if (!cells[y][x]) continue;
      const neighbors = [[0, -1], [0, 1], [-1, 0], [1, 0]]
        .filter(([dx, dy]) => cells[y + dy]?.[x + dx]).length;
      if (neighbors >= 3) junctions += 1;
      if (neighbors === 1 && !(x === START.x && y === START.y) && !(x === exit.x && y === exit.y) &&
        !gems.some((gem) => gem.x === x && gem.y === y)) emptyDeadEnds += 1;
    }
  }
  return { junctions, emptyDeadEnds };
}

function cycleCount(cells) {
  let vertices = 0;
  let edges = 0;
  for (let y = 0; y < cells.length; y += 1) {
    for (let x = 0; x < cells.length; x += 1) {
      if (!cells[y][x]) continue;
      vertices += 1;
      if (cells[y]?.[x + 1]) edges += 1;
      if (cells[y + 1]?.[x]) edges += 1;
    }
  }
  return edges - vertices + 1;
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
      collected: 2, startedAt: 5000, elapsedSeconds: null, status: "playing", exitLocked: false,
    };
    expect(reducer(playing, move("up"))).toEqual(playing);
    const collected = reducer(playing, move("left"));
    expect(collected).toMatchObject({ collected: 3, gems: [] });
    const won = reducer(collected, move("right", 7250));
    expect(won).toMatchObject({ status: "won", elapsedSeconds: 2, position: EXIT });
    expect(reducer(won, move("left"))).toEqual(won);
  });

  it("lets a player cross the locked exit and resets a previous maze", () => {
    const cells = Array.from({ length: MAZE_SIZE }, () => Array(MAZE_SIZE).fill(0));
    cells[EXIT.y][EXIT.x - 1] = 1;
    cells[EXIT.y][EXIT.x] = 1;
    const playing = {
      cells, gems: [], position: { x: EXIT.x - 1, y: EXIT.y },
      collected: 0, startedAt: 5000, elapsedSeconds: null, status: "playing", exitLocked: false,
    };
    const atExit = reducer(playing, move("right"));
    expect(atExit).toMatchObject({ status: "playing", position: EXIT, elapsedSeconds: null, exitLocked: true });
    expect(reducer(atExit, move("left"))).toMatchObject({ status: "playing", exitLocked: false });
    expect(reducer(atExit, resetMaze())).toMatchObject({ status: "ready", cells: [], startedAt: null, elapsedSeconds: null });
    expect(reducer(atExit, startMaze(1234))).toMatchObject({ status: "playing", position: START, collected: 0, startedAt: 1234, elapsedSeconds: null });
  });

  it("formats times in minutes and seconds", () => {
    expect(formatMazeTime(0)).toBe("0:00");
    expect(formatMazeTime(65)).toBe("1:05");
    expect(formatMazeTime(3600)).toBe("60:00");
  });

  it("writes escape durations with appropriate units", () => {
    expect(formatMazeDuration(0)).toBe("0 seconds");
    expect(formatMazeDuration(1)).toBe("1 second");
    expect(formatMazeDuration(8)).toBe("8 seconds");
    expect(formatMazeDuration(60)).toBe("1 minute");
    expect(formatMazeDuration(61)).toBe("1 minute and 1 second");
    expect(formatMazeDuration(125)).toBe("2 minutes and 5 seconds");
    expect(formatMazeDuration(3600)).toBe("1 hour");
    expect(formatMazeDuration(3661)).toBe("1 hour, 1 minute and 1 second");
  });

  it("starts timed difficulties with more gems and safe worm spawns", () => {
    const medium = reducer(undefined, startMaze(1000, "medium"));
    const hard = reducer(undefined, startMaze(1000, "hard"));
    expect(medium.cells).toHaveLength(15);
    expect(medium.cells.every((row) => row.length === 15)).toBe(true);
    expect(hard.cells).toHaveLength(17);
    expect(hard.cells.every((row) => row.length === 17)).toBe(true);
    expect(medium.gems).toHaveLength(MAZE_DIFFICULTIES.medium.gems);
    expect(medium.worms).toEqual([]);
    expect(hard.gems).toHaveLength(MAZE_DIFFICULTIES.hard.gems);
    expect(hard.worms).toHaveLength(2);
    expect(new Set(hard.worms.map(({ x, y }) => `${x},${y}`)).size).toBe(2);
    for (const worm of hard.worms) {
      expect(worm).not.toEqual(START);
      expect(worm).not.toEqual(exitForSize(17));
      expect(hard.gems).not.toContainEqual(worm);
      expect(hard.cells[worm.y][worm.x]).toBe(1);
    }
  });

  it("adds more junctions and wrong turns to timed mazes", () => {
    const random = vi.spyOn(Math, "random");
    try {
      for (const difficulty of ["medium", "hard"]) {
        const settings = MAZE_DIFFICULTIES[difficulty];
        const before = { junctions: 0, emptyDeadEnds: 0 };
        const after = { junctions: 0, emptyDeadEnds: 0 };
        for (let seed = 0; seed < 100; seed += 1) {
          const previous = createMaze(seededRandom(seed), settings.gems, { size: settings.size, bypassExit: true });
          random.mockImplementation(seededRandom(seed));
          const current = reducer(undefined, startMaze(0, difficulty));
          const previousChoices = mazeChoices(previous);
          const currentChoices = mazeChoices(current);
          expect(currentChoices.emptyDeadEnds).toBeGreaterThan(0);
          for (const key of ["junctions", "emptyDeadEnds"]) {
            before[key] += previousChoices[key];
            after[key] += currentChoices[key];
          }
        }
        expect(after.junctions).toBeGreaterThan(before.junctions * 1.2);
        expect(after.emptyDeadEnds).toBeGreaterThan(before.emptyDeadEnds * 1.2);
      }
    } finally {
      random.mockRestore();
    }
  });

  it("adds six spread-out escape loops to Hard while keeping a wrong turn and reachable gems", () => {
    const random = vi.spyOn(Math, "random");
    try {
      for (let seed = 0; seed < 100; seed += 1) {
        const settings = MAZE_DIFFICULTIES.hard;
        const baseline = createMaze(seededRandom(seed), settings.gems, { size: settings.size, bypassExit: true, branching: true });
        random.mockImplementation(seededRandom(seed));
        const maze = reducer(undefined, startMaze(0, "hard"));
        expect(cycleCount(maze.cells) - cycleCount(baseline.cells)).toBe(6);
        const opened = [];
        for (let y = 0; y < settings.size; y += 1) {
          for (let x = 0; x < settings.size; x += 1) {
            if (!baseline.cells[y][x] && maze.cells[y][x]) opened.push({ x, y });
            if (baseline.cells[y][x]) expect(maze.cells[y][x]).toBe(1);
          }
        }
        expect(opened).toHaveLength(6);
        for (let i = 0; i < opened.length; i += 1) {
          for (let j = 0; j < i; j += 1) {
            expect(Math.abs(opened[i].x - opened[j].x) + Math.abs(opened[i].y - opened[j].y)).toBeGreaterThanOrEqual(4);
          }
        }
        const wrongTurn = { x: 1, y: settings.size - 2 };
        expect([[0, -1], [0, 1], [-1, 0], [1, 0]]
          .filter(([dx, dy]) => maze.cells[wrongTurn.y + dy]?.[wrongTurn.x + dx])).toHaveLength(1);
        expect(maze.gems).not.toContainEqual(wrongTurn);
        for (const gem of maze.gems) expect(pathTo(maze.cells, START, gem)).not.toBeNull();
      }
    } finally {
      random.mockRestore();
    }
  });

  it("makes every timed-mode gem reachable without crossing the exit", () => {
    const random = vi.spyOn(Math, "random");
    let previouslyBlocked = 0;
    let wormOutsideEasyMaze = false;
    try {
      for (let seed = 0; seed < 100; seed += 1) {
        for (const difficulty of ["medium", "hard"]) {
          const settings = MAZE_DIFFICULTIES[difficulty];
          const original = createMaze(seededRandom(seed), settings.gems, { size: settings.size });
          if (original.gems.some((gem) => !pathTo(original.cells, START, gem))) previouslyBlocked += 1;
          random.mockImplementation(seededRandom(seed));
          const maze = reducer(undefined, startMaze(0, difficulty));
          if (maze.worms.some((worm) => worm.x >= MAZE_SIZE - 1 || worm.y >= MAZE_SIZE - 1)) wormOutsideEasyMaze = true;
          for (const gem of maze.gems) {
            expect(pathTo(maze.cells, START, gem)).not.toBeNull();
          }
          expect(pathTo(maze.cells, START, exitForSize(settings.size))).not.toBeNull();
        }
      }
    } finally {
      random.mockRestore();
    }
    expect(previouslyBlocked).toBeGreaterThan(0);
    expect(wormOutsideEasyMaze).toBe(true);
  });

  it("allows timed escapes with any number of gems but not at or after the deadline", () => {
    for (const [difficulty, size, seconds] of [["medium", 15, 60], ["hard", 17, 45]]) {
      const cells = Array.from({ length: size }, () => Array(size).fill(0));
      const exit = exitForSize(size);
      cells[exit.y][exit.x - 1] = 1;
      cells[exit.y][exit.x] = 1;
      const playing = {
        ...reducer(undefined, startMaze(1000, difficulty)), cells, position: { x: exit.x - 1, y: exit.y },
        collected: 4, gems: [], worms: [], nextWormAt: null, nextGemFadeAt: null,
      };
      const deadline = 1000 + seconds * 1000;
      expect(reducer(playing, move("right", deadline - 1))).toMatchObject({ status: "won", collected: 4 });
      expect(reducer(playing, move("right", deadline))).toMatchObject({ status: "lost", lossReason: "time" });
      expect(reducer(playing, tick(deadline))).toMatchObject({ status: "lost", lossReason: "time" });
    }
  });

  it("can collect every gem and escape a generated medium maze", () => {
    const settings = MAZE_DIFFICULTIES.medium;
    let state = { ...reducer(undefined, startMaze(0, "medium")), ...createMaze(seededRandom(3), settings.gems, { size: settings.size, bypassExit: true, branching: true }) };
    let now = 0;
    const travel = (destination) => {
      for (const direction of pathTo(state.cells, state.position, destination)) {
        now += 100;
        state = reducer(state, move(direction, now));
      }
    };
    while (state.gems.length) {
      travel(state.gems[0]);
      expect(state.status).toBe("playing");
    }
    travel(exitForSize(settings.size));
    expect(state.status).toBe("won");
    expect(state.collected).toBe(MAZE_DIFFICULTIES.medium.gems);
    expect(state.elapsedSeconds).toBeLessThan(MAZE_DIFFICULTIES.medium.seconds);
  });

  it("moves worms through passages and catches the miner, including on player movement", () => {
    const cells = Array.from({ length: MAZE_SIZE }, () => Array(MAZE_SIZE).fill(0));
    for (let x = 1; x <= 4; x += 1) cells[1][x] = 1;
    const playing = {
      ...reducer(undefined, startMaze(0, "hard")), cells, position: { x: 1, y: 1 },
      worms: [{ x: 4, y: 1 }], gems: [], nextWormAt: 1400,
    };
    const moved = reducer(playing, tick(1400));
    expect(moved.worms).toEqual([{ x: 3, y: 1 }]);
    expect(reducer(moved, tick(4200))).toMatchObject({ status: "lost", lossReason: "worm" });
    expect(reducer({ ...playing, worms: [{ x: 2, y: 1 }] }, move("right", 1)))
      .toMatchObject({ status: "lost", lossReason: "worm" });
  });

  it("fades uncollected gems on hard, including after delayed ticks", () => {
    const playing = {
      ...reducer(undefined, startMaze(0, "hard")),
      worms: [], nextWormAt: null,
      gems: [{ x: 2, y: 1 }, { x: 3, y: 1 }, { x: 4, y: 1 }],
    };
    expect(reducer(playing, tick(19999)).gems).toHaveLength(3);
    expect(reducer(playing, tick(30000)).gems).toEqual([{ x: 4, y: 1 }]);
  });
});
