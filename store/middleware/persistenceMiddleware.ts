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

    if (PERSISTENCE_ACTIONS.some((actionType) => action.type === actionType)) {
      try {
        const state = store.getState() as RootState;

        // Try to get active project from videoProject slice first
        let activeProject = state.videoProject?.activeProject;

        // Fallback to project slice if needed
        if (!activeProject && state.project?.currentProject) {
          activeProject = state.project.currentProject;
        }

        if (activeProject) {
          // Update the project data with current editing state
          const updatedProject = {
            ...activeProject,
            projectData: {
              tracks: state.editing.tracks,
              canvasProperties: state.editing.canvasProperties,
              compositionDurationInFrames:
                state.editing.compositionDurationInFrames,
              uploadedMedia: state.media?.uploadedMedia || [],
            },
            updatedAt: Date.now(),
          };

          // Save to localStorage
          saveVideoProject(updatedProject);
        }
      } catch (error) {
        console.warn("Failed to persist project data:", error);
      }
    }

    return result;
  }) as Middleware;
