export const REEF_MULTIPLIERS = { easy: 1, medium: 2, hard: 3 };

export function reefScore(difficulty, score) {
  if (!Object.hasOwn(REEF_MULTIPLIERS, difficulty)) {
    throw new Error(`Unknown Reef Swim difficulty: ${difficulty}`);
  }
  return score * REEF_MULTIPLIERS[difficulty];
}

export function bestReefScore(records, player) {
  return records.reduce((best, record) => {
    if (record.game !== "reefSwim" || record.player !== player) return best;
    const score = reefScore(record.variant, record.value);
    return best === null ? score : Math.max(best, score);
  }, null);
}
