import { configureStore } from "@reduxjs/toolkit";
import { renderToStaticMarkup } from "react-dom/server";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import jigsawReducer, { start as startPuzzle } from "../../features/jigsaw/jigsawSlice";
import mazeReducer from "../../features/mineMaze/mineMazeSlice";
import reefReducer, { startState } from "../../features/reefSwim/reefSwimSlice";
import tetrisReducer from "../../features/tetris/tetrisSlice";
import quizReducer from "../../features/titanicQuiz/titanicQuizSlice";
import gardenReducer from "../../features/whackAMole/whackAMoleSlice";
import Jigsaw from "../Jigsaw/Jigsaw";
import MineMaze from "../MineMaze/MineMaze";
import ReefSwim from "../ReefSwim/ReefSwim";
import Tetris from "../Tetris/Tetris";
import TitanicQuiz from "../TitanicQuiz/TitanicQuiz";
import WhackAMole from "../WhackAMole/WhackAMole";

function renderGame(key, reducer, state, component) {
  const store = configureStore({ reducer: { [key]: reducer }, preloadedState: { [key]: state } });
  return renderToStaticMarkup(<Provider store={store}><MemoryRouter>{component}</MemoryRouter></Provider>);
}

describe("game result pop-ups", () => {
  const maze = mazeReducer(undefined, { type: "test" });
  const garden = gardenReducer(undefined, { type: "test" });
  const tetris = tetrisReducer(undefined, { type: "test" });
  const quiz = quizReducer(undefined, { type: "test" });
  const puzzle = jigsawReducer(undefined, startPuzzle({ image: { src: "/test.png", width: 600, height: 400 }, target: 12 }));

  it.each([
    ["maze win", "mineMaze", mazeReducer, { ...maze, status: "won", elapsedSeconds: 10 }, <MineMaze />, "Maze escaped", "Play a new maze", "mine-board"],
    ["maze loss", "mineMaze", mazeReducer, { ...maze, status: "lost", lossReason: "worm" }, <MineMaze />, "Maze ended", "Choose difficulty", "mine-board"],
    ["garden level", "whackAMole", gardenReducer, { ...garden, levelComplete: true, currentLevel: 2 }, <WhackAMole />, "Level complete", "Next Level", "game-grid"],
    ["garden finish", "whackAMole", gardenReducer, { ...garden, gameOver: true, currentLevel: 10 }, <WhackAMole />, "Game complete", "Play Again", "game-grid"],
    ["reef loss", "reefSwim", reefReducer, { ...startState(0, 400, "easy"), status: "over" }, <ReefSwim />, "Swim ended", "Swim again", "rs-stage"],
    ["reef win", "reefSwim", reefReducer, { ...startState(0, 400, "easy"), status: "won", score: 15 }, <ReefSwim />, "Swim complete", "Swim again", "rs-party-art"],
    ["tetris", "tetris", tetrisReducer, { ...tetris, gameOver: true }, <Tetris />, "Game over", "Play again", "tt-board"],
    ["quiz", "titanicQuiz", quizReducer, { ...quiz, finished: true }, <TitanicQuiz />, "Quiz complete", "Play again", "tq-voyage"],
    ["jigsaw", "jigsaw", jigsawReducer, { ...puzzle, phase: "won" }, <Jigsaw />, "Puzzle complete", "New puzzle", "jg-svg"],
  ])("%s keeps its game and controls with a labelled result", (_name, key, reducer, state, component, label, action, board) => {
    const markup = renderGame(key, reducer, state, component);
    expect(markup).toContain(`role="dialog" aria-label="${label}"`);
    expect(markup).toContain(action);
    expect(markup).toContain(board);
    expect(markup.split('role="dialog"')[1]).toContain("← All games");
  });

  it("keeps the normal Tetris pause message without a result pop-up", () => {
    const markup = renderGame("tetris", tetrisReducer, { ...tetris, isRunning: false, gameOver: false }, <Tetris />);
    expect(markup).toContain("tt-message");
    expect(markup).not.toContain('role="dialog"');
  });
});
