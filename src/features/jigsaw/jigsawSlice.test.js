import { describe, expect, it } from "vitest";
import { readFileSync, statSync } from "node:fs";
import reducer, { backToSetup, movePiece, start } from "./jigsawSlice";
import { createPuzzle, gridFor, piecePath, sidesOf } from "./jigsawUtils";

const seeded = () => {
  let s = 11;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
};

const image = { src: "data:,", width: 1200, height: 800 };
const begin = (target = 12) =>
  reducer(undefined, start({ image, target }));
const homeOf = (s, p) => ({ x: p.col * s.cw, y: p.row * s.ch });

describe("starter pictures", () => {
  it("lists unique, available image files", () => {
    const directory = new URL("../../../public/puzzles/", import.meta.url);
    const samples = JSON.parse(readFileSync(new URL("index.json", directory), "utf8"));
    expect(samples.length).toBeGreaterThan(0);
    expect(new Set(samples.map((sample) => sample.file)).size).toBe(samples.length);
    for (const sample of samples) {
      expect(sample.name).toBeTruthy();
      expect(["created", "downloaded"]).toContain(sample.group ?? "created");
      expect(statSync(new URL(sample.file, directory)).isFile()).toBe(true);
    }
    expect(samples.find((sample) => sample.file === "minecraft.webp").group).toBe("downloaded");
    expect(samples.find((sample) => sample.file === "dinosaurs.svg").group ?? "created").toBe("created");
  });
});

describe("gridFor", () => {
  it("makes roughly square pieces that match the requested count", () => {
    expect(gridFor(12, 1.5)).toEqual({ rows: 3, cols: 4 });
    expect(gridFor(96, 1.5)).toEqual({ rows: 8, cols: 12 });
    const square = gridFor(6, 1);
    expect(square.rows * square.cols).toBe(6);
  });
});

describe("createPuzzle", () => {
  const puzzle = createPuzzle({ width: 1200, height: 800, target: 24 }, seeded());

  it("makes one unplaced piece per cell, starting outside the board", () => {
    expect(puzzle.pieces).toHaveLength(puzzle.rows * puzzle.cols);
    for (const p of puzzle.pieces) {
      expect(p.placed).toBe(false);
      const overlapsBoard =
        p.x + puzzle.cw > 0 && p.x < puzzle.bw && p.y + puzzle.ch > 0 && p.y < puzzle.bh;
      expect(overlapsBoard).toBe(false);
    }
  });

  it("gives neighbouring pieces matching edges (one tab, one blank) and flat borders", () => {
    for (let r = 0; r < puzzle.rows; r++) {
      for (let c = 0; c < puzzle.cols - 1; c++) {
        expect(sidesOf(puzzle, r, c).right).toBe(-sidesOf(puzzle, r, c + 1).left);
      }
    }
    for (let r = 0; r < puzzle.rows - 1; r++) {
      for (let c = 0; c < puzzle.cols; c++) {
        expect(sidesOf(puzzle, r, c).bottom).toBe(-sidesOf(puzzle, r + 1, c).top);
      }
    }
    expect(sidesOf(puzzle, 0, 0)).toMatchObject({ top: 0, left: 0 });
    const last = sidesOf(puzzle, puzzle.rows - 1, puzzle.cols - 1);
    expect(last).toMatchObject({ bottom: 0, right: 0 });
  });

  it("draws a closed path for every piece", () => {
    const d = piecePath(100, 100, { top: 1, right: -1, bottom: 0, left: 1 });
    expect(d.startsWith("M 0 0")).toBe(true);
    expect(d.endsWith("Z")).toBe(true);
    expect(d).not.toContain("NaN");
  });
});

describe("playing", () => {
  it("starts in the playing phase with all pieces loose", () => {
    const s = begin();
    expect(s.phase).toBe("playing");
    expect(s.pieces.every((p) => !p.placed)).toBe(true);
  });

  it("snaps a piece dropped near its home, and leaves one dropped far away", () => {
    let s = begin();
    const [a, b] = s.pieces;
    const home = homeOf(s, a);
    s = reducer(s, movePiece({ id: a.id, x: home.x + 5, y: home.y - 5 }));
    expect(s.pieces[0]).toMatchObject({ placed: true, ...home });
    s = reducer(s, movePiece({ id: b.id, x: -500, y: -500 }));
    expect(s.pieces[1]).toMatchObject({ placed: false, x: -500, y: -500 });
  });

  it("brings a moved piece to the front", () => {
    let s = begin();
    s = reducer(s, movePiece({ id: 0, x: -400, y: -400 }));
    const maxZ = Math.max(...s.pieces.map((p) => p.z));
    expect(s.pieces[0].z).toBe(maxZ);
  });

  it("does not let a placed piece be moved again", () => {
    let s = begin();
    const home = homeOf(s, s.pieces[0]);
    s = reducer(s, movePiece({ id: 0, ...home }));
    const after = reducer(s, movePiece({ id: 0, x: -300, y: -300 }));
    expect(after.pieces[0]).toMatchObject({ placed: true, ...home });
  });

  it("wins when every piece is home", () => {
    let s = begin();
    for (const p of s.pieces) s = reducer(s, movePiece({ id: p.id, ...homeOf(s, p) }));
    expect(s.phase).toBe("won");
  });
});

describe("relaxed puzzles", () => {
  it("does not start a timer even if an old caller supplies timed mode", () => {
    const s = reducer(undefined, start({ image, target: 12, mode: "timed" }));
    expect(s.phase).toBe("playing");
    expect(s).not.toHaveProperty("mode");
    expect(s).not.toHaveProperty("elapsed");
    expect(reducer(s, backToSetup())).toMatchObject({ phase: "setup", pieces: [] });
  });
});
