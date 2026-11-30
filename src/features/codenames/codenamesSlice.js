import { createSlice } from "@reduxjs/toolkit";
import { shuffle } from "../../utils/random";
import { WORDS } from "./words";

export const other = (team) => (team === "red" ? "blue" : "red");

// Builds a fresh board. All randomness is here, never in reducers.
export function createGame(random = Math.random, words = WORDS) {
  const first = random() < 0.5 ? "red" : "blue";
  const colours = shuffle(
    [
      ...Array(9).fill(first),
      ...Array(8).fill(other(first)),
      ...Array(7).fill("neutral"),
      "assassin",
    ],
    random
  );
  const cards = shuffle(words, random)
    .slice(0, 25)
    .map((word, i) => ({ word, colour: colours[i], revealed: false }));
  return { cards, turn: first };
}

export const initialState = {
  cards: [],
  turn: "red",
  winner: null, // "red" | "blue" | null
  assassinHit: false,
  spyView: "hidden", // "hidden" | "cover" | "shown"
};

const remainingIn = (cards, team) =>
  cards.filter((c) => c.colour === team && !c.revealed).length;

const codenamesSlice = createSlice({
  name: "codenames",
  initialState: { ...initialState, ...createGame() },
  reducers: {
    newGame: {
      reducer: (_state, action) => ({ ...initialState, ...action.payload }),
      prepare: () => ({ payload: createGame() }),
    },
    guess: (state, action) => {
      const card = state.cards[action.payload];
      if (!card || card.revealed || state.winner || state.spyView !== "hidden") return;
      card.revealed = true;
      if (card.colour === "assassin") {
        state.winner = other(state.turn);
        state.assassinHit = true;
      } else if (remainingIn(state.cards, "red") === 0) {
        state.winner = "red";
      } else if (remainingIn(state.cards, "blue") === 0) {
        state.winner = "blue";
      } else if (card.colour !== state.turn) {
        state.turn = other(state.turn);
      }
    },
    endTurn: (state) => {
      if (!state.winner) state.turn = other(state.turn);
    },
    requestSpyView: (state) => {
      if (!state.winner) state.spyView = "cover";
    },
    showSpyView: (state) => {
      if (state.spyView === "cover") state.spyView = "shown";
    },
    hideSpyView: (state) => {
      state.spyView = "hidden";
    },
  },
});

export const { newGame, guess, endTurn, requestSpyView, showSpyView, hideSpyView } =
  codenamesSlice.actions;

export const selectGame = (state) => state.codenames;
export const selectRemaining = (team) => (state) =>
  remainingIn(state.codenames.cards, team);

export default codenamesSlice.reducer;
