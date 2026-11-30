import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  endTurn,
  guess,
  hideSpyView,
  newGame,
  requestSpyView,
  selectGame,
  selectRemaining,
  showSpyView,
} from "../../features/codenames/codenamesSlice";

const cap = (s) => s[0].toUpperCase() + s.slice(1);

export default function Codenames() {
  const dispatch = useDispatch();
  const { cards, turn, winner, assassinHit, spyView } = useSelector(selectGame);
  const redLeft = useSelector(selectRemaining("red"));
  const blueLeft = useSelector(selectRemaining("blue"));
  const spying = spyView === "shown";

  return (
    <div className="game">
      <div className="topbar">
        <Link to="/">← All games</Link>
        <h1>🕵️ Secret Agents</h1>
        <button
          className="secondary"
          onClick={() => window.confirm("Start a new game?") && dispatch(newGame())}
        >
          New game
        </button>
      </div>

      <div className={`status ${winner ? "over" : turn}`}>
        {winner
          ? `🎉 ${cap(winner)} team wins!${assassinHit ? " The other team found the Assassin!" : ""}`
          : `${cap(turn)} team's turn`}
      </div>
      <div className="scores">
        <span className="red">Red left: {redLeft}</span>
        <span className="blue">Blue left: {blueLeft}</span>
      </div>

      <div className={`board${spying ? " spy" : ""}`}>
        {cards.map((c, i) => (
          <button
            key={c.word}
            className={`card ${c.colour}${c.revealed ? " revealed" : ""}`}
            disabled={c.revealed || !!winner || spyView !== "hidden"}
            onClick={() => dispatch(guess(i))}
          >
            {c.word}
          </button>
        ))}
      </div>

      <div className="controls">
        <button disabled={!!winner} onClick={() => dispatch(endTurn())}>
          End turn
        </button>
        <button
          disabled={!!winner}
          onClick={() => dispatch(spying ? hideSpyView() : requestSpyView())}
        >
          {spying ? "🙈 Hide map" : "🕵️ Spymaster view"}
        </button>
      </div>

      <details className="rules">
        <summary>How to play</summary>
        <ol>
          <li>Split into two teams: Red and Blue. Each team picks a Spymaster.</li>
          <li>Spymasters take turns looking at the secret map (press “Spymaster view” – guessers look away!).</li>
          <li>On your turn, the Spymaster says ONE word and ONE number out loud, like “animal, 2”. The clue can't be a word on the board.</li>
          <li>Your team taps the words they think match. Right colour = keep guessing. Wrong colour or grey = turn over.</li>
          <li>Find all your team's words first to win. Hit the black Assassin and you lose instantly!</li>
        </ol>
      </details>

      {spyView === "cover" && (
        <div className="cover">
          <h2>🤫 Spymasters only!</h2>
          <p>Everyone else, look away. Spymaster, tap when you're ready.</p>
          <button onClick={() => dispatch(showSpyView())}>Show the secret map</button>
          <button className="secondary" onClick={() => dispatch(hideSpyView())}>
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
