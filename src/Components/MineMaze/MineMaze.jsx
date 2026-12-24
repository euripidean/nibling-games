import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { EXIT, formatMazeTime, GEM_COUNT, move, startMaze } from "../../features/mineMaze/mineMazeSlice";
import GameControls from "../GameControls/GameControls";
import "./MineMaze.css";

const KEYS = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right",
};

function Miner() {
  return (
    <svg viewBox="0 0 32 32" className="mine-icon" aria-hidden="true" shapeRendering="crispEdges">
      <path fill="#352a25" d="M7 6h18v6H7z" />
      <path fill="#e0a96f" d="M8 11h16v10H8z" />
      <path fill="#543c34" d="M11 14h3v3h-3zm7 0h3v3h-3z" />
      <path fill="#eab84d" d="M5 5h22v5H5zM9 2h14v4H9z" />
      <path fill="#fff1a7" d="M14 5h4v4h-4z" />
      <path fill="#4d9e91" d="M7 21h18v7H7z" />
      <path fill="#304e62" d="M9 28h6v4H9zm8 0h6v4h-6z" />
    </svg>
  );
}

function Gem() {
  return (
    <svg viewBox="0 0 32 32" className="mine-icon mine-gem" aria-hidden="true" shapeRendering="crispEdges">
      <path fill="#207f88" d="M10 3h12v4h5v15h-5v5h-5v3h-3v-3H9v-5H5V7h5z" />
      <path fill="#6ff2e1" d="M11 6h10v4h4v10h-4v5h-4v3h-3v-3h-4v-5H7V10h4z" />
      <path fill="#c6fff5" d="M10 9h4v8h-4zm4-3h4v3h-4z" />
    </svg>
  );
}

function Exit({ unlocked }) {
  return (
    <svg viewBox="0 0 32 32" className="mine-icon" aria-hidden="true" shapeRendering="crispEdges">
      <path fill="#34251d" d="M4 3h24v27H4z" />
      <path fill={unlocked ? "#f5c769" : "#80583d"} d="M8 7h16v23H8z" />
      <path fill={unlocked ? "#ffedaa" : "#b27a4b"} d="M11 10h10v17H11z" />
      <path fill="#66452c" d="M19 18h3v3h-3z" />
    </svg>
  );
}

export default function MineMaze() {
  const dispatch = useDispatch();
  const { cells, gems, position, collected, startedAt, elapsedSeconds, status, exitLocked } = useSelector((state) => state.mineMaze);
  const [now, setNow] = useState(() => performance.now());

  useEffect(() => {
    if (status !== "playing") return undefined;
    setNow(performance.now());
    const timer = setInterval(() => setNow(performance.now()), 250);
    return () => clearInterval(timer);
  }, [startedAt, status]);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.target.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
      const direction = KEYS[event.key] || KEYS[event.key.toLowerCase()];
      if (direction && status === "playing") {
        event.preventDefault();
        dispatch(move(direction));
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [dispatch, status]);

  return (
    <main className="mine">
      <div className="mine-wrap">
        <header className="mine-top">
          <Link to="/">← All games</Link>
          <button type="button" className="mine-new" onClick={() => dispatch(startMaze())}>
            {status === "ready" ? "Start adventure" : "New maze"}
          </button>
        </header>
        <div className="mine-heading">
          <h1>Gem Mine Maze</h1>
          <p>Collect all {GEM_COUNT} gems, then find the glowing exit!</p>
        </div>

        {status === "ready" ? (
          <section className="mine-intro">
            <div className="mine-intro-art"><Miner /><Gem /><Exit unlocked /></div>
            <h2>Ready to explore?</h2>
            <GameControls>
              <p className="mine-control-keys"><kbd aria-label="left arrow">←</kbd> <kbd aria-label="up arrow">↑</kbd> <kbd aria-label="down arrow">↓</kbd> <kbd aria-label="right arrow">→</kbd></p>
            </GameControls>
            <button type="button" onClick={() => dispatch(startMaze())}>Start adventure</button>
          </section>
        ) : (
          <>
            <div className="mine-stats" aria-label="Maze progress">
              <span>Gems <strong>{collected} / {GEM_COUNT}</strong></span>
              <span>Time <strong>{formatMazeTime(status === "won" ? elapsedSeconds : Math.floor(Math.max(0, now - startedAt) / 1000))}</strong></span>
              <span>Exit <strong>{collected === GEM_COUNT ? "Open!" : "Locked"}</strong></span>
            </div>
            <div className="mine-board" role="img" aria-label={`Mine maze. Miner at column ${position.x + 1}, row ${position.y + 1}. ${collected} of ${GEM_COUNT} gems collected.`}>
              {cells.map((row, y) => row.map((cell, x) => {
                const playerHere = position.x === x && position.y === y;
                const gemHere = gems.some((gem) => gem.x === x && gem.y === y);
                const exitHere = x === EXIT.x && y === EXIT.y;
                return (
                  <div key={`${x}-${y}`} className={`mine-tile ${cell ? "mine-floor" : "mine-wall"}`}>
                    {exitHere && <Exit unlocked={collected === GEM_COUNT} />}
                    {gemHere && <Gem />}
                    {playerHere && <Miner />}
                  </div>
                );
              }))}
            </div>
            <div className="mine-message" aria-live="polite">
              {status === "won" ? `Amazing! You found the exit in ${formatMazeTime(elapsedSeconds)}!` :
                exitLocked ? "The exit is locked. Find all three gems first!" :
                  collected === GEM_COUNT ? "All gems found! Head for the glowing exit." : "Explore the tunnels and find the gems."}
            </div>
            {status === "won" ? (
              <div className="mine-finish"><button type="button" onClick={() => dispatch(startMaze())}>Play a new maze</button></div>
            ) : (
              <div className="mine-controls" aria-label="Move your miner">
                <button type="button" className="mine-up" aria-label="Move up" onClick={() => dispatch(move("up"))}>▲</button>
                <button type="button" className="mine-left" aria-label="Move left" onClick={() => dispatch(move("left"))}>◀</button>
                <button type="button" className="mine-down" aria-label="Move down" onClick={() => dispatch(move("down"))}>▼</button>
                <button type="button" className="mine-right" aria-label="Move right" onClick={() => dispatch(move("right"))}>▶</button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
