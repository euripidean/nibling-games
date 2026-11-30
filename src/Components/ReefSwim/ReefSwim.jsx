import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  CORAL_W,
  FLOOR_Y,
  flap,
  GAP,
  H,
  restart,
  saveBest,
  selectReefSwim,
  SWIMMER_X,
  tick,
  W,
} from "../../features/reefSwim/reefSwimSlice";
import "./ReefSwim.css";

const CORAL_COLOURS = ["#ff6f91", "#ff9671", "#f9c74f", "#c77dff", "#ff5d8f"];

function Coral({ coral }) {
  const colour = CORAL_COLOURS[coral.id % CORAL_COLOURS.length];
  const gapTop = coral.gapY - GAP / 2;
  const gapBottom = coral.gapY + GAP / 2;
  return (
    <g>
      <rect x={coral.x} y={-20} width={CORAL_W} height={gapTop + 20} rx={26} fill={colour} />
      <rect x={coral.x} y={gapBottom} width={CORAL_W} height={FLOOR_Y - gapBottom + 20} rx={26} fill={colour} />
      {/* little polyps on the gap edges */}
      {[0.2, 0.5, 0.8].map((f) => (
        <g key={f} fill="rgba(255,255,255,.45)">
          <circle cx={coral.x + CORAL_W * f} cy={gapTop - 10} r={5} />
          <circle cx={coral.x + CORAL_W * f} cy={gapBottom + 10} r={5} />
        </g>
      ))}
    </g>
  );
}

export default function ReefSwim() {
  const dispatch = useDispatch();
  const { status, y, vy, corals, score, best } = useSelector(selectReefSwim);

  useEffect(() => {
    if (status !== "playing") return undefined;
    const id = setInterval(() => dispatch(tick()), 1000 / 60);
    return () => clearInterval(id);
  }, [status, dispatch]);

  useEffect(() => saveBest(best), [best]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === " " || e.key === "ArrowUp") {
        e.preventDefault();
        dispatch(flap());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dispatch]);

  const tilt = Math.max(-30, Math.min(40, vy * 5));

  return (
    <div className="rs">
      <div className="rs-top">
        <Link to="/">← All games</Link>
        <div>
          Score <strong>{score}</strong> · Best <strong>{best}</strong>
        </div>
      </div>

      <div className="rs-stage">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          onPointerDown={() => dispatch(flap())}
          role="img"
          aria-label="Reef swimming game. Tap to swim up."
        >
          <defs>
            <linearGradient id="rs-water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5ed4ff" />
              <stop offset="1" stopColor="#0b6fa8" />
            </linearGradient>
          </defs>
          <rect width={W} height={H} fill="url(#rs-water)" />
          {[60, 160, 250, 340].map((bx, i) => (
            <circle key={bx} className="rs-bubble" style={{ animationDelay: `${i * 1.3}s` }} cx={bx} cy={H} r={6 + i} />
          ))}
          {corals.map((c) => (
            <Coral key={c.id} coral={c} />
          ))}
          <rect y={FLOOR_Y} width={W} height={H - FLOOR_Y} fill="#f2d49b" />
          <rect y={FLOOR_Y} width={W} height={8} fill="#e0b873" />
          <text
            x={SWIMMER_X}
            y={y}
            fontSize="38"
            textAnchor="middle"
            dominantBaseline="central"
            transform={`rotate(${tilt} ${SWIMMER_X} ${y})`}
          >
            🏊
          </text>
        </svg>

        {status === "ready" && (
          <div className="rs-overlay">
            <h2>Reef Swim</h2>
            <p>Tap, click or press space to swim up. Squeeze through the coral!</p>
          </div>
        )}
        {status === "over" && (
          <div className="rs-overlay">
            <h2>Splash! 🌊</h2>
            <p>You swam past {score} coral{score === 1 ? "" : "s"}.</p>
            <button
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => dispatch(restart())}
            >
              Swim again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
