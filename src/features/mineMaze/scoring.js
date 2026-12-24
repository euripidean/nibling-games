const MULTIPLIERS = { easy: 1, medium: 2, hard: 3 };

export function mazeScore(difficulty, gems, elapsedSeconds) {
  if (!Object.hasOwn(MULTIPLIERS, difficulty)) throw new Error(`Unknown maze difficulty: ${difficulty}`);
  if (!Number.isInteger(gems) || gems < 0 || !Number.isInteger(elapsedSeconds) || elapsedSeconds < 0) {
    throw new Error("Invalid maze result");
  }
  return (gems * 100 + Math.max(0, 60 - elapsedSeconds)) * MULTIPLIERS[difficulty];
}
