export default function Squirrel({ festive = false, ...props }) {
  return (
    <svg viewBox={festive ? "0 -12 64 76" : "0 0 64 64"} aria-hidden="true" {...props}>
      <path d="M37 51 Q58 58 57 37 Q56 22 46 21 Q53 31 45 37Z" fill="#cf7f42" stroke="#8e512c" strokeWidth="2.5" />
      {festive && <g className="welcome-squirrel-feet" fill="#8e512c"><ellipse cx="22" cy="57" rx="5" ry="2.5" /><ellipse cx="38" cy="57" rx="5" ry="2.5" /></g>}
      <ellipse cx="30" cy="43" rx="14" ry="15" fill="#c98149" />
      <path d="M19 19 L19 8 L27 14 M34 14 L42 8 L42 20" fill="#c98149" stroke="#8e512c" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="30" cy="24" r="13" fill="#d7955b" stroke="#8e512c" strokeWidth="2" />
      <ellipse cx="30" cy="45" rx="7" ry="10" fill="#f3d4a9" />
      <circle cx="25" cy="23" r="2" fill="#49352c" /><circle cx="35" cy="23" r="2" fill="#49352c" />
      <ellipse cx="30" cy="29" rx="3" ry="2" fill="#784c40" />
      {festive && (
        <g>
          <path d="M17 15 Q20 -5 33 -8 Q40 -9 45 2 Q38 0 37 15Z" fill="#d94445" stroke="#a42f39" strokeWidth="2" strokeLinejoin="round" />
          <path d="M17 15 Q28 11 39 15" fill="none" stroke="#fff9ee" strokeWidth="6" strokeLinecap="round" />
          <circle cx="45" cy="2" r="4" fill="#fff9ee" />
        </g>
      )}
    </svg>
  );
}
