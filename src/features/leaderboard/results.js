import { mazeScore } from "../mineMaze/scoring";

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
    return { game, variant: `carrots-${current.difficulty ?? "easy"}`, value: current.score };
  }
  if (game === "mineMaze" && previous.status !== "won" && current.status === "won") {
    return { game, variant: "points", value: mazeScore(current.difficulty, current.collected, current.elapsedSeconds) };
  }
  return null;
}

export function isBetter(game, value, previous, variant) {
  const lowerIsBetter = game === "jigsaw" ||
    (game === "mineMaze" && (variant === undefined || variant === "time" || variant === "standard"));
  return previous === undefined || (lowerIsBetter ? value < previous : value > previous);
}
