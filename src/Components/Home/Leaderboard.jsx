import AllGamesLink from "../AllGamesLink/AllGamesLink";
import { useLeaderboard } from "../../features/leaderboard/LeaderboardProvider";
import { PLAYERS } from "../../features/leaderboard/storage";
import { bestReefScore } from "../../features/reefSwim/scoring";
import "./Home.css";

const BASE_ROWS = [
  { game: "reefSwim", variant: "standard", label: "Reef Swim" },
  { game: "tetris", variant: "standard", label: "Tetris" },
  { game: "titanicQuiz", variant: "standard", label: "Titanic Quiz" },
  { game: "whackAMole", variant: "carrots", label: "Peter Rabbit's Garden" },
  { game: "mineMaze", variant: "points", label: "Gem Mine Maze" },
];

export function LeaderboardStar() {
  return (
    <svg className="leaderboard-star" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <path d="M60 7 74 35 105 39 83 61 88 93 60 78 32 93 37 61 15 39 46 35Z" fill="#ffcf58" stroke="#e99b45" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="49" cy="50" r="3" fill="#58417a" />
      <circle cx="71" cy="50" r="3" fill="#58417a" />
      <path d="M52 62 Q60 70 68 62" fill="none" stroke="#58417a" strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="59" r="4" fill="#f29788" opacity=".8" />
      <circle cx="80" cy="59" r="4" fill="#f29788" opacity=".8" />
    </svg>
  );
}

export function LeaderboardTable() {
  const { records } = useLeaderboard();
  const legacyGarden = records.some((record) =>
    record.game === "whackAMole" && ["standard", "easy", "medium", "hard"].includes(record.variant)
  );
  const rows = legacyGarden
    ? BASE_ROWS.flatMap((row) => row.game === "whackAMole"
      ? [row, { game: "whackAMole", variant: "legacy", label: "Peter Rabbit · earlier" }] : [row])
    : BASE_ROWS;

  return (
    <div className="leaderboard-table-wrap">
      <table>
        <thead><tr><th scope="col">Game</th>{PLAYERS.map((name) => <th scope="col" key={name}>{name}</th>)}</tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.game}-${row.variant}`}>
              <th scope="row">{row.label}</th>
              {PLAYERS.map((name) => {
                const record = records.find((r) => r.player === name && r.game === row.game && r.variant === row.variant);
                const rabbitVariants = row.variant === "legacy"
                  ? ["standard", "easy", "medium", "hard"] : ["carrots-easy", "carrots-medium", "carrots-hard"];
                const rabbitScores = row.game === "whackAMole"
                  ? records.filter((r) => r.player === name && r.game === row.game && rabbitVariants.includes(r.variant)).map((r) => r.value)
                  : [];
                const value = row.game === "reefSwim" ? bestReefScore(records, name)
                  : rabbitScores.length ? Math.max(...rabbitScores) : record?.value;
                return <td key={name}>{value == null ? "—" : value}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Leaderboard() {
  return (
    <main className="leaderboard-page">
      <AllGamesLink />
      <div className="leaderboard-inner">
        <section className="leaderboard" aria-labelledby="leaderboard-heading">
          <header className="leaderboard-header">
            <LeaderboardStar />
            <h1 id="leaderboard-heading">Leaderboard</h1>
          </header>
          <LeaderboardTable />
        </section>
      </div>
    </main>
  );
}
