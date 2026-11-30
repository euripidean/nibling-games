import { describe, expect, it } from "vitest";
import { outcomeFor } from "./outcome";

describe("outcomeFor", () => {
  it("maps a 10-question score to an ending", () => {
    expect([0, 4].map((s) => outcomeFor(s, 10))).toEqual(["sink", "sink"]);
    expect([5, 6, 7].map((s) => outcomeFor(s, 10))).toEqual(["safe", "safe", "safe"]);
    expect([8, 9].map((s) => outcomeFor(s, 10))).toEqual(["melt", "melt"]);
    expect(outcomeFor(10, 10)).toBe("liberty");
  });
});
