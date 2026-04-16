import { Middleware } from "@reduxjs/toolkit";

import { RootState } from "..";

import { saveTracksToStorage } from "@/utils/storage";

// Actions that should trigger persistence
const PERSISTENCE_ACTIONS = [
  "editing/setTracks",
  "editing/addTextItem",
  "editing/deleteItem",
  "editing/deleteSelectedItem",
  "editing/splitItem",
  "editing/setCompositionDuration",
] as const;

export const persistenceMiddleware = ((store) =>
  (next) =>
  (action: { type: string }) => {
    const result = next(action);
    const state = store.getState() as RootState;
    const currentProject = state.project.currentProject;

    if (PERSISTENCE_ACTIONS.some((actionType) => action.type === actionType)) {
      const state = store.getState();

      saveTracksToStorage(currentProject?.id, state.editing.tracks, {
        compositionDurationInFrames: state.editing.compositionDurationInFrames,
        canvasProperties: state.editing.canvasProperties,
      });
    }

    return result;
  }) as Middleware;
