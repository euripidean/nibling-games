import { useState } from "react";
import { Link } from "react-router-dom";
import { GAMES } from "../../features/home/games";
import { useLeaderboard } from "../../features/leaderboard/LeaderboardProvider";
import { LeaderboardStar, LeaderboardTable } from "./Leaderboard";
import "./Home.css";

function GameArt({ art }) {
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true" focusable="false">
      {art === "titanic" && (
        <>
          <rect width="320" height="180" fill="#b9ddf2" />
          <circle cx="260" cy="38" r="20" fill="#fff5c9" />
          <path d="M0 126 Q45 113 90 126 T180 126 T270 126 T360 126 V180 H0Z" fill="#579fbd" />
          <path d="M48 98 H261 L235 137 Q222 145 99 137Z" fill="#263d5a" />
          <path d="M69 94 H243 L237 105 H75Z" fill="#f3f0e2" />
          <path d="M104 79 H214 V94 H104Z" fill="#fff8e6" />
          {[118, 144, 170, 196].map((x) => (
            <g key={x}>
              <rect x={x} y="61" width="15" height="19" rx="2" fill="#df9a62" />
              <path d={`M${x} 61 h15 v5 h-15z`} fill="#394151" />
            </g>
          ))}
          <path d="M0 148 Q40 137 80 148 T160 148 T240 148 T320 148 V180 H0Z" fill="#367b9c" />
          <path d="M36 157 q20 -8 40 0 M240 158 q20 -8 40 0" fill="none" stroke="#bce9ef" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {art === "blocks" && (
        <>
          <rect width="320" height="180" fill="#e1d8fc" />
          <circle cx="55" cy="47" r="42" fill="#f3edff" />
          <circle cx="276" cy="142" r="50" fill="#c5b7f4" />
          <g stroke="#fff" strokeWidth="3" strokeLinejoin="round">
            <path d="M78 32 h34 v34 h34 v34 h-68z" fill="#f38a7d" />
            <path d="M150 31 h34 v34 h34 v34 h-68z" fill="#f3c35d" />
            <path d="M114 104 h34 v-34 h34 v68 h-68z" fill="#7f75df" />
            <path d="M185 104 h68 v34 h-68z" fill="#63bfa8" />
            <path d="M78 104 h34 v34 h-34z" fill="#7ba8eb" />
          </g>
          <g fill="#fff" opacity=".65"><circle cx="249" cy="35" r="4" /><circle cx="54" cy="123" r="5" /><circle cx="235" cy="77" r="3" /></g>
        </>
      )}
      {art === "reef" && (
        <>
          <rect width="320" height="180" fill="#8ad9e3" />
          <path d="M0 133 Q80 111 160 133 T320 133 V180 H0Z" fill="#48a9b5" />
          <path d="M0 163 Q80 145 160 162 T320 160 V180 H0Z" fill="#f7d9a1" />
          <g fill="none" strokeLinecap="round" strokeWidth="10">
            <path d="M48 162 v-47 m0 27 l-17 -17 m17 4 l15 -18" stroke="#f17883" />
            <path d="M268 163 v-55 m0 31 l-15 -15 m15 4 l13 -15" stroke="#c877b5" />
          </g>
          <path d="M168 83 l-28 -18 v36z" fill="#e4774f" />
          <ellipse cx="187" cy="83" rx="32" ry="22" fill="#ffb365" />
          <path d="M180 64 Q188 83 180 102" fill="none" stroke="#fff0cf" strokeWidth="5" />
          <circle cx="205" cy="78" r="3" fill="#28505a" />
          <g fill="none" stroke="#e8ffff" strokeWidth="3" opacity=".8"><circle cx="115" cy="48" r="6" /><circle cx="130" cy="28" r="4" /><circle cx="235" cy="55" r="6" /></g>
        </>
      )}
      {art === "jigsaw" && (
        <>
          <rect width="320" height="180" fill="#f4d0b6" />
          <circle cx="58" cy="131" r="36" fill="#ffe1c9" />
          <circle cx="263" cy="42" r="30" fill="#f9dfcb" />
          <g stroke="#fff9ee" strokeWidth="4" strokeLinejoin="round">
            <path d="M75 41 h49 q-7 12 4 15 q12 2 7 -15 h38 v38 q-13 -6 -15 5 q-1 12 15 7 v37 h-42 q6 -15 -5 -16 q-12 -1 -7 16 H75Z" fill="#ed9674" />
            <path d="M177 41 h34 q-6 14 5 15 q12 1 7 -15 h28 v38 q-13 -6 -15 5 q-1 12 15 7 v37 h-74 V91 q-16 5 -15 -7 q2 -11 15 -5Z" fill="#70bba5" />
          </g>
          <g fill="#fff5e9"><circle cx="45" cy="45" r="4" /><circle cx="272" cy="124" r="5" /></g>
        </>
      )}
      {art === "garden" && (
        <>
          <rect width="320" height="180" fill="#c6e8b4" />
          <path d="M0 110 Q70 82 150 110 T320 105 V180 H0Z" fill="#8bcf83" />
          <ellipse cx="162" cy="145" rx="103" ry="24" fill="#b97c4a" />
          <ellipse cx="162" cy="140" rx="83" ry="17" fill="#785037" />
          <g stroke="#765c49" strokeWidth="3">
            <ellipse cx="139" cy="54" rx="10" ry="33" fill="#c9a98c" transform="rotate(-12 139 54)" />
            <ellipse cx="183" cy="54" rx="10" ry="33" fill="#c9a98c" transform="rotate(12 183 54)" />
            <ellipse cx="161" cy="104" rx="39" ry="35" fill="#d9bda2" />
          </g>
          <ellipse cx="139" cy="54" rx="4" ry="19" fill="#e9b5b4" transform="rotate(-12 139 54)" />
          <ellipse cx="183" cy="54" rx="4" ry="19" fill="#e9b5b4" transform="rotate(12 183 54)" />
          <circle cx="148" cy="101" r="3.5" fill="#4a3d37" /><circle cx="174" cy="101" r="3.5" fill="#4a3d37" />
          <ellipse cx="161" cy="112" rx="5" ry="3" fill="#b77473" />
          <path d="M0 157 Q80 138 110 155 T215 157 T320 153 V180 H0Z" fill="#6cb96d" />
          <g fill="#f3ad50"><circle cx="45" cy="125" r="5" /><circle cx="277" cy="137" r="5" /></g>
        </>
      )}
      {art === "mine" && (
        <>
          <rect width="320" height="180" fill="#263e3a" />
          <path d="M0 0h320v36H0zM0 144h320v36H0z" fill="#556e5c" />
          <path d="M0 36h48v36H0zm272 0h48v36h-48zM0 108h48v36H0zm272 0h48v36h-48z" fill="#657f69" />
          <path d="M48 36h224v108H48z" fill="#3c3028" />
          <path d="M80 36v108M240 36v108M48 52h224" fill="none" stroke="#99744b" strokeWidth="12" />
          <path d="M148 42h24v10h10v32h-10v10h-24V84h-10V52h10z" fill="#66e4d1" stroke="#277f79" strokeWidth="5" />
          <path d="M104 91h28v12h-28z" fill="#e2b55b" />
          <path d="M108 103h20v18h-20z" fill="#e6b184" />
          <path d="M104 121h28v20h-28z" fill="#60a897" />
          <path d="M100 141h12v8h-12zm24 0h12v8h-12z" fill="#334c58" />
          <path d="M192 97h26v47h-26z" fill="#e4b85c" stroke="#765338" strokeWidth="6" />
          <path d="M208 119h5v5h-5z" fill="#765338" />
          <path d="M17 16h13v7H17zm271 104h12v7h-12zM65 154h15v7H65zm154-146h13v7h-13z" fill="#92a68b" opacity=".7" />
        </>
      )}
    </svg>
  );
}

function DeckIllustration() {
  return (
    <svg className="home-hero-art" viewBox="0 0 280 210" aria-hidden="true" focusable="false">
      <circle cx="143" cy="102" r="90" fill="#47518d" />
      <circle cx="143" cy="102" r="70" fill="none" stroke="#6b76b3" strokeWidth="2" />
      <path d="M62 105 Q69 73 97 73 H184 Q213 73 220 105 L232 151 Q235 170 218 175 Q208 178 198 165 L179 145 H102 L82 165 Q72 178 62 175 Q45 170 49 151Z" fill="#f7d7a2" stroke="#fff1d2" strokeWidth="4" />
      <path d="M89 96 v31 M73 112 h32" stroke="#514d72" strokeWidth="9" strokeLinecap="round" />
      <circle cx="185" cy="99" r="7" fill="#ed8a79" /><circle cx="201" cy="114" r="7" fill="#7ebda9" /><circle cx="169" cy="114" r="7" fill="#8496e4" /><circle cx="185" cy="129" r="7" fill="#e7b45b" />
      <circle cx="130" cy="123" r="5" fill="#d8ae7c" /><circle cx="148" cy="123" r="5" fill="#d8ae7c" />
      <path d="M45 37 v16 M37 45 h16 M226 40 v20 M216 50 h20 M241 114 v12 M235 120 h12" stroke="#f5c875" strokeWidth="4" strokeLinecap="round" />
      <circle cx="74" cy="26" r="4" fill="#ef9d8b" /><circle cx="224" cy="87" r="4" fill="#96d7c6" />
    </svg>
  );
}

export default function Home() {
  const { player, setPlayer } = useLeaderboard();
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  return (
    <main className="home">
      <div className="home-inner">
        <header className="home-hero">
          <div className="home-hero-copy">
            <h1>Dylan &amp; Theo's <span>Gamedeck</span></h1>
            <p>{player} is playing!</p>
            <button className="home-explore" type="button" onClick={() => document.getElementById("games").scrollIntoView({ behavior: "smooth" })}>
              Pick a game <span aria-hidden="true">↓</span>
            </button>
            <div className="home-actions">
              <button type="button" onClick={() => {
                setLeaderboardOpen(true);
                document.getElementById("home-leaderboard").scrollIntoView({ behavior: "smooth" });
              }}>View leaderboard</button>
              <button type="button" onClick={() => setPlayer(null)}>Change player</button>
            </div>
          </div>
          <DeckIllustration />
        </header>

        <section className="home-leaderboard" id="home-leaderboard">
          <h2>
            <button type="button" className="scroll-heading" aria-expanded={leaderboardOpen}
              aria-controls="scroll-scores" onClick={() => setLeaderboardOpen(!leaderboardOpen)}>
              <LeaderboardStar />
              <span>Leaderboard</span>
              <span className="scroll-chevron" aria-hidden="true">⌄</span>
            </button>
          </h2>
          <div className={`scroll-unfurl${leaderboardOpen ? " is-open" : ""}`}>
            <div className="scroll-clip">
              <div id="scroll-scores" className="scroll-paper" aria-hidden={!leaderboardOpen} inert={!leaderboardOpen}>
                <LeaderboardTable />
              </div>
            </div>
          </div>
        </section>

        <section className="home-games" id="games" aria-labelledby="games-heading">
          <div className="home-section-heading">
            <div>
              <h2 id="games-heading">Your games</h2>
            </div>
          </div>
          <div className="home-game-list">
            {[...GAMES].sort((a, b) => a.title.localeCompare(b.title)).map((game) => (
              <Link key={game.path} className="home-game-card" to={game.path}>
                <div className="home-card-art"><GameArt art={game.art} /></div>
                <div className="home-card-content">
                  <h3>{game.title}</h3>
                  <p>{game.blurb}</p>
                  <span className="home-card-action">Let's play <span aria-hidden="true">→</span></span>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <footer className="home-footer">Made by Aunty Jane</footer>
      </div>
    </main>
  );
}
