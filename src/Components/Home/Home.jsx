import { Link } from "react-router-dom";
import { GAMES } from "../../features/home/games";

export default function Home() {
  return (
    <main className="home">
      <h1>🎲 Nibling Games</h1>
      <p className="tagline">Home-made games, just for us.</p>
      <div className="game-list">
        {GAMES.map((g) => (
          <Link key={g.path} className="game-card" to={g.path}>
            <span className="emoji">{g.emoji}</span>
            <strong>{g.title}</strong>
            <span>{g.blurb}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
