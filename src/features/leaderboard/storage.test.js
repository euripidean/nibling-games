import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadRecords, saveRecord, STORAGE_KEY } from "./storage";

describe("local leaderboard", () => {
  let data;

  beforeEach(() => {
    data = new Map();
    vi.stubGlobal("localStorage", {
      getItem: vi.fn((key) => data.get(key) ?? null),
      setItem: vi.fn((key, value) => data.set(key, value)),
    });
  });

  it("keeps the best scores separately for each player, game and variant", () => {
    const dylan = { player: "Dylan", game: "reefSwim", variant: "easy", value: 5 };
    saveRecord(dylan);
    saveRecord({ ...dylan, value: 3 });
    saveRecord({ ...dylan, player: "Theo", value: 7 });
    saveRecord({ ...dylan, variant: "hard", value: 2 });
    saveRecord({ ...dylan, value: 8 });
    expect(loadRecords()).toEqual([
      { ...dylan, value: 8 },
      { ...dylan, player: "Theo", value: 7 },
      { ...dylan, variant: "hard", value: 2 },
    ]);
  });

  it("keeps the fastest timed jigsaw rather than the highest time", () => {
    const puzzle = { player: "Theo", game: "jigsaw", variant: "12", value: 60 };
    saveRecord(puzzle);
    saveRecord({ ...puzzle, value: 90 });
    saveRecord({ ...puzzle, value: 30 });
    expect(loadRecords()).toEqual([{ ...puzzle, value: 30 }]);
  });

  it("does not overwrite unreadable data and surfaces storage failures", () => {
    data.set(STORAGE_KEY, "not json");
    expect(() => saveRecord({ player: "Dylan", game: "tetris", variant: "standard", value: 4 })).toThrow();
    expect(data.get(STORAGE_KEY)).toBe("not json");
    data.set(STORAGE_KEY, JSON.stringify([{ player: "Dylan", value: -1 }]));
    expect(() => loadRecords()).toThrow();
    localStorage.getItem.mockImplementation(() => { throw new Error("blocked"); });
    expect(() => loadRecords()).toThrow("blocked");
  });
});
