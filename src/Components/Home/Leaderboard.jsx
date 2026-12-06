import { useState } from "react";
import { useDispatch } from "react-redux";
import { restart as restartTetris } from "../../features/tetris/tetrisSlice";
import { restart as restartQuiz } from "../../features/titanicQuiz/titanicQuizSlice";
import { restart as restartReef } from "../../features/reefSwim/reefSwimSlice";
import { backToSetup } from "../../features/jigsaw/jigsawSlice";
import { resetGame } from "../../features/whackAMole/whackAMoleSlice";
import { formatTime } from "../../features/jigsaw/jigsawUtils";
import { useLeaderboard } from "../../features/leaderboard/LeaderboardProvider";

const PLAYERS = ["Dylan", "Theo"];
const BASE_ROWS = [
  { game: "reefSwim", variant: "easy", label: "Reef Swim · Easy" },
  { game: "reefSwim", variant: "medium", label: "Reef Swim · Medium" },
  { game: "reefSwim", variant: "hard", label: "Reef Swim · Hard" },
  { game: "tetris", variant: "standard", label: "Tetris" },
  { game: "titanicQuiz", variant: "standard", label: "Titanic Quiz" },
  { game: "whackAMole", variant: "standard", label: "Whack Peter Rabbit" },
];

export default function Leaderboard() {
  const dispatch = useDispatch();
  const { configured, authLoading, user, player, setPlayer, records, recordsStatus, refreshRecords, login, logout } = useLeaderboard();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const choosePlayer = (name) => {
    if (name === player) return;
    dispatch(restartTetris());
    dispatch(restartQuiz());
    dispatch(restartReef());
    dispatch(backToSetup());
    dispatch(resetGame());
    setPlayer(name);
  };
  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
    } finally {
      setPassword("");
      setSubmitting(false);
    }
  };
  const pieceCounts = [...new Set(records.filter((r) => r.game === "jigsaw").map((r) => Number(r.variant)))]
    .filter(Number.isInteger).sort((a, b) => a - b);
  const rows = [
    ...(pieceCounts.length ? pieceCounts.map((count) => ({
      game: "jigsaw", variant: String(count), label: `Jigsaw · ${count} pieces`,
    })) : [{ game: "jigsaw", variant: "none", label: "Jigsaw · timed" }]),
    ...BASE_ROWS,
  ];

  return (
    <section className="leaderboard" aria-labelledby="leaderboard-heading">
      <h2 id="leaderboard-heading">Family leaderboard</h2>
      <p>Choose who’s playing before starting a game. Scores are saved when a game ends; Peter Rabbit scores are saved after each level.</p>
      {!configured && <p>Online scores aren’t configured yet. Games can still be played without signing in.</p>}
      {configured && authLoading && <p>Checking family sign-in…</p>}
      {configured && !authLoading && !user && (
        <form className="leaderboard-login" onSubmit={submit}>
          <p>Grown-ups: sign in to save and see scores across devices.</p>
          <label>Email <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label>Password <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          <button type="submit" disabled={submitting}>{submitting ? "Signing in…" : "Sign in"}</button>
        </form>
      )}
      {user && (
        <>
          <div className="leaderboard-player">
            <strong>Who’s playing?</strong>
            {PLAYERS.map((name) => (
              <button key={name} type="button" aria-pressed={player === name} onClick={() => choosePlayer(name)}>{name}</button>
            ))}
            <button type="button" className="leaderboard-signout" onClick={logout}>Sign out</button>
          </div>
          <p>{player ? `${player} is playing.` : "Choose Dylan or Theo to save scores."} Changing player starts fresh games.</p>
          {recordsStatus === "loading" && <p>Loading scores…</p>}
          {recordsStatus === "error" && <p>Scores could not be loaded. <button type="button" onClick={refreshRecords}>Try again</button></p>}
          {recordsStatus === "ready" && <div className="leaderboard-table-wrap">
            <table>
              <thead><tr><th scope="col">Game</th>{PLAYERS.map((name) => <th scope="col" key={name}>{name}</th>)}</tr></thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={`${row.game}-${row.variant}`}>
                    <th scope="row">{row.label}</th>
                    {PLAYERS.map((name) => {
                      const record = records.find((r) => r.player === name && r.game === row.game && r.variant === row.variant);
                      return <td key={name}>{record ? (row.game === "jigsaw" ? formatTime(record.value) : record.value) : "—"}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>}
          <p className="leaderboard-footnote">Jigsaw shows fastest timed puzzles by actual piece count. Relaxed puzzles aren’t scored. Existing device-only bests stay separate.</p>
        </>
      )}
    </section>
  );
}
