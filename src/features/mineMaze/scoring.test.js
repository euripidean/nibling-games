import { describe, expect, it } from "vitest";
import { mazeScore } from "./scoring";

describe("maze scoring", () => {
  it("awards gems and speed before applying difficulty multipliers", () => {
    expect(mazeScore("easy", 3, 42)).toBe(318);
    expect(mazeScore("medium", 3, 42)).toBe(636);
    expect(mazeScore("hard", 3, 42)).toBe(954);
    expect(mazeScore("hard", 4, 20)).toBe(1320);
    expect(mazeScore("medium", 0, 0)).toBe(120);
  });

  it("stops the speed bonus at zero for longer easy games", () => {
    expect(mazeScore("easy", 3, 59)).toBe(301);
    expect(mazeScore("easy", 3, 60)).toBe(300);
    expect(mazeScore("easy", 3, 120)).toBe(300);
  });

  it("rejects invalid results", () => {
    expect(() => mazeScore("unknown", 3, 42)).toThrow();
    expect(() => mazeScore("easy", -1, 42)).toThrow();
    expect(() => mazeScore("easy", 3, 1.5)).toThrow();
  });
});
