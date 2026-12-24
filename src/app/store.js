import { configureStore } from "@reduxjs/toolkit";
import titanicQuizReducer from "../features/titanicQuiz/titanicQuizSlice";
import tetrisReducer from "../features/tetris/tetrisSlice";
import reefSwimReducer from "../features/reefSwim/reefSwimSlice";
import jigsawReducer from "../features/jigsaw/jigsawSlice";
import whackAMoleReducer from "../features/whackAMole/whackAMoleSlice";
import mineMazeReducer from "../features/mineMaze/mineMazeSlice";

// One slice per game. Add new games' reducers here.
export const store = configureStore({
  reducer: {
    titanicQuiz: titanicQuizReducer,
    tetris: tetrisReducer,
    reefSwim: reefSwimReducer,
    jigsaw: jigsawReducer,
    whackAMole: whackAMoleReducer,
    mineMaze: mineMazeReducer,
  },
});
