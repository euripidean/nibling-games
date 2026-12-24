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
    return { game, variant: "standard", value: current.score };
  }
  if (game === "mineMaze" && previous.status !== "won" && current.status === "won") {
    return { game, variant: "time", value: current.elapsedSeconds };
  }
  return null;
}

export function isBetter(game, value, previous) {
  return previous === undefined || (game === "jigsaw" || game === "mineMaze" ? value < previous : value > previous);
}
