import { Link } from "react-router-dom";
import { useLeaderboard } from "../../features/leaderboard/LeaderboardProvider";
import { PLAYERS } from "../../features/leaderboard/storage";
import { bestReefScore } from "../../features/reefSwim/scoring";
import "./Home.css";

const BASE_ROWS = [
  { game: "reefSwim", variant: "standard", label: "Reef Swim" },
  { game: "tetris", variant: "standard", label: "Tetris" },
  { game: "titanicQuiz", variant: "standard", label: "Titanic Quiz" },
  { game: "whackAMole", variant: "standard", label: "Whack Peter Rabbit" },
  { game: "mineMaze", variant: "standard", label: "Gem Mine Maze" },
];

export default function Leaderboard() {
  const { records } = useLeaderboard();

  return (
    <main className="leaderboard-page">
      <div className="leaderboard-inner">
        <Link className="leaderboard-back" to="/">← Back to games</Link>
        <section className="leaderboard" aria-labelledby="leaderboard-heading">
          <header className="leaderboard-header">
            <svg className="leaderboard-star" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
              <path d="M60 7 74 35 105 39 83 61 88 93 60 78 32 93 37 61 15 39 46 35Z" fill="#ffcf58" stroke="#e99b45" strokeWidth="5" strokeLinejoin="round" />
              <circle cx="49" cy="50" r="3" fill="#58417a" />
              <circle cx="71" cy="50" r="3" fill="#58417a" />
              <path d="M52 62 Q60 70 68 62" fill="none" stroke="#58417a" strokeWidth="3" strokeLinecap="round" />
              <circle cx="40" cy="59" r="4" fill="#f29788" opacity=".8" />
              <circle cx="80" cy="59" r="4" fill="#f29788" opacity=".8" />
            </svg>
            <h1 id="leaderboard-heading">Leaderboard</h1>
          </header>
          <div className="leaderboard-table-wrap">
            <table>
              <thead><tr><th scope="col">Game</th>{PLAYERS.map((name) => <th scope="col" key={name}>{name}</th>)}</tr></thead>
              <tbody>
                {BASE_ROWS.map((row) => (
                  <tr key={`${row.game}-${row.variant}`}>
                    <th scope="row">{row.label}</th>
                    {PLAYERS.map((name) => {
                      const record = records.find((r) => r.player === name && r.game === row.game && r.variant === row.variant);
                      const value = row.game === "reefSwim" ? bestReefScore(records, name) : record?.value;
                      return <td key={name}>{value ?? "—"}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="leaderboard-footnote">Reef: Easy ×1 · Medium ×2 · Hard ×3<br />Maze: fewest steps</p>
          <p className="leaderboard-footnote">Scores stay in this browser. Clearing its data removes them.</p>
        </section>
      </div>
    </main>
  );
}
