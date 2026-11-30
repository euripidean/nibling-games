import { describe, expect, it } from "vitest";
import reducer, {
  createGame,
  endTurn,
  guess,
  hideSpyView,
  requestSpyView,
  showSpyView,
} from "./codenamesSlice";

const seeded = () => {
  let s = 42;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
};

const setup = () => {
  const { cards, turn } = createGame(seeded());
  return { cards, turn, winner: null, assassinHit: false, spyView: "hidden" };
};
const indexOf = (state, pred) => state.cards.findIndex(pred);

describe("createGame", () => {
  it("makes 25 unique cards with the right colour split", () => {
    const { cards, turn } = createGame(seeded());
    const count = (c) => cards.filter((x) => x.colour === c).length;
    expect(cards).toHaveLength(25);
    expect(new Set(cards.map((c) => c.word)).size).toBe(25);
    expect(count(turn)).toBe(9);
    expect(count(turn === "red" ? "blue" : "red")).toBe(8);
    expect(count("neutral")).toBe(7);
    expect(count("assassin")).toBe(1);
  });
});

describe("guess", () => {
  it("keeps the turn on a correct guess", () => {
    const s = setup();
    const i = indexOf(s, (c) => c.colour === s.turn);
    const next = reducer(s, guess(i));
    expect(next.cards[i].revealed).toBe(true);
    expect(next.turn).toBe(s.turn);
  });

  it("passes the turn on a neutral or enemy guess", () => {
    const s = setup();
    const i = indexOf(s, (c) => c.colour === "neutral");
    expect(reducer(s, guess(i)).turn).not.toBe(s.turn);
  });

  it("loses the game on the assassin", () => {
    const s = setup();
    const i = indexOf(s, (c) => c.colour === "assassin");
    const next = reducer(s, guess(i));
    expect(next.winner).not.toBe(s.turn);
    expect(next.assassinHit).toBe(true);
  });

  it("wins when a team's last card is revealed", () => {
    let s = setup();
    s.cards.forEach((_, i) => {
      if (s.cards[i].colour === s.turn) s = reducer(s, guess(i));
    });
    expect(s.winner).toBe(s.turn);
  });

  it("ignores guesses while the spymaster map is up or after the game ends", () => {
    const s = setup();
    const i = indexOf(s, (c) => c.colour === s.turn);
    expect(reducer({ ...s, spyView: "shown" }, guess(i)).cards[i].revealed).toBe(false);
    expect(reducer({ ...s, winner: "red" }, guess(i)).cards[i].revealed).toBe(false);
  });
});

describe("turns and spy view", () => {
  it("endTurn switches team", () => {
    const s = setup();
    expect(reducer(s, endTurn()).turn).not.toBe(s.turn);
  });

  it("spy view goes hidden -> cover -> shown -> hidden", () => {
    let s = setup();
    s = reducer(s, requestSpyView());
    expect(s.spyView).toBe("cover");
    s = reducer(s, showSpyView());
    expect(s.spyView).toBe("shown");
    s = reducer(s, hideSpyView());
    expect(s.spyView).toBe("hidden");
  });
});
