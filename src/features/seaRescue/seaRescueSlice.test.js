import { describe, expect, it } from "vitest";
import { MISSIONS } from "./missions";
import reducer, { begin, backToTitle, chooseTool, next, showCollection, startState } from "./seaRescueSlice";

const onMission = (index = 0, collection = []) => ({
  ...startState(collection),
  phase: "mission",
  index,
});

describe("missions", () => {
  it("there are five, each with its fix among three different choices", () => {
    expect(MISSIONS).toHaveLength(5);
    for (const m of MISSIONS) {
      expect(m.choices).toHaveLength(3);
      expect(new Set(m.choices).size).toBe(3);
      expect(m.choices).toContain(m.tool);
    }
  });
});

describe("playing a mission", () => {
  it("begin starts at the first mission but keeps the saved collection", () => {
    const s = reducer(startState(["crab"]), begin());
    expect(s.phase).toBe("mission");
    expect(s.index).toBe(0);
    expect(s.collection).toEqual(["crab"]);
  });

  it("the right tool rescues the creature and adds it to the collection", () => {
    const s = reducer(onMission(0), chooseTool(MISSIONS[0].tool));
    expect(s.phase).toBe("rescued");
    expect(s.collection).toEqual(["turtle"]);
  });

  it("a wrong tool is gentle: stay on the mission and try again", () => {
    const wrong = MISSIONS[0].choices.find((c) => c !== MISSIONS[0].tool);
    let s = reducer(onMission(0), chooseTool(wrong));
    expect(s.phase).toBe("mission");
    expect(s.wrongTool).toBe(wrong);
    expect(s.wrongCount).toBe(1);
    expect(s.collection).toEqual([]);
    s = reducer(s, chooseTool(MISSIONS[0].tool));
    expect(s.phase).toBe("rescued");
    expect(s.wrongTool).toBeNull();
  });

  it("doesn't add a creature twice", () => {
    const s = reducer(onMission(0, ["turtle"]), chooseTool(MISSIONS[0].tool));
    expect(s.collection).toEqual(["turtle"]);
  });

  it("tools do nothing once the creature is rescued", () => {
    const rescued = { ...onMission(0), phase: "rescued" };
    expect(reducer(rescued, chooseTool("torch"))).toEqual(rescued);
  });
});

describe("moving on", () => {
  it("next goes to the following mission", () => {
    const s = reducer({ ...onMission(0), phase: "rescued" }, next());
    expect(s.phase).toBe("mission");
    expect(s.index).toBe(1);
  });

  it("finishing the last mission shows the finished screen", () => {
    const last = MISSIONS.length - 1;
    const s = reducer({ ...onMission(last), phase: "rescued" }, next());
    expect(s.phase).toBe("finished");
  });

  it("next does nothing before the creature is rescued", () => {
    const s = onMission(0);
    expect(reducer(s, next())).toEqual(s);
  });

  it("the collection can be opened and closed", () => {
    expect(reducer(startState(), showCollection()).phase).toBe("collection");
    expect(reducer({ ...startState(), phase: "collection" }, backToTitle()).phase).toBe("title");
  });
});
