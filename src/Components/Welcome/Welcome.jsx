import { useState } from "react";
import Squirrel from "../Squirrel/Squirrel";
import { playSquirrel } from "../../utils/sounds";
import "./Welcome.css";

const SNOWFLAKES = [
  [4, 8, -3], [11, 12, -8], [18, 10, -5], [25, 13, -1],
  [32, 9, -6], [39, 11, -2], [46, 14, -10], [53, 8, -4],
  [60, 12, -9], [67, 10, -1], [74, 13, -7], [81, 9, -3],
  [88, 11, -8], [95, 14, -5],
];

function ChristmasScene() {
  const [surprise, setSurprise] = useState(null);
  const [trails, setTrails] = useState({ left: false, right: false });
  const openPresent = (side) => {
    playSquirrel();
    setSurprise((previous) => ({ side, id: (previous?.id ?? 0) + 1 }));
    setTrails((previous) => ({ ...previous, [side]: true }));
  };
  const handlePresentKey = (event, side) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPresent(side);
    }
  };
  const handlePresentClick = (event, side) => {
    if (event.detail > 0) event.currentTarget.blur();
    openPresent(side);
  };
  return (
    <svg className="welcome-scene" viewBox="0 0 360 310">
      <ellipse cx="180" cy="275" rx="150" ry="19" fill="#e9f4f4" />
      <circle cx="180" cy="140" r="118" fill="#6475a1" opacity=".34" />
      <g className="welcome-sparkle" fill="#ffe5a0">
        <path d="M56 77v18M47 86h18M299 62v18M290 71h18M285 153v12M279 159h12" stroke="#ffe5a0" strokeWidth="4" strokeLinecap="round" />
        <circle cx="72" cy="160" r="4" /><circle cx="269" cy="113" r="4" />
      </g>
      <rect x="162" y="229" width="36" height="37" rx="4" fill="#8d563a" />
      <path d="M180 31 130 111h24l-43 66h27l-44 66h172l-44-66h27l-43-66h24z" fill="#398a6a" stroke="#276c56" strokeWidth="6" strokeLinejoin="round" />
      <path d="M180 55 146 109h20l-32 49h22l-40 65h128l-40-65h22l-32-49h20z" fill="#53a67e" opacity=".65" />
      <path className="welcome-tree-star" d="m180 10 6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z" fill="#ffdb78" stroke="#eaa950" strokeWidth="3" strokeLinejoin="round" />
      <g fill="#ffe5a0">
        <circle cx="162" cy="113" r="6" /><circle cx="199" cy="151" r="6" /><circle cx="145" cy="200" r="6" />
      </g>
      <g fill="#f3a5a2">
        <circle cx="196" cy="105" r="6" /><circle cx="156" cy="160" r="6" /><circle cx="211" cy="208" r="6" />
      </g>
      <g fill="#b9e9e3"><circle cx="181" cy="136" r="5" /><circle cx="180" cy="191" r="5" /></g>
      {["left", "right"].map((side) => trails[side] && (
        <g key={side} className={`welcome-trail welcome-trail-${side}`} aria-hidden="true" pointerEvents="none">
          {Array.from({ length: 7 }, (_, index) => (
            <g key={index} transform={`translate(${side === "left" ? 64 - index * 30 : 286 + index * 30} ${index % 2 ? 286 : 276}) rotate(${index % 2 ? -15 : 15})`}>
              <g className="welcome-footprint" style={{ "--footprint-delay": `${0.98 + index * 0.28}s` }} fill="#f3fbff" stroke="#b8dce6" strokeWidth=".7">
                <ellipse cy="1" rx="4" ry="3" />
                <circle cx="-3" cy="-3.5" r="1.25" /><circle cy="-4.5" r="1.25" /><circle cx="3" cy="-3.5" r="1.25" />
              </g>
            </g>
          ))}
        </g>
      ))}
      {surprise && (
        <g key={surprise.id} transform={`translate(${surprise.side === "left" ? 50 : 238} 216)`} pointerEvents="none">
          <g className={`welcome-squirrel welcome-squirrel-${surprise.side}`} onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) setSurprise(null);
          }}>
            <Squirrel festive width="64" height="76" />
          </g>
        </g>
      )}
      <g className="welcome-gift" role="button" tabIndex="0" aria-label="Open left present"
        onClick={(event) => handlePresentClick(event, "left")} onKeyDown={(event) => handlePresentKey(event, "left")}>
        <rect x="48" y="226" width="70" height="51" rx="5" fill="#ef8e88" />
        <rect x="45" y="220" width="76" height="13" rx="4" fill="#f5aaa0" />
        <path d="M78 220v57" stroke="#ffe2a0" strokeWidth="9" />
        <path d="M82 220c-25-3-24-20-13-19 8 1 11 10 13 19zm0 0c25-3 24-20 13-19-8 1-11 10-13 19z" fill="none" stroke="#ffe2a0" strokeWidth="5" strokeLinejoin="round" />
      </g>
      <g className="welcome-gift welcome-gift-right" role="button" tabIndex="0" aria-label="Open right present"
        onClick={(event) => handlePresentClick(event, "right")} onKeyDown={(event) => handlePresentKey(event, "right")}>
        <rect x="239" y="235" width="63" height="42" rx="5" fill="#78b8b2" />
        <rect x="236" y="229" width="69" height="12" rx="4" fill="#a2d7cf" />
        <path d="M270 229v48" stroke="#fff1d2" strokeWidth="8" />
        <path d="M270 229c-22-3-21-18-11-17 7 1 9 9 11 17zm0 0c22-3 21-18 11-17-7 1-9 9-11 17z" fill="none" stroke="#fff1d2" strokeWidth="5" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export default function Welcome({ onContinue }) {
  return (
    <main className="welcome">
      <div className="welcome-snow" aria-hidden="true">
        {SNOWFLAKES.map(([left, duration, delay]) => (
          <span key={left} style={{ left: `${left}%`, animationDuration: `${duration}s`, animationDelay: `${delay}s` }} />
        ))}
      </div>
      <section className="welcome-card" aria-labelledby="welcome-heading">
        <div className="welcome-copy">
          <p className="welcome-greeting">Merry Christmas!</p>
          <h1 id="welcome-heading">Welcome to the <span>Gamedeck</span></h1>
          <p className="welcome-love">Love from Aunty Jane <span aria-hidden="true">♥</span></p>
          <button type="button" className="welcome-button" onClick={onContinue}>
            Let's play <span aria-hidden="true">→</span>
          </button>
        </div>
        <ChristmasScene />
      </section>
    </main>
  );
}
