export function PeterRabbit() {
  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block" }}
    >
      {/* Body */}
      <ellipse cx="32" cy="36" rx="16" ry="18" fill="#8B6F47" />

      {/* Head */}
      <circle cx="32" cy="20" r="12" fill="#A0826D" />

      {/* Ears */}
      <ellipse cx="24" cy="6" rx="4" ry="10" fill="#8B6F47" />
      <ellipse cx="40" cy="6" rx="4" ry="10" fill="#8B6F47" />

      {/* Inner ears */}
      <ellipse cx="24" cy="8" rx="2" ry="6" fill="#D4A574" />
      <ellipse cx="40" cy="8" rx="2" ry="6" fill="#D4A574" />

      {/* Eyes */}
      <circle cx="28" cy="18" r="2" fill="#2C1810" />
      <circle cx="36" cy="18" r="2" fill="#2C1810" />

      {/* Eyes highlight */}
      <circle cx="29" cy="17" r="0.8" fill="#FFFFFF" />
      <circle cx="37" cy="17" r="0.8" fill="#FFFFFF" />

      {/* Nose */}
      <circle cx="32" cy="22" r="1.5" fill="#2C1810" />

      {/* Mouth */}
      <path d="M 32 22 Q 30 24 28 23" fill="none" stroke="#2C1810" strokeWidth="1" />
      <path d="M 32 22 Q 34 24 36 23" fill="none" stroke="#2C1810" strokeWidth="1" />

      {/* White chest/belly */}
      <ellipse cx="32" cy="38" rx="10" ry="12" fill="#D4A574" />

      {/* Front paws */}
      <ellipse cx="26" cy="48" rx="3" ry="6" fill="#8B6F47" />
      <ellipse cx="38" cy="48" rx="3" ry="6" fill="#8B6F47" />

      {/* Tail */}
      <ellipse cx="20" cy="38" rx="5" ry="8" fill="#8B6F47" />
    </svg>
  );
}
