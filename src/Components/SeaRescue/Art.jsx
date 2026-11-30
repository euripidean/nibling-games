// Original hand-drawn SVG art for Sea Rescue. Each creature is drawn in a
// 200 x 140 box, facing right, centred on (100, 70).
const EYE = (cx, cy, r = 7) => (
  <>
    <circle cx={cx} cy={cy} r={r} fill="#fff" />
    <circle cx={cx + r * 0.2} cy={cy} r={r * 0.5} fill="#1d2b3a" />
    <circle cx={cx + r * 0.4} cy={cy - r * 0.25} r={r * 0.2} fill="#fff" />
  </>
);

export function Turtle() {
  return (
    <g>
      <ellipse cx="62" cy="108" rx="16" ry="9" fill="#7bc96f" />
      <ellipse cx="128" cy="108" rx="16" ry="9" fill="#7bc96f" />
      <path d="M26 74 L8 80 L26 84 Z" fill="#7bc96f" />
      <ellipse cx="160" cy="72" rx="26" ry="22" fill="#8fd67f" />
      {EYE(168, 64)}
      <path d="M160 80 Q170 88 180 80" stroke="#2f6b3a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="150" cy="78" r="5" fill="#ffb3b3" opacity=".7" />
      <ellipse cx="85" cy="72" rx="62" ry="46" fill="#3f9e5a" />
      <path d="M85 30 Q60 46 60 72 Q60 98 85 114 Q110 98 110 72 Q110 46 85 30 Z" fill="#58b872" opacity=".7" />
      <path d="M30 72 H140 M50 46 L110 100 M50 98 L110 44" stroke="#2f7d46" strokeWidth="3" opacity=".6" />
      <ellipse cx="90" cy="38" rx="20" ry="9" fill="#7bc96f" transform="rotate(-20 90 38)" />
    </g>
  );
}

export function Clownfish() {
  return (
    <g>
      <path d="M20 70 L-4 44 Q6 70 -4 96 Z" fill="#ff8a2a" transform="translate(16 0)" />
      <path d="M70 30 Q100 6 130 32 Z" fill="#ff8a2a" />
      <ellipse cx="100" cy="72" rx="72" ry="42" fill="#ff8a2a" />
      <path d="M76 32 Q64 72 76 112 Q92 112 92 108 Q80 72 92 36 Z" fill="#fff" />
      <path d="M126 36 Q118 72 126 108 Q142 106 144 100 Q134 72 144 42 Z" fill="#fff" />
      <path d="M76 32 Q64 72 76 112" stroke="#222" strokeWidth="3" fill="none" />
      <path d="M126 36 Q118 72 126 108" stroke="#222" strokeWidth="3" fill="none" />
      <ellipse cx="108" cy="104" rx="18" ry="9" fill="#ff7a14" transform="rotate(15 108 104)" />
      {EYE(152, 62, 9)}
      <path d="M156 86 Q166 92 172 84" stroke="#a23b00" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
}

export function Crab() {
  return (
    <g>
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(100 0) scale(${d} 1) translate(-100 0)`}>
          <path d="M120 92 L158 116 M118 100 L150 128 M112 106 L138 134" stroke="#d6453d" strokeWidth="7" strokeLinecap="round" />
          <path d="M126 70 Q150 50 160 28" stroke="#d6453d" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M160 30 Q138 8 156 -2 Q162 12 176 16 Q186 28 160 30 Z" fill="#e5584f" transform="translate(-4 14)" />
          <line x1="112" y1="52" x2="118" y2="34" stroke="#d6453d" strokeWidth="5" strokeLinecap="round" />
          <g transform="translate(118 30)">{EYE(0, 0, 9)}</g>
        </g>
      ))}
      <ellipse cx="100" cy="82" rx="46" ry="34" fill="#e5584f" />
      <path d="M82 92 Q100 108 118 92" stroke="#7a1d18" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="76" cy="90" r="6" fill="#ffb3b3" opacity=".7" />
      <circle cx="124" cy="90" r="6" fill="#ffb3b3" opacity=".7" />
    </g>
  );
}

export function BabyFish() {
  return (
    <g>
      <path d="M52 70 L22 40 Q36 70 22 100 Z" fill="#35c4c9" />
      <ellipse cx="102" cy="70" rx="56" ry="38" fill="#4fd9dd" />
      <ellipse cx="108" cy="88" rx="34" ry="16" fill="#b6f3f5" />
      <path d="M88 34 Q104 14 124 34 Z" fill="#35c4c9" />
      {EYE(128, 60, 11)}
      <path d="M134 84 Q144 92 152 82" stroke="#1b7f84" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="110" cy="74" r="5" fill="#ffb3b3" opacity=".7" />
    </g>
  );
}

export function Whale() {
  return (
    <g>
      <path d="M100 14 Q96 -6 84 -4 M100 14 Q104 -6 116 -4" stroke="#a8e6ff" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M20 84 Q-6 56 8 40 Q22 56 38 64 Z" fill="#4a8ee0" />
      <path d="M26 74 Q-2 96 8 118 Q26 106 44 92 Z" fill="#4a8ee0" />
      <path d="M16 90 Q10 40 70 26 Q150 14 184 68 Q190 100 150 112 Q70 130 16 90 Z" fill="#5aa0f0" />
      <path d="M56 100 Q110 126 172 96 Q170 112 120 118 Q80 120 56 100 Z" fill="#d7ecff" />
      <path d="M90 100 Q104 76 124 104 Z" fill="#4a8ee0" />
      {EYE(148, 68, 9)}
      <path d="M142 88 Q156 100 172 88" stroke="#1d4f95" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="136" cy="82" r="6" fill="#ffb3b3" opacity=".7" />
    </g>
  );
}

export const CREATURES = {
  turtle: Turtle,
  clownfish: Clownfish,
  crab: Crab,
  fish: BabyFish,
  whale: Whale,
};

// A friendly little rescue submarine. Original design, facing right.
export function Submarine({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 200 110" aria-hidden="true">
      <rect x="92" y="4" width="8" height="24" rx="4" fill="#d99a00" />
      <rect x="92" y="4" width="26" height="7" rx="3.5" fill="#d99a00" />
      <ellipse cx="100" cy="64" rx="84" ry="42" fill="#ffc933" />
      <ellipse cx="100" cy="84" rx="70" ry="20" fill="#f5b400" opacity=".6" />
      <path d="M16 64 L-2 44 L-2 84 Z" fill="#e5a700" />
      <g className="sub-prop">
        <ellipse cx="6" cy="64" rx="5" ry="18" fill="#d99a00" />
      </g>
      <circle cx="120" cy="60" r="22" fill="#9bdcff" stroke="#d99a00" strokeWidth="6" />
      <circle cx="112" cy="52" r="6" fill="#fff" opacity=".7" />
      <circle cx="64" cy="64" r="11" fill="#9bdcff" stroke="#d99a00" strokeWidth="5" />
      <path d="M166 76 Q176 82 184 74" stroke="#a36a00" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// ---- Tool icons (64 x 64) ----
const STROKE = { fill: "none", stroke: "#2b2b2b", strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round" };

export const TOOL_ICONS = {
  scissors: (
    <>
      <circle cx="18" cy="48" r="9" {...STROKE} fill="#ff7b7b" />
      <circle cx="46" cy="48" r="9" {...STROKE} fill="#ff7b7b" />
      <path d="M24 41 L50 8 M40 41 L14 8" {...STROKE} />
    </>
  ),
  torch: (
    <>
      <path d="M22 4 H42 L48 22 H16 Z" {...STROKE} fill="#ffe27a" />
      <rect x="22" y="22" width="20" height="36" rx="6" {...STROKE} fill="#6c5ce7" />
      <path d="M6 14 L14 18 M58 14 L50 18 M32 0 V-4" {...STROKE} stroke="#f5b400" />
    </>
  ),
  crane: (
    <>
      <path d="M12 56 H52 M32 56 V28 L12 12 H40" {...STROKE} />
      <path d="M40 12 V34" {...STROKE} />
      <path d="M32 40 Q40 52 48 40" {...STROKE} fill="#ffb347" />
    </>
  ),
  bubbles: (
    <>
      <circle cx="22" cy="44" r="14" {...STROKE} fill="#bfeaff" />
      <circle cx="46" cy="22" r="9" {...STROKE} fill="#bfeaff" />
      <circle cx="18" cy="14" r="5" {...STROKE} fill="#bfeaff" />
    </>
  ),
  food: (
    <>
      <path d="M8 34 Q30 6 54 34 Q30 62 8 34 Z" {...STROKE} fill="#ff9b4a" />
      <path d="M54 34 L62 22 V46 Z" {...STROKE} fill="#ff9b4a" />
      <circle cx="22" cy="30" r="3" fill="#2b2b2b" />
    </>
  ),
};
