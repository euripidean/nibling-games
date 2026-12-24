import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import AllGamesLink from "../AllGamesLink/AllGamesLink";
import GameResult from "../GameResult/GameResult";
import {
  moveDown,
  moveLeft,
  moveRight,
  pause,
  restart,
  resume,
  rotate,
  selectTetris,
  setTheme,
} from "../../features/tetris/tetrisSlice";
import { shapes } from "../../features/tetris/tetrisUtils";
import { THEMES } from "../../features/tetris/themes";
import TitanicScene from "../Titanic/TitanicScene";
import TitanicShip from "../Titanic/TitanicShip";
import "./Tetris.css";

const Square = ({ color }) => <div className={`tt-square tt-color-${color}`} />;

function Board() {
  const { grid, shape, rotation, x, y } = useSelector(selectTetris);
  const block = shapes[shape][rotation];
  return (
    <div className="tt-board">
      {grid.map((rowArray, row) =>
        rowArray.map((cell, col) => {
          const bx = col - x;
          const by = row - y;
          let color = cell;
          if (by >= 0 && by < block.length && bx >= 0 && bx < block[0].length && block[by][bx]) {
            color = shape;
          }
          return <Square key={row * rowArray.length + col} color={color} />;
        })
      )}
    </div>
  );
}

const ICON_PATHS = {
  pause: <path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" stroke="none" />,
  play: <path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none" />,
  restart: (
    <>
      <path d="M20 12a8 8 0 1 1-2.6-5.9" />
      <path d="M20 4v5h-5" />
    </>
  ),
  left: <path d="M15 5l-8 7 8 7z" fill="currentColor" stroke="none" />,
  right: <path d="M9 5l8 7-8 7z" fill="currentColor" stroke="none" />,
  down: <path d="M5 9l7 8 7-8z" fill="currentColor" stroke="none" />,
};

function Icon({ name }) {
  return (
    <svg className="tt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICON_PATHS[name]}
    </svg>
  );
}

function NextBlock() {
  const nextShape = useSelector((s) => s.tetris.nextShape);
  return (
    <div className="tt-next">
      {shapes[nextShape][0].map((row, r) =>
        row.map((cell, c) => <Square key={`${r}${c}`} color={cell ? nextShape : 0} />)
      )}
    </div>
  );
}

export default function Tetris() {
  const dispatch = useDispatch();
  const { isRunning, gameOver, speed, score, theme: themeId } = useSelector(selectTetris);
  const theme = THEMES[themeId];
  const active = isRunning && !gameOver;

  // Game tick
  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(() => dispatch(moveDown()), speed);
    return () => clearInterval(id);
  }, [active, speed, dispatch]);

  // Keyboard controls
  useEffect(() => {
    const onKey = (e) => {
      const actions = {
        ArrowLeft: moveLeft,
        ArrowRight: moveRight,
        ArrowDown: moveDown,
        ArrowUp: rotate,
      };
      if (e.key === " ") {
        if (gameOver || e.target.closest?.("button, a")) return;
        e.preventDefault();
        dispatch(isRunning ? pause() : resume());
      } else if (actions[e.key] && active) {
        e.preventDefault();
        dispatch(actions[e.key]());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, isRunning, gameOver, dispatch]);

  const style = {
    background: theme.background,
    "--tt-text": theme.textColor,
    "--tt-button": theme.buttonColor,
    ...Object.fromEntries(theme.colors.map((c, i) => [`--tt-color-${i}`, c])),
  };

  return (
    <div className={`tt ${theme.className ?? ""}`} style={style}>
      {theme.scene && <TitanicScene sailing={false} />}
      <div className="tt-topbar">
        <AllGamesLink />
        <div className="tt-themes">
          {Object.values(THEMES).map((t) => (
            <button
              key={t.id}
              className={t.id === themeId ? "active" : ""}
              onClick={() => dispatch(setTheme(t.id))}
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>

      <header className="tt-header">
        {theme.header ? (
          <img src={theme.header} alt={theme.title} />
        ) : (
          <>
            {theme.scene && <TitanicShip className="tt-ship" />}
            <h1>{theme.title}</h1>
          </>
        )}
      </header>

      <div className="tt-main">
        <div className="tt-side">
          <p>{theme.nextLabel}</p>
          <NextBlock />
        </div>

        <div className="tt-center">
          <Board />
          {!active && !gameOver && (
            <div className="tt-message">
              <h2>{theme.pausedText}</h2>
            </div>
          )}
        </div>

        <div className="tt-side">
          <p>{theme.scoreLabel}</p>
          <div className="tt-score">{score}</div>
          {!gameOver && (
            <button
              className="tt-round"
              aria-label={isRunning ? "Pause" : "Resume"}
              onClick={() => dispatch(isRunning ? pause() : resume())}
            >
              <Icon name={isRunning ? "pause" : "play"} />
            </button>
          )}
          <button className="tt-round tt-restart" aria-label="Restart" onClick={() => dispatch(restart())}>
            <Icon name="restart" />
          </button>
        </div>
      </div>

      <div className="tt-controls">
        <button disabled={!active} aria-label="Left" onClick={() => dispatch(moveLeft())}><Icon name="left" /></button>
        <button disabled={!active} aria-label="Rotate" onClick={() => dispatch(rotate())}>⟳</button>
        <button disabled={!active} aria-label="Down" onClick={() => dispatch(moveDown())}><Icon name="down" /></button>
        <button disabled={!active} aria-label="Right" onClick={() => dispatch(moveRight())}><Icon name="right" /></button>
      </div>
      <p className="tt-hint">Keyboard: ← → move · ↑ rotate · ↓ drop · space pause</p>

      {theme.mascot && <img className="tt-mascot" src={theme.mascot} alt="" />}
      {gameOver && (
        <GameResult label="Game over">
          <div className="tt-result">
            <h2>{theme.gameOverText}</h2>
            <p>{theme.scoreLabel}: {score}</p>
            <button type="button" onClick={() => dispatch(restart())}>Play again</button>
          </div>
        </GameResult>
      )}
    </div>
  );
}
