export function SpadeIcon() {
  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 48 48"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block" }}
    >
      {/* Handle */}
      <rect x="20" y="12" width="8" height="30" fill="#8B4513" rx="4" />

      {/* Spade blade - main part */}
      <path
        d="M 14 14 Q 14 8 24 8 Q 34 8 34 14 L 32 22 Q 32 18 24 18 Q 16 18 16 22 Z"
        fill="#2C3E50"
      />

      {/* Blade highlight */}
      <path
        d="M 18 14 Q 18 10 24 10 Q 29 10 29 14"
        fill="none"
        stroke="#34495E"
        strokeWidth="1.5"
        opacity="0.7"
      />

      {/* Spade outline for definition */}
      <path
        d="M 14 14 Q 14 8 24 8 Q 34 8 34 14 L 32 22 Q 32 18 24 18 Q 16 18 16 22 Z"
        fill="none"
        stroke="#1a252f"
        strokeWidth="1"
      />
    </svg>
  );
}
