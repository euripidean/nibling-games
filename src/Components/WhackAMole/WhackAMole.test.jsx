import { configureStore } from "@reduxjs/toolkit";
import { renderToStaticMarkup } from "react-dom/server";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LeaderboardProvider } from "../../features/leaderboard/LeaderboardProvider";
import reducer, { startGame } from "../../features/whackAMole/whackAMoleSlice";
import { playCorrect, playGem, playWin, playWrong } from "../../utils/sounds";
import Leaderboard from "../Home/Leaderboard";
import WhackAMole, { tapGardenWithSounds } from "./WhackAMole";

vi.mock("../../utils/sounds", () => ({
  playCorrect: vi.fn(), playGem: vi.fn(), playWin: vi.fn(), playWrong: vi.fn(),
}));

beforeEach(() => vi.clearAllMocks());

function renderGame(state) {
  const store = configureStore({
    reducer: { whackAMole: reducer },
    preloadedState: { whackAMole: state },
  });

  return renderToStaticMarkup(
    <Provider store={store}>
      <MemoryRouter><WhackAMole /></MemoryRouter>
    </Provider>
  );
}

describe("garden sounds", () => {
  function storeFor(kind, hitsThisLevel = 0) {
    const state = {
      ...reducer(undefined, startGame()),
      hitsThisLevel,
      targets: [{ id: 1, position: 0, kind, expiresAt: 5000 }],
    };
    return configureStore({ reducer: { whackAMole: reducer }, preloadedState: { whackAMole: state } });
  }

  it("sounds for collected vegetables but not expired or repeated taps", () => {
    const carrot = storeFor("carrot");
    tapGardenWithSounds(carrot, 1, 1000);
    tapGardenWithSounds(carrot, 1, 1001);
    expect(playCorrect).toHaveBeenCalledOnce();
    const corn = storeFor("corn");
    tapGardenWithSounds(corn, 1, 1000);
    expect(playGem).toHaveBeenCalledOnce();
    const expired = storeFor("broccoli");
    tapGardenWithSounds(expired, 1, 5000);
    expect(playGem).toHaveBeenCalledOnce();
  });

  it("sounds for friends even at zero points and celebrates a completed level", () => {
    const friend = storeFor("hedgehog");
    tapGardenWithSounds(friend, 1, 1000);
    expect(playWrong).toHaveBeenCalledOnce();
    const last = storeFor("broccoli", 19);
    tapGardenWithSounds(last, 1, 1000);
    expect(last.getState().whackAMole.levelComplete).toBe(true);
    expect(playWin).toHaveBeenCalledOnce();
    expect(playGem).not.toHaveBeenCalled();
  });
});

describe("Peter Rabbit's Garden screens", () => {
  it("shows an illustrated points key for all three vegetables", () => {
    const markup = renderGame(reducer(undefined, { type: "test" }));
    expect(markup).toMatch(/aria-label="Vegetable points"/);
    expect(markup).toMatch(/<svg[^>]*>.*?<\/svg><span>Carrot<br\/><strong>3–10 points<\/strong>/);
    expect(markup).toMatch(/<svg[^>]*>.*?<\/svg><span>Broccoli<br\/><strong>15 points<\/strong>/);
    expect(markup).toMatch(/<svg[^>]*>.*?<\/svg><span>Golden corn<br\/><strong>30 points<\/strong>/);
  });

  it("offers a route back to all games before, during, and after play", () => {
    const ready = reducer(undefined, { type: "test" });
    const playing = reducer(ready, startGame());
    const screens = [
      ready,
      playing,
      { ...playing, isPlaying: false, levelComplete: true, currentLevel: 2 },
      { ...playing, isPlaying: false, gameOver: true, currentLevel: 10 },
    ];
    for (const screen of screens) {
      expect(renderGame(screen)).toMatch(/<a\b[^>]*href="\/"[^>]*>← All games<\/a>/);
    }
  });

  it("renders simultaneous carrots and Peter as separate targets", () => {
    const state = {
      ...reducer(undefined, startGame("medium")),
      targets: [
        { id: 1, position: 0, kind: "carrot", expiresAt: 5000 },
        { id: 2, position: 1, kind: "peter", expiresAt: 5000 },
        { id: 3, position: 2, kind: "carrot", expiresAt: 5000 },
      ],
    };
    const markup = renderGame(state);
    expect(markup.match(/aria-label="Collect carrot"/g)).toHaveLength(2);
    expect(markup.match(/aria-label="Peter Rabbit"/g)).toHaveLength(1);
  });

  it("renders bonus vegetables and woodland friends as distinct targets", () => {
    const state = {
      ...reducer(undefined, startGame("hard")),
      targets: [
        { id: 1, position: 0, kind: "broccoli", expiresAt: 5000 },
        { id: 2, position: 1, kind: "corn", expiresAt: 5000 },
        { id: 3, position: 2, kind: "squirrel", expiresAt: 5000 },
        { id: 4, position: 3, kind: "hedgehog", expiresAt: 5000 },
      ],
      reminderUntil: 2000,
      reminderFriend: "squirrel",
      reminderPenalty: 5,
    };
    const markup = renderGame(state);
    for (const label of ["Collect broccoli", "Collect golden corn", "Squirrel", "Hedgehog"]) {
      expect(markup).toContain(`aria-label="${label}"`);
    }
    expect(markup).toContain("golden-corn");
    expect(markup).toContain("Oops! Leave the squirrel to play. -5 points");
    expect(markup).toContain("Vegetables: 0/20");
  });

  it("shows carrot scores separately from scores in the earlier game", () => {
    const records = [
      { player: "Dylan", game: "whackAMole", variant: "easy", value: 100 },
      { player: "Dylan", game: "whackAMole", variant: "carrots-medium", value: 40 },
    ];
    vi.stubGlobal("localStorage", { getItem: () => JSON.stringify(records) });
    try {
      const markup = renderToStaticMarkup(
        <MemoryRouter><LeaderboardProvider><Leaderboard /></LeaderboardProvider></MemoryRouter>
      );
      expect(markup).toMatch(/Peter Rabbit&#x27;s Garden<\/th><td>40<\/td><td>—<\/td>/);
      expect(markup).toMatch(/Peter Rabbit · earlier<\/th><td>100<\/td><td>—<\/td>/);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
