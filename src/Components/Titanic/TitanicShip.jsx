const FUNNEL_X = [96, 132, 168, 204];

// Side view of the ship, drawn in a 300 x 100 box. Used as a header, a mascot
// and the quiz progress marker.
export default function TitanicShip({ className = "", smoke = true, style }) {
  return (
    <svg className={`ts ${className}`} style={style} viewBox="0 0 300 100" role="img" aria-label="The Titanic">
      {smoke &&
        FUNNEL_X.slice(0, 3).map((x, i) => (
          <g key={x} className="ts-smoke" style={{ animationDelay: `${i * 0.9}s` }}>
            <circle cx={x + 8} cy="12" r="5" fill="#d9dde3" opacity=".8" />
            <circle cx={x + 16} cy="7" r="7" fill="#d9dde3" opacity=".6" />
          </g>
        ))}
      {/* masts */}
      <rect x="40" y="26" width="3" height="40" fill="#5b4636" />
      <rect x="252" y="32" width="3" height="34" fill="#5b4636" />
      {/* superstructure */}
      <rect x="62" y="52" width="170" height="14" fill="#f4efe1" />
      <rect x="82" y="44" width="130" height="10" fill="#efe7d2" />
      {/* funnels */}
      {FUNNEL_X.map((x) => (
        <g key={x}>
          <rect x={x} y="22" width="16" height="32" fill="#e0a43a" />
          <rect x={x} y="22" width="16" height="7" fill="#1b1b1b" />
        </g>
      ))}
      {/* windows */}
      {Array.from({ length: 24 }, (_, i) => (
        <rect key={i} x={68 + i * 6.7} y="56" width="3" height="3" fill="#7a5c2e" />
      ))}
      {/* hull */}
      <path d="M14 66 H282 L268 90 H34 Z" fill="#1b1b1b" />
      <path d="M17 70 H279 L276 74 H20 Z" fill="#f4efe1" />
      <path d="M30 84 H270 L268 90 H34 Z" fill="#b22b2b" />
      {Array.from({ length: 30 }, (_, i) => (
        <circle key={i} cx={30 + i * 8} cy="79" r="1.6" fill="#f2d98c" />
      ))}
    </svg>
  );
}
