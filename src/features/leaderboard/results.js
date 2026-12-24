export function scoreEvent(game, previous, current) {
  if (game === "tetris" && !previous.gameOver && current.gameOver) {
    return { game, variant: "standard", value: current.score };
  }
  if (game === "titanicQuiz" && !previous.finished && current.finished) {
    return { game, variant: "standard", value: current.score };
  }
  if (game === "reefSwim" && previous.status !== "over" && previous.status !== "won" &&
    (current.status === "over" || current.status === "won")) {
    return { game, variant: current.difficulty, value: current.score };
  }
  if (game === "whackAMole" && previous.isPlaying && (current.levelComplete || current.gameOver)) {
    return { game, variant: current.difficulty ?? "standard", value: current.score };
  }
  if (game === "mineMaze" && previous.status !== "won" && current.status === "won") {
    return current.difficulty && current.difficulty !== "easy"
      ? { game, variant: current.difficulty, value: current.collected }
      : { game, variant: "time", value: current.elapsedSeconds };
  }
  return null;
}

export function isBetter(game, value, previous, variant) {
  const lowerIsBetter = game === "jigsaw" ||
    (game === "mineMaze" && (variant === undefined || variant === "time" || variant === "standard"));
  return previous === undefined || (lowerIsBetter ? value < previous : value > previous);
}
