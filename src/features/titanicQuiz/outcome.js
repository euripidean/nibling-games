// Which ending animation to play for a finished quiz.
export function outcomeFor(score, total) {
  if (score === total) return "liberty";
  const pct = score / total;
  if (pct < 0.5) return "sink";
  if (pct > 0.7) return "melt";
  return "safe";
}
