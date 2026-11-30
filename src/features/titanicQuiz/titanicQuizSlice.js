import { createSlice } from "@reduxjs/toolkit";
import { shuffle } from "../../utils/random";
import { QUESTIONS } from "./questions";

export const QUESTIONS_PER_ROUND = 10;

// Builds a round. All randomness happens here, never in reducers.
// The first option in each source question is the right answer, so we record
// where it lands after shuffling.
export function createRound(random = Math.random, pool = QUESTIONS) {
  return shuffle(pool, random)
    .slice(0, QUESTIONS_PER_ROUND)
    .map(({ id, text, options, fact }) => {
      const shuffled = shuffle(options, random);
      return { id, text, fact, options: shuffled, correct: shuffled.indexOf(options[0]) };
    });
}

export const initialState = {
  questions: [],
  current: 0,
  selected: null, // option index picked for the current question
  score: 0,
  finished: false,
};

const quizSlice = createSlice({
  name: "titanicQuiz",
  initialState: { ...initialState, questions: createRound() },
  reducers: {
    restart: {
      reducer: (_state, action) => ({ ...initialState, questions: action.payload }),
      prepare: () => ({ payload: createRound() }),
    },
    answer: (state, action) => {
      if (state.finished || state.selected !== null) return;
      const q = state.questions[state.current];
      if (!q || !(action.payload in q.options)) return;
      state.selected = action.payload;
      if (action.payload === q.correct) state.score += 1;
    },
    next: (state) => {
      if (state.finished || state.selected === null) return;
      if (state.current + 1 >= state.questions.length) {
        state.finished = true;
      } else {
        state.current += 1;
        state.selected = null;
      }
    },
  },
});

export const { restart, answer, next } = quizSlice.actions;
export const selectQuiz = (state) => state.titanicQuiz;
export default quizSlice.reducer;
