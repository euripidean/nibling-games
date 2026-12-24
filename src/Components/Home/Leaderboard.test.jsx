import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LeaderboardProvider } from "../../features/leaderboard/LeaderboardProvider";
import Leaderboard from "./Leaderboard";

afterEach(() => vi.unstubAllGlobals());

describe("maze leaderboard", () => {
  it("shows one combined score per player without displaying earlier maze records", () => {
    const records = [
      { player: "Dylan", game: "mineMaze", variant: "time", value: 42 },
      { player: "Dylan", game: "mineMaze", variant: "medium", value: 6 },
      { player: "Dylan", game: "mineMaze", variant: "hard", value: 5 },
      { player: "Dylan", game: "mineMaze", variant: "points", value: 1620 },
      { player: "Theo", game: "mineMaze", variant: "points", value: 318 },
    ];
    vi.stubGlobal("localStorage", { getItem: () => JSON.stringify(records) });
    const markup = renderToStaticMarkup(
      <MemoryRouter><LeaderboardProvider><Leaderboard /></LeaderboardProvider></MemoryRouter>
    );
    expect(markup.match(/Gem Mine Maze/g)).toHaveLength(1);
    expect(markup).toMatch(/Gem Mine Maze<\/th><td>1620<\/td><td>318<\/td>/);
    expect(markup).not.toContain("Gem Mine Maze ·");
  });
});
