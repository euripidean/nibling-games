import { useEffect, useState } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import { exitForSize, formatMazeDuration, formatMazeTime, GEM_COUNT, MAZE_DIFFICULTIES, move, resetMaze, startMaze, tick } from "../../features/mineMaze/mineMazeSlice";
import { mazeScore } from "../../features/mineMaze/scoring";
import { playDoorUnlock, playGem, playWin, playWormCapture, prepareSounds } from "../../utils/sounds";
import GameControls from "../GameControls/GameControls";
import AllGamesLink from "../AllGamesLink/AllGamesLink";
import GameResult from "../GameResult/GameResult";
import "./MineMaze.css";

const KEYS = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right",
};

export function dispatchMazeWithSounds(store, action) {
  const previous = store.getState().mineMaze;
  store.dispatch(action);
  const current = store.getState().mineMaze;
  if (current.collected > previous.collected) {
    playGem();
    if (current.difficulty === "easy" && previous.collected < GEM_COUNT && current.collected === GEM_COUNT) {
      playDoorUnlock();
    }
  }
  if (previous.status === "playing" && current.status === "lost" && current.lossReason === "worm") {
    playWormCapture();
  }
  if (previous.status === "playing" && current.status === "won") playWin();
}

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

function Worm() {
  return (
    <svg viewBox="0 0 32 32" className="mine-icon mine-worm" aria-hidden="true">
      <path d="M5 23 Q2 13 10 13 Q15 13 15 19 Q15 24 20 24 Q26 24 25 15" fill="none" stroke="#e8878c" strokeWidth="7" strokeLinecap="round" />
      <circle cx="25" cy="12" r="6" fill="#e8878c" />
      <circle cx="23" cy="11" r="1" fill="#352a25" />
      <circle cx="27" cy="11" r="1" fill="#352a25" />
    </svg>
  );
}

export default function MineMaze() {
  const dispatch = useDispatch();
  const store = useStore();
  const { cells, gems, position, collected, startedAt, elapsedSeconds, status, exitLocked, difficulty, worms, lossReason } = useSelector((state) => state.mineMaze);
  const [selectedDifficulty, setSelectedDifficulty] = useState("easy");
  const [now, setNow] = useState(() => performance.now());
  const activeDifficulty = status === "ready" ? selectedDifficulty : difficulty;
  const settings = MAZE_DIFFICULTIES[activeDifficulty];
  const exit = exitForSize(cells.length);
  const unlocked = activeDifficulty !== "easy" || collected === GEM_COUNT;
  const elapsed = status === "won" ? elapsedSeconds : Math.floor(Math.max(0, now - startedAt) / 1000);
  const displayTime = settings.seconds === null ? elapsed
    : status === "lost" && lossReason === "time" ? 0 : Math.max(0, settings.seconds - elapsed);
  const start = () => {
    prepareSounds();
    dispatch(startMaze(undefined, activeDifficulty));
  };

  useEffect(() => {
    if (status !== "playing") return undefined;
    setNow(performance.now());
    const timer = setInterval(() => {
      const time = performance.now();
      setNow(time);
      if (difficulty !== "easy") dispatchMazeWithSounds(store, tick(time));
    }, 250);
    return () => clearInterval(timer);
  }, [store, difficulty, startedAt, status]);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.target.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
      const direction = KEYS[event.key] || KEYS[event.key.toLowerCase()];
      if (direction && status === "playing") {
        event.preventDefault();
        dispatchMazeWithSounds(store, move(direction));
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [store, status]);

  return (
    <main className={`mine${status === "ready" ? " mine-ready" : ""}`}>
      <header className="mine-top">
        <AllGamesLink />
        <button type="button" className="mine-new" onClick={start}>
          {status === "ready" ? "Start adventure" : "New maze"}
        </button>
      </header>
      <div className="mine-wrap">
        <div className="mine-heading">
          <h1>Gem Mine Maze</h1>
          <p>{activeDifficulty === "easy" ? `Collect all ${GEM_COUNT} gems, then find the glowing exit!` : "Collect gems and escape before time runs out!"}</p>
        </div>

        {status === "ready" ? (
          <>
            <section className="mine-intro">
              <div className="mine-intro-art"><Miner /><Gem /><Exit unlocked /></div>
              <h2>Ready to explore?</h2>
              <div className="mine-difficulties" role="group" aria-label="Choose difficulty">
                {Object.keys(MAZE_DIFFICULTIES).map((level) => (
                  <button key={level} type="button" aria-pressed={selectedDifficulty === level} onClick={() => setSelectedDifficulty(level)}>
                    {level[0].toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>
              <button type="button" onClick={start}>Start adventure</button>
            </section>
            <GameControls>
              <p className="mine-control-keys"><kbd aria-label="left arrow">←</kbd> <kbd aria-label="up arrow">↑</kbd> <kbd aria-label="down arrow">↓</kbd> <kbd aria-label="right arrow">→</kbd></p>
            </GameControls>
          </>
        ) : (
          <>
            <div className="mine-stats" aria-label="Maze progress">
              <span>Gems <strong>{collected} / {settings.gems}</strong></span>
              <span>Time <strong>{formatMazeTime(displayTime)}</strong></span>
              <span>Exit <strong>{unlocked ? "Open!" : "Locked"}</strong></span>
            </div>
            <div className="mine-board" style={{ "--maze-size": cells.length }} role="img" aria-label={`Mine maze. Miner at column ${position.x + 1}, row ${position.y + 1}. ${collected} of ${settings.gems} gems collected.${worms.length ? ` ${worms.length} worms in the maze.` : ""}`}>
              {cells.map((row, y) => row.map((cell, x) => {
                const playerHere = position.x === x && position.y === y;
                const gemHere = gems.some((gem) => gem.x === x && gem.y === y);
                const exitHere = x === exit.x && y === exit.y;
                const wormHere = worms.some((worm) => worm.x === x && worm.y === y);
                return (
                  <div key={`${x}-${y}`} className={`mine-tile ${cell ? "mine-floor" : "mine-wall"}`}>
                    {exitHere && <Exit unlocked={unlocked} />}
                    {gemHere && <Gem />}
                    {wormHere && <Worm />}
                    {playerHere && <Miner />}
                  </div>
                );
              }))}
            </div>
            {status === "playing" && <div className="mine-message" aria-live="polite">
              {exitLocked ? "The exit is locked. Find all three gems first!" :
                  difficulty !== "easy" ? (difficulty === "hard" ? "Gems disappear. Watch out for worms!" : "Collect gems, then escape!") :
                    collected === GEM_COUNT ? "All gems found! Head for the glowing exit." : "Explore the tunnels and find the gems."}
            </div>}
            {status === "won" || status === "lost" ? (
              <GameResult label={status === "won" ? "Maze escaped" : "Maze ended"}>
                <div className="mine-result">
                  <h2>{status === "won" ? "You escaped!" : "Adventure over"}</h2>
                  <p>{status === "won" ? `You escaped in ${formatMazeDuration(elapsedSeconds)}! ${mazeScore(difficulty, collected, elapsedSeconds)} points!` :
                    lossReason === "worm" ? "A worm caught you! No points this time." : "The mine closed! No points this time."}</p>
                  <div className="mine-finish">
                    <button type="button" onClick={start}>Play a new maze</button>
                    <button type="button" onClick={() => dispatch(resetMaze())}>Choose difficulty</button>
                  </div>
                </div>
              </GameResult>
            ) : (
              <div className="mine-controls" aria-label="Move your miner">
                <button type="button" className="mine-up" aria-label="Move up" onClick={() => dispatchMazeWithSounds(store, move("up"))}>▲</button>
                <button type="button" className="mine-left" aria-label="Move left" onClick={() => dispatchMazeWithSounds(store, move("left"))}>◀</button>
                <button type="button" className="mine-down" aria-label="Move down" onClick={() => dispatchMazeWithSounds(store, move("down"))}>▼</button>
                <button type="button" className="mine-right" aria-label="Move right" onClick={() => dispatchMazeWithSounds(store, move("right"))}>▶</button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
