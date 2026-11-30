import { describe, expect, it } from "vitest";
import { QUESTIONS } from "./questions";
import reducer, { answer, createRound, next, QUESTIONS_PER_ROUND } from "./titanicQuizSlice";

const seeded = () => {
  let s = 7;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
};

const start = () => ({
  questions: createRound(seeded()),
  current: 0,
  selected: null,
  score: 0,
  finished: false,
});

describe("createRound", () => {
  it("picks the right number of questions and tracks the correct answer", () => {
    const round = createRound(seeded());
    expect(round).toHaveLength(QUESTIONS_PER_ROUND);
    for (const q of round) {
      const source = QUESTIONS.find((s) => s.id === q.id);
      expect(q.options[q.correct]).toBe(source.options[0]);
      expect([...q.options].sort()).toEqual([...source.options].sort());
    }
  });
});

describe("question data", () => {
  it("has unique ids and 4 unique options per question", () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    for (const q of QUESTIONS) expect(new Set(q.options).size).toBe(4);
  });
});

describe("answering", () => {
  it("scores a correct answer and locks the question", () => {
    let s = start();
    s = reducer(s, answer(s.questions[0].correct));
    expect(s.score).toBe(1);
    const again = reducer(s, answer((s.questions[0].correct + 1) % 4));
    expect(again.score).toBe(1);
    expect(again.selected).toBe(s.selected);
  });

  it("does not score a wrong answer", () => {
    let s = start();
    s = reducer(s, answer((s.questions[0].correct + 1) % 4));
    expect(s.score).toBe(0);
  });

  it("can't move on before answering, and finishes after the last question", () => {
    let s = start();
    expect(reducer(s, next()).current).toBe(0);
    for (let i = 0; i < QUESTIONS_PER_ROUND; i++) {
      s = reducer(s, answer(s.questions[s.current].correct));
      s = reducer(s, next());
    }
    expect(s.finished).toBe(true);
    expect(s.score).toBe(QUESTIONS_PER_ROUND);
  });
});
