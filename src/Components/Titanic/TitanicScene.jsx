import TitanicShip from "./TitanicShip";
import "./Titanic.css";

// One long repeating wave, drawn wider than the screen so it can scroll sideways.
const wave = (amp) => {
  let d = "M0 30";
  for (let i = 0; i < 16; i++) d += ` q 50 ${i % 2 ? amp * 2 : -amp * 2} 100 0`;
  return `${d} V80 H0 Z`;
};
const STARS = Array.from({ length: 40 }, (_, i) => ({
  left: (i * 53) % 100,
  top: (i * 37) % 55,
  size: 1 + (i % 3),
  delay: (i % 7) * 0.5,
}));

// Night-sky backdrop with a moon, an iceberg and rolling waves. Purely decorative.
export default function TitanicScene({ sailing = true }) {
  return (
    <div className="tscene" aria-hidden="true">
      {STARS.map((s, i) => (
        <span
          key={i}
          className="tscene-star"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
        />
      ))}
      <div className="tscene-moon" />
      <svg className="tscene-iceberg" viewBox="0 0 160 110">
        <path d="M0 110 L22 62 L40 70 L64 18 L84 48 L100 36 L132 82 L160 110 Z" fill="#dff4ff" />
        <path d="M64 18 L84 48 L74 70 L52 60 Z" fill="#fff" opacity=".8" />
        <path d="M0 110 L22 62 L40 70 L30 110 Z" fill="#b8dcf0" />
      </svg>
      {sailing && <TitanicShip className="tscene-ship" />}
      <svg className="tscene-wave tscene-wave-back" viewBox="0 0 1600 80" preserveAspectRatio="none">
        <path d={wave(7)} fill="#12507a" opacity=".85" />
      </svg>
      <svg className="tscene-wave tscene-wave-front" viewBox="0 0 1600 80" preserveAspectRatio="none">
        <path d={wave(9)} fill="#0b3558" opacity=".9" />
      </svg>
    </div>
  );
}
