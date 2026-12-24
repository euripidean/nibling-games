import { describe, expect, it } from "vitest";
import { readFileSync, statSync } from "node:fs";
import reducer, { backToSetup, movePiece, start, useHint } from "./jigsawSlice";
import { createPuzzle, dropFeedback, gridFor, piecePath, sidesOf } from "./jigsawUtils";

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

  it("only treats a moved piece as a wrong placement when its centre is on the picture", () => {
    const piece = { id: 0, row: 1, col: 1, x: -200, y: 200, placed: false };
    const game = { bw: 1000, bh: 600, cw: 100, ch: 100, pieces: [piece, { id: 1, placed: false }] };

    expect(dropFeedback(game, piece, -60, 200)).toBeNull();
    expect(dropFeedback(game, piece, -200, 201)).toBeNull();
    expect(dropFeedback(game, piece, -50, 200)).toBe("wrong");
    expect(dropFeedback(game, piece, 100, 100)).toBe("correct");
    expect(dropFeedback({ ...game, pieces: [piece] }, piece, 100, 100)).toBe("win");
  });
});

describe("jigsaw hints", () => {
  it("offers three hints only for the selected sizes of 24 and above", () => {
    for (const size of [6, 12]) expect(begin(size).hintsRemaining).toBe(0);
    for (const size of [24, 48, 96]) expect(begin(size).hintsRemaining).toBe(3);
    expect(reducer(begin(12), useHint()).hintedPieceId).toBeNull();
  });

  it("highlights a loose piece, clears it when placed, and stops after three hints", () => {
    let state = reducer(begin(24), useHint());
    const first = state.pieces.find((piece) => piece.id === state.hintedPieceId);
    expect(first.placed).toBe(false);
    expect(state.hintsRemaining).toBe(2);
    state = reducer(state, movePiece({ id: first.id, x: -200, y: -200 }));
    expect(state.hintedPieceId).toBe(first.id);
    state = reducer(state, movePiece({ id: first.id, ...homeOf(state, first) }));
    expect(state.hintedPieceId).toBeNull();
    state = reducer(state, useHint());
    expect(state.hintedPieceId).not.toBe(first.id);
    const second = state.hintedPieceId;
    state = reducer(state, useHint());
    expect(state.hintedPieceId).not.toBe(second);
    expect(state.hintsRemaining).toBe(0);
    expect(reducer(state, useHint())).toEqual(state);
    expect(reducer(state, start({ image, target: 24 }))).toMatchObject({ hintsRemaining: 3, hintedPieceId: null });
  });

  it("does not waste a hint when the last loose piece is already highlighted", () => {
    let state = begin(24);
    for (const piece of state.pieces.slice(1)) {
      state = reducer(state, movePiece({ id: piece.id, ...homeOf(state, piece) }));
    }
    state = reducer(state, useHint());
    expect(state.hintsRemaining).toBe(2);
    expect(reducer(state, useHint())).toEqual(state);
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
