import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  startGame,
  hitMole,
  nextLevel,
  resetGame,
  HITS_PER_LEVEL,
  PETER_DIFFICULTIES,
  visibilityForLevel,
} from "../../features/whackAMole/whackAMoleSlice";
import { PeterRabbit } from "./PeterRabbit";
import GameControls from "../GameControls/GameControls";
import "./WhackAMole.css";

const GRID_SIZE = 9;
const FIRST_APPEARANCE_DELAY = 500;
const BETWEEN_APPEARANCES = 600;

function Garden() {
  return (
    <svg className="whack-scenery" viewBox="0 0 600 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="garden-sky" x2="0" y2="1">
          <stop stopColor="#80d5f3" />
          <stop offset="1" stopColor="#d8f6f7" />
        </linearGradient>
        <linearGradient id="garden-grass" x2="0" y2="1">
          <stop stopColor="#91d76a" />
          <stop offset="1" stopColor="#55ae58" />
        </linearGradient>
        <pattern id="garden-blades" width="70" height="66" patternUnits="userSpaceOnUse">
          <path d="M12 52 q-3 -10 -7 -12 M12 52 q1 -12 7 -16 M12 52 v-9 M50 24 q-3 -9 -7 -10 M50 24 q3 -10 8 -12" fill="none" stroke="#3e9b4e" strokeWidth="2.5" strokeLinecap="round" opacity=".45" />
        </pattern>
      </defs>
      <rect width="600" height="700" fill="url(#garden-sky)" />
      <circle cx="530" cy="65" r="32" fill="#ffe38b" />
      <g fill="#fff" opacity=".9">
        <path d="M45 95 q-4 -21 19 -22 q9 -23 30 -9 q20 -8 29 11 q18 0 19 20z" />
        <path d="M340 72 q0 -15 16 -17 q7 -19 25 -9 q17 -6 22 10 q16 1 16 16z" />
      </g>
      <path d="M0 228 Q110 142 225 214 Q350 140 470 211 Q545 168 600 208 V700 H0Z" fill="#80c77b" />
      <g fill="#c6935f" stroke="#a36d42" strokeWidth="3">
        <path d="M0 218 H600 V231 H0z M0 261 H600 V274 H0z" />
        {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${i * 50 - 5} 195 l15 -13 l15 13 v91 h-30z`} />)}
      </g>
      <path d="M0 282 Q90 250 190 278 Q300 242 410 276 Q520 242 600 276 V700 H0Z" fill="url(#garden-grass)" />
      <rect y="280" width="600" height="420" fill="url(#garden-blades)" />
      <g fill="#348b48">
        <path d="M0 285 q-5 -44 30 -43 q10 -36 38 -19 q29 -19 42 13 q31 -7 33 49z" />
        <path d="M458 285 q0 -36 30 -43 q11 -32 36 -20 q30 -18 44 14 q32 -6 32 49z" />
      </g>
      {[35, 83, 480, 545, 570].map((x, i) => (
        <g key={x} transform={`translate(${x} ${260 + (i % 2) * 16})`}>
          <path d="M0 28 v-22" stroke="#277a3d" strokeWidth="3" />
          <g fill={i % 2 ? "#ffd667" : "#ffabc1"}>
            <circle cy="-5" r="6" /><circle cy="5" r="6" /><circle cx="-5" r="6" /><circle cx="5" r="6" />
          </g>
          <circle r="3" fill="#fff2a1" />
        </g>
      ))}
    </svg>
  );
}

function DirtPatch() {
  return (
    <svg className="whack-dirt" viewBox="0 0 120 100" aria-hidden="true">
      <path d="M8 62 Q0 54 12 45 Q8 32 25 30 Q28 15 43 23 Q54 12 65 21 Q81 12 91 26 Q106 25 108 39 Q120 47 111 57 Q116 69 102 73 Q94 85 81 80 Q68 90 55 82 Q41 91 29 80 Q13 82 8 70Z" fill="#9b5b32" stroke="#754020" strokeWidth="4" strokeLinejoin="round" />
      <path d="M14 58 Q20 38 38 36 Q49 23 62 32 Q80 22 91 38 Q108 38 108 59 Q99 70 84 68 Q71 78 57 70 Q42 78 31 69 Q20 72 14 64Z" fill="#bb7741" />
      <ellipse cx="60" cy="56" rx="37" ry="17" fill="#704020" />
      <path d="M27 58 Q35 47 45 47 M67 42 Q80 40 91 50" fill="none" stroke="#d99a5c" strokeWidth="4" strokeLinecap="round" />
      <g fill="#e1a66b"><ellipse cx="24" cy="66" rx="4" ry="2" /><ellipse cx="92" cy="68" rx="5" ry="2.5" /><ellipse cx="55" cy="30" rx="3" ry="2" /></g>
    </svg>
  );
}

function Carrot() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 23 Q19 21 18 7 Q28 8 32 19 Q33 7 42 3 Q46 14 36 23 Q46 12 53 15 Q50 25 36 27Z" fill="#63b34b" stroke="#35823b" strokeWidth="2" strokeLinejoin="round" />
      <path d="M18 25 Q32 19 46 25 Q47 39 34 58 Q32 61 30 58 Q17 39 18 25Z" fill="#f6973f" stroke="#bf5b25" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M21 32 l8 2 M37 38 l6 -2 M25 43 l6 2" fill="none" stroke="#d46e2d" strokeWidth="2" strokeLinecap="round" />
      <path d="M23 27 Q20 31 23 37" fill="none" stroke="#ffd28a" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export default function WhackAMole() {
  const dispatch = useDispatch();
  const {
    currentLevel,
    score,
    hitsThisLevel,
    isPlaying,
    gameOver,
    levelComplete,
    difficulty,
  } = useSelector((state) => state.whackAMole);

  const [selectedDifficulty, setSelectedDifficulty] = useState(difficulty);
  const [target, setTarget] = useState(null);
  const [carrotReminder, setCarrotReminder] = useState(false);
  const scheduleNextMole = useRef(null);

  useEffect(() => {
    if (!carrotReminder) return;
    const timeout = setTimeout(() => setCarrotReminder(false), 2500);
    return () => clearTimeout(timeout);
  }, [carrotReminder]);

  useEffect(() => {
    if (!isPlaying) return;

    let timeout;
    const scheduleNext = () => {
      clearTimeout(timeout);
      timeout = setTimeout(spawnMole, BETWEEN_APPEARANCES);
    };
    const spawnMole = () => {
      setTarget({
        position: Math.floor(Math.random() * GRID_SIZE),
        kind: Math.random() < PETER_DIFFICULTIES[difficulty].carrotChance ? "carrot" : "rabbit",
      });
      timeout = setTimeout(() => {
        setTarget(null);
        scheduleNext();
      }, visibilityForLevel(difficulty, currentLevel));
    };
    scheduleNextMole.current = scheduleNext;
    timeout = setTimeout(spawnMole, FIRST_APPEARANCE_DELAY);
    return () => {
      clearTimeout(timeout);
      scheduleNextMole.current = null;
      setTarget(null);
    };
  }, [isPlaying, currentLevel, difficulty]);

  const handleGameStart = () => {
    setCarrotReminder(false);
    dispatch(resetGame());
    dispatch(startGame(selectedDifficulty));
  };

  const handleTargetHit = () => {
    setTarget(null);
    if (target.kind === "rabbit") {
      setCarrotReminder(false);
      dispatch(hitMole());
    } else {
      setCarrotReminder(true);
    }
    scheduleNextMole.current?.();
  };

  const handleNextLevel = () => {
    dispatch(nextLevel());
  };

  const handlePlayAgain = () => {
    setCarrotReminder(false);
    dispatch(resetGame());
    dispatch(startGame(difficulty));
  };

  if (gameOver) {
    return (
      <div className="whack-game">
        <Garden />
        <div className="game-over-screen">
          <h2>Game Complete!</h2>
          <p className="final-score">Final Score: {score}</p>
          <p className="level-reached">You reached Level {currentLevel}!</p>
          <button className="btn btn-primary" onClick={handlePlayAgain}>
            Play Again
          </button>
          <button className="btn btn-primary" onClick={() => dispatch(resetGame())}>
            Choose difficulty
          </button>
        </div>
      </div>
    );
  }

  if (levelComplete) {
    return (
      <div className="whack-game">
        <Garden />
        <div className="level-complete-screen">
          <h2>Level {currentLevel - 1} Complete!</h2>
          <p>Score: {score}</p>
          <p>Ready for Level {currentLevel}? Peter's getting faster!</p>
          <button className="btn btn-primary" onClick={handleNextLevel}>
            Next Level
          </button>
        </div>
      </div>
    );
  }

  if (!isPlaying && currentLevel === 1) {
    return (
      <div className="whack-game whack-ready">
        <Garden />
        <div className="start-screen">
          <h1>Catch Peter in the Garden!</h1>
          <p className="subtitle">Peter Rabbit is hiding in Mr. McGregor's garden!</p>
          <div className="whack-difficulties" role="group" aria-label="Choose difficulty">
            {Object.keys(PETER_DIFFICULTIES).map((level) => (
              <button key={level} type="button" className="btn" aria-pressed={selectedDifficulty === level} onClick={() => setSelectedDifficulty(level)}>
                {level[0].toUpperCase() + level.slice(1)}
              </button>
            ))}
          </div>
          <button className="btn btn-primary btn-large" onClick={handleGameStart}>
            Start Game
          </button>
        </div>
        <GameControls><p>Tap Peter, not the carrots!</p></GameControls>
      </div>
    );
  }

  return (
    <div className="whack-game">
      <Garden />
      <Link className="whack-home" to="/">← All games</Link>
      <div className="game-header">
        <div className="level-info">
          <h2>Level {currentLevel}</h2>
          <span className="level-progress">{currentLevel}/10</span>
        </div>
        <div className="score-info">
          <p className="score">Score: {score}</p>
          <p>Catches: {hitsThisLevel}/{HITS_PER_LEVEL}</p>
        </div>
      </div>

      <div className="game-grid">
        {Array.from({ length: GRID_SIZE }).map((_, index) => (
          <div key={index} className="grid-hole">
            <DirtPatch />
            {target?.position === index && (
                <button
                  className="mole"
                  aria-label={target.kind === "rabbit" ? "Catch Peter" : "Carrot"}
                  onClick={handleTargetHit}
                >
                  {target.kind === "rabbit" ? <PeterRabbit /> : <Carrot />}
                </button>
              )}
          </div>
        ))}
      </div>

      <div className="game-info" role="status">
        <p>{carrotReminder ? "Oops! Leave the carrots for Peter." : "Catch Peter, but leave the carrots!"}</p>
      </div>
    </div>
  );
}

