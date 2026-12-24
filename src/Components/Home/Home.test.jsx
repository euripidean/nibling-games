import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LeaderboardProvider } from "../../features/leaderboard/LeaderboardProvider";
import Home from "./Home";

afterEach(() => vi.unstubAllGlobals());

describe("games page leaderboard", () => {
  it("starts collapsed with the actual scores inside the scroll", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => JSON.stringify([{ player: "Dylan", game: "mineMaze", variant: "points", value: 318 }]),
    });
    const markup = renderToStaticMarkup(
      <MemoryRouter><LeaderboardProvider><Home /></LeaderboardProvider></MemoryRouter>
    );
    expect(markup).toMatch(/aria-expanded="false"[^>]*aria-controls="scroll-scores"/);
    expect(markup).toMatch(/id="scroll-scores"[^>]*aria-hidden="true"/);
    expect(markup).toMatch(/Gem Mine Maze<\/th><td>318<\/td><td>—<\/td>/);
  });
});
