import { configureStore } from "@reduxjs/toolkit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import reducer, { answer, initialState, next } from "../../features/titanicQuiz/titanicQuizSlice";
import { playCorrect, playGem, playWin, playWrong } from "../../utils/sounds";
import { dispatchQuizWithSounds } from "./TitanicQuiz";

vi.mock("../../utils/sounds", () => ({
  playCorrect: vi.fn(), playGem: vi.fn(), playWin: vi.fn(), playWrong: vi.fn(),
}));

beforeEach(() => vi.clearAllMocks());

function quizStore() {
  const state = { ...initialState, questions: [{ options: ["a", "b"], correct: 0 }] };
  return configureStore({ reducer: { titanicQuiz: reducer }, preloadedState: { titanicQuiz: state } });
}

describe("quiz sounds", () => {
  it("sounds once for a correct answer and celebrates a perfect finish", () => {
    const store = quizStore();
    dispatchQuizWithSounds(store, answer(0));
    dispatchQuizWithSounds(store, answer(0));
    expect(playCorrect).toHaveBeenCalledOnce();
    dispatchQuizWithSounds(store, next());
    dispatchQuizWithSounds(store, next());
    expect(playWin).toHaveBeenCalledOnce();
  });

  it("sounds gently for an incorrect answer and a completed quiz", () => {
    const store = quizStore();
    dispatchQuizWithSounds(store, answer(5));
    expect(playWrong).not.toHaveBeenCalled();
    dispatchQuizWithSounds(store, answer(1));
    expect(playWrong).toHaveBeenCalledOnce();
    dispatchQuizWithSounds(store, next());
    expect(playGem).toHaveBeenCalledOnce();
    expect(playWin).not.toHaveBeenCalled();
  });
});
