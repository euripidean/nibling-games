export function scoreEvent(game, previous, current) {
  if (game === "tetris" && !previous.gameOver && current.gameOver) {
    return { game, variant: "standard", value: current.score };
  }
  if (game === "titanicQuiz" && !previous.finished && current.finished) {
    return { game, variant: "standard", value: current.score };
  }
  if (game === "reefSwim" && previous.status !== "over" && current.status === "over") {
    return { game, variant: current.difficulty, value: current.score };
  }
  if (game === "jigsaw" && previous.phase !== "won" && current.phase === "won" && current.mode === "timed") {
    return { game, variant: String(current.pieces.length), value: current.elapsed };
  }
  if (game === "whackAMole" && previous.isPlaying && (current.levelComplete || current.gameOver)) {
    return { game, variant: "standard", value: current.score };
  }
  if (game === "mineMaze" && previous.status !== "won" && current.status === "won") {
    return { game, variant: "standard", value: current.steps };
  }
  return null;
}

export function isBetter(game, value, previous) {
  return previous === undefined || (game === "jigsaw" || game === "mineMaze" ? value < previous : value > previous);
}
