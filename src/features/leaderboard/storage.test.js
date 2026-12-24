import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadRecords, saveRecord, STORAGE_KEY } from "./storage";
import { bestReefScore, reefScore } from "../reefSwim/scoring";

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

  it("rolls up stored difficulty records with multipliers without changing them", () => {
    const records = [
      { player: "Dylan", game: "reefSwim", variant: "easy", value: 10 },
      { player: "Dylan", game: "reefSwim", variant: "medium", value: 6 },
      { player: "Dylan", game: "reefSwim", variant: "hard", value: 5 },
      { player: "Theo", game: "reefSwim", variant: "easy", value: 0 },
      { player: "Dylan", game: "jigsaw", variant: "12", value: 60 },
    ];
    data.set(STORAGE_KEY, JSON.stringify(records));
    expect(bestReefScore(loadRecords(), "Dylan")).toBe(15);
    expect(bestReefScore(loadRecords(), "Theo")).toBe(0);
    expect(bestReefScore([], "Dylan")).toBeNull();
    expect(["easy", "medium", "hard"].map((difficulty) => reefScore(difficulty, 4))).toEqual([4, 8, 12]);
    saveRecord({ player: "Dylan", game: "reefSwim", variant: "medium", value: 8 });
    expect(bestReefScore(loadRecords(), "Dylan")).toBe(16);
    expect(loadRecords()).toContainEqual({ player: "Dylan", game: "jigsaw", variant: "12", value: 60 });
    expect(loadRecords()).toContainEqual({ player: "Dylan", game: "reefSwim", variant: "hard", value: 5 });
  });

  it("keeps maze times separate from old step scores", () => {
    const old = { player: "Dylan", game: "mineMaze", variant: "standard", value: 40 };
    const time = { player: "Dylan", game: "mineMaze", variant: "time", value: 80 };
    saveRecord(old);
    saveRecord(time);
    saveRecord({ ...time, value: 90 });
    saveRecord({ ...time, value: 65 });
    expect(loadRecords()).toEqual([old, { ...time, value: 65 }]);
  });

  it("keeps the highest escaped gem score separately from the fastest time", () => {
    const record = { player: "Dylan", game: "mineMaze", variant: "medium", value: 4 };
    saveRecord(record);
    saveRecord({ ...record, value: 2 });
    saveRecord({ ...record, value: 6 });
    saveRecord({ ...record, variant: "hard", value: 3 });
    saveRecord({ ...record, variant: "time", value: 50 });
    expect(loadRecords()).toEqual([{ ...record, value: 6 }, { ...record, variant: "hard", value: 3 }, { ...record, variant: "time", value: 50 }]);
  });

  it("does not overwrite unreadable data and surfaces storage failures", () => {
    data.set(STORAGE_KEY, "not json");
    expect(() => saveRecord({ player: "Dylan", game: "tetris", variant: "standard", value: 4 })).toThrow();
    expect(data.get(STORAGE_KEY)).toBe("not json");
    data.set(STORAGE_KEY, JSON.stringify([{ player: "Dylan", value: -1 }]));
    expect(() => loadRecords()).toThrow();
    data.set(STORAGE_KEY, JSON.stringify([{ player: "Dylan", game: "reefSwim", variant: "unknown", value: 1 }]));
    expect(() => loadRecords()).toThrow();
    localStorage.getItem.mockImplementation(() => { throw new Error("blocked"); });
    expect(() => loadRecords()).toThrow("blocked");
  });
});
