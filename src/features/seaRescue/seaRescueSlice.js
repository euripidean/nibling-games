import { createSlice } from "@reduxjs/toolkit";
import { MISSIONS } from "./missions";

const SAVE_KEY = "nibling-sea-rescue-collection";

const loadCollection = () => {
  try {
    const saved = JSON.parse(globalThis.localStorage?.getItem(SAVE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((id) => MISSIONS.some((m) => m.id === id)) : [];
  } catch {
    return [];
  }
};
export const saveCollection = (collection) => {
  try {
    globalThis.localStorage?.setItem(SAVE_KEY, JSON.stringify(collection));
  } catch {
    // Saving the collection is optional.
  }
};

export const startState = (collection = []) => ({
  phase: "title", // "title" | "mission" | "rescued" | "finished" | "collection"
  index: 0,
  wrongTool: null, // the last tool tried that didn't help
  wrongCount: 0, // bumps each time, so the screen can react to repeat taps
  collection, // creature ids rescued on this device, across all plays
});

const seaRescueSlice = createSlice({
  name: "seaRescue",
  initialState: startState(loadCollection()),
  reducers: {
    begin: (state) => ({ ...startState(state.collection), phase: "mission" }),
    chooseTool: (state, action) => {
      if (state.phase !== "mission") return;
      const mission = MISSIONS[state.index];
      if (action.payload === mission.tool) {
        state.phase = "rescued";
        state.wrongTool = null;
        if (!state.collection.includes(mission.id)) state.collection.push(mission.id);
      } else {
        state.wrongTool = action.payload;
        state.wrongCount += 1;
      }
    },
    next: (state) => {
      if (state.phase !== "rescued") return;
      if (state.index + 1 >= MISSIONS.length) {
        state.phase = "finished";
      } else {
        state.index += 1;
        state.phase = "mission";
        state.wrongTool = null;
      }
    },
    showCollection: (state) => {
      state.phase = "collection";
    },
    backToTitle: (state) => {
      state.phase = "title";
    },
  },
});

export const { begin, chooseTool, next, showCollection, backToTitle } = seaRescueSlice.actions;
export const selectSeaRescue = (state) => state.seaRescue;
export default seaRescueSlice.reducer;
