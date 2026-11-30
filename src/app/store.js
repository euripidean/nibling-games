import { configureStore } from "@reduxjs/toolkit";
import codenamesReducer from "../features/codenames/codenamesSlice";
import titanicQuizReducer from "../features/titanicQuiz/titanicQuizSlice";
import tetrisReducer from "../features/tetris/tetrisSlice";
import reefSwimReducer from "../features/reefSwim/reefSwimSlice";
import jigsawReducer from "../features/jigsaw/jigsawSlice";
import seaRescueReducer from "../features/seaRescue/seaRescueSlice";

// One slice per game. Add new games' reducers here.
export const store = configureStore({
  reducer: {
    codenames: codenamesReducer,
    titanicQuiz: titanicQuizReducer,
    tetris: tetrisReducer,
    reefSwim: reefSwimReducer,
    jigsaw: jigsawReducer,
    seaRescue: seaRescueReducer,
  },
});
