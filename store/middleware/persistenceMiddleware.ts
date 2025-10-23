import { Middleware } from "@reduxjs/toolkit";

import { RootState } from "..";

import { saveVideoProject } from "@/utils/videoProjectStorage";

// Actions that should trigger persistence
const PERSISTENCE_ACTIONS = [
  "editing/setTracks",
  "editing/addTextItem",
  "editing/deleteItem",
  "editing/deleteSelectedItem",
  "editing/splitItem",
  "editing/setCompositionDuration",
  "media/addUploadedMedia",
  "media/removeUploadedMedia",
] as const;

export const persistenceMiddleware = ((store) =>
  (next) =>
  (action: { type: string }) => {
    const result = next(action);

    // Also persist when video project actions occur
    const shouldPersist =
      PERSISTENCE_ACTIONS.some((actionType) => action.type === actionType) ||
      action.type.startsWith("videoProject/");

    if (shouldPersist) {
      try {
        const state = store.getState() as RootState;

        // Get active project from videoProject slice
        const activeProject = state.videoProject?.activeProject;

        if (activeProject) {
          // Update the project data with current editing state
          const updatedProject = {
            ...activeProject,
            projectData: {
              tracks: state.editing?.tracks || [],
              canvasProperties: state.editing?.canvasProperties || {},
              compositionDurationInFrames:
                state.editing?.compositionDurationInFrames || 0,
              uploadedMedia: state.media?.uploadedMedia || [],
            },
            updatedAt: Date.now(),
          };

          // Save to localStorage
          saveVideoProject(updatedProject);
        }
      } catch {
        // Silent fail for persistence errors
      }
    }

    return result;
  }) as Middleware;
