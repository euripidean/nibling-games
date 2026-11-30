import { describe, expect, it } from "vitest";
import reducer, { moveDown, moveLeft, restart, rotate, setTheme } from "./tetrisSlice";
import { clearRows, COLS, defaultState, gridDefault, ROWS } from "./tetrisUtils";

const O = 7; // 2x2 square, occupies columns 1-2 / rows 0-1 of its 4x4 box
const I = 1;
const fresh = () => defaultState(O, I);

describe("clearRows", () => {
  it("clears every full row, even when adjacent, and scores them", () => {
    const grid = gridDefault();
    grid[ROWS - 1] = Array(COLS).fill(2);
    grid[ROWS - 2] = Array(COLS).fill(2);
    grid[ROWS - 3][0] = 3;
    const { newGrid, points } = clearRows(grid);
    expect(points).toBe(100);
    expect(newGrid).toHaveLength(ROWS);
    expect(newGrid[ROWS - 1][0]).toBe(3);
    expect(newGrid[ROWS - 2].every((c) => c === 0)).toBe(true);
  });

  it("gives no points when nothing is full", () => {
    expect(clearRows(gridDefault()).points).toBe(0);
  });
});

describe("movement", () => {
  it("moves down one row per tick", () => {
    const s = reducer(fresh(), moveDown(I));
    expect(s.y).toBe(fresh().y + 1);
  });

  it("stops at the wall", () => {
    let s = fresh();
    for (let i = 0; i < 20; i++) s = reducer(s, moveLeft());
    expect(s.x).toBe(-1); // block's own left column is empty
  });

  it("rotates only when there is room", () => {
    const s = { ...defaultState(I, O), x: -1, y: 5, rotation: 0 };
    // Vertical I lives in column 1 of its box, so it fits at x = -1.
    expect(reducer(s, rotate()).rotation).toBe(1);
  });
});

describe("locking and game over", () => {
  it("locks a landed block, brings in the next shape and the new queued shape", () => {
    let s = fresh();
    for (let i = 0; i < 40 && s.shape === O && s.grid.flat().every((c) => c === 0); i++) {
      s = reducer(s, moveDown(3));
    }
    expect(s.grid.flat().filter((c) => c === O)).toHaveLength(4);
    expect(s.shape).toBe(I);
    expect(s.nextShape).toBe(3);
    expect(s.y).toBe(-4);
  });

  it("ends the game when a block locks above the top", () => {
    const grid = gridDefault();
    for (let r = 0; r < ROWS; r++) grid[r][1] = 2;
    const s = reducer({ ...fresh(), grid, x: 0, y: -2 }, moveDown(I));
    expect(s.gameOver).toBe(true);
  });

  it("ignores moves after game over", () => {
    const s = { ...fresh(), gameOver: true };
    expect(reducer(s, moveDown(I))).toEqual(s);
    expect(reducer(s, moveLeft())).toEqual(s);
  });
});

describe("theme and restart", () => {
  it("setTheme accepts known themes only", () => {
    let s = { ...fresh(), theme: "pawpatrol" };
    s = reducer(s, setTheme("titanic"));
    expect(s.theme).toBe("titanic");
    expect(reducer(s, setTheme("nope")).theme).toBe("titanic");
  });

  it("restart keeps the chosen theme", () => {
    const s = { ...fresh(), theme: "titanic", score: 500, gameOver: true };
    const next = reducer(s, restart(O, I));
    expect(next.theme).toBe("titanic");
    expect(next.score).toBe(0);
    expect(next.gameOver).toBe(false);
  });
});
