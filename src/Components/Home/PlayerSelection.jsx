import { useDispatch } from "react-redux";
import { restart as restartTetris } from "../../features/tetris/tetrisSlice";
import { restart as restartQuiz } from "../../features/titanicQuiz/titanicQuizSlice";
import { restart as restartReef } from "../../features/reefSwim/reefSwimSlice";
import { backToSetup } from "../../features/jigsaw/jigsawSlice";
import { resetGame } from "../../features/whackAMole/whackAMoleSlice";
import { resetMaze } from "../../features/mineMaze/mineMazeSlice";
import { useLeaderboard } from "../../features/leaderboard/LeaderboardProvider";
import { PLAYERS } from "../../features/leaderboard/storage";
import "./Home.css";

export default function PlayerSelection() {
  const dispatch = useDispatch();
  const { setPlayer } = useLeaderboard();

  const choosePlayer = (name) => {
    dispatch(restartTetris());
    dispatch(restartQuiz());
    dispatch(restartReef());
    dispatch(backToSetup());
    dispatch(resetGame());
    dispatch(resetMaze());
    setPlayer(name);
  };

  return (
    <main className="home player-selection">
      <section className="player-selection-card" aria-labelledby="player-heading">
        <p className="home-section-label">DYLAN &amp; THEO'S GAMEDECK</p>
        <h1 id="player-heading">Who's playing?</h1>
        <p>Choose your name to start playing and save your scores.</p>
        <div className="player-selection-buttons">
          {PLAYERS.map((name) => (
            <button key={name} type="button" onClick={() => choosePlayer(name)}>{name}</button>
          ))}
        </div>
      </section>
    </main>
  );
}
