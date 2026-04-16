import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { DetailedScene } from "@/store/services/shortfilmService";

export interface SceneGenerationStatus {
  sceneNumber: number;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  error?: string;
  sceneTitle: string;
  segmentName: string;
}

export interface QueueTask {
  id: string;
  segmentName: string;
  shortfilmId: string;
  scenes: DetailedScene[];
  // characters: any[];
  status: "queued" | "processing" | "completed" | "failed" | "stopped";
}

interface FilmGenerationState {
  queueTasks: QueueTask[];
  sceneStatuses: Record<string, SceneGenerationStatus>;
  isGenerating: boolean;
  currentProcessingTask: string | null;
  currentProcessingScene: string | null;
}

const initialState: FilmGenerationState = {
  queueTasks: [],
  sceneStatuses: {},
  isGenerating: false,
  currentProcessingTask: null,
  currentProcessingScene: null,
};

const filmGenerationSlice = createSlice({
  name: "filmGeneration",
  initialState,
  reducers: {
    // Queue management
    addToQueue: (
      state,
      action: PayloadAction<Omit<QueueTask, "id" | "status">>,
    ) => {
      const task: QueueTask = {
        ...action.payload,
        id: `${action.payload.segmentName}`,
        status: "queued",
      };

      // Remove any existing task for the same segment
      state.queueTasks = state.queueTasks.filter(
        (t) => t.segmentName !== action.payload.segmentName,
      );

      state.queueTasks.push(task);
    },

    removeFromQueue: (state, action: PayloadAction<string>) => {
      state.queueTasks = state.queueTasks.filter(
        (task) => task.id !== action.payload,
      );
    },

    clearQueue: (state) => {
      state.queueTasks = [];
      state.currentProcessingTask = null;
      state.isGenerating = false;
    },

    updateTaskStatus: (
      state,
      action: PayloadAction<{ taskId: string; status: QueueTask["status"] }>,
    ) => {
      const task = state.queueTasks.find((t) => t.id === action.payload.taskId);

      if (task) {
        task.status = action.payload.status;
      }
    },

    // Generation state management
    setIsGenerating: (state, action: PayloadAction<boolean>) => {
      state.isGenerating = action.payload;
    },

    setCurrentProcessingTask: (state, action: PayloadAction<string | null>) => {
      state.currentProcessingTask = action.payload;
    },

    setCurrentProcessingScene: (
      state,
      action: PayloadAction<string | null>,
    ) => {
      state.currentProcessingScene = action.payload;
    },

    // Scene status management
    initializeSceneStatuses: (
      state,
      action: PayloadAction<Record<string, SceneGenerationStatus>>,
    ) => {
      state.sceneStatuses = { ...state.sceneStatuses, ...action.payload };
    },

    updateSceneStatus: (
      state,
      action: PayloadAction<{
        sceneKey: string;
        status: Partial<SceneGenerationStatus>;
      }>,
    ) => {
      const { sceneKey, status } = action.payload;

      if (state.sceneStatuses[sceneKey]) {
        state.sceneStatuses[sceneKey] = {
          ...state.sceneStatuses[sceneKey],
          ...status,
        };
        // setCurrentProcessingScene(sceneKey);
      } else {
        state.sceneStatuses[sceneKey] = {
          sceneNumber: 0,
          status: "pending",
          progress: 0,
          sceneTitle: "",
          segmentName: "",
          ...status,
        } as SceneGenerationStatus;
      }
    },

    resetSceneStatus: (state, action: PayloadAction<string>) => {
      if (state.sceneStatuses[action.payload]) {
        state.sceneStatuses[action.payload] = {
          ...state.sceneStatuses[action.payload],
          status: "pending",
          progress: 0,
          error: undefined,
        };
      }
    },

    clearSceneStatuses: (state) => {
      state.sceneStatuses = {};
    },

    // Bulk operations
    markSegmentScenesAsCompleted: (state, action: PayloadAction<string>) => {
      const segmentName = action.payload;

      Object.keys(state.sceneStatuses).forEach((key) => {
        if (state.sceneStatuses[key].segmentName === segmentName) {
          state.sceneStatuses[key].status = "completed";
          state.sceneStatuses[key].progress = 100;
        }
      });
    },

    stopSegmentGeneration: (state, action: PayloadAction<string>) => {
      const segmentName = action.payload;

      const task = state.queueTasks.find((t) => t.segmentName === segmentName);

      if (task) {
        task.status = "stopped";
      }

      Object.keys(state.sceneStatuses).forEach((key) => {
        if (state.sceneStatuses[key].segmentName === segmentName) {
          if (state.sceneStatuses[key].status === "processing") {
            state.sceneStatuses[key].status = "pending";
            state.sceneStatuses[key].progress = 0;
            state.sceneStatuses[key].error = undefined;
          }
        }
      });

      if (
        state.currentProcessingTask &&
        state.queueTasks.find((t) => t.id === state.currentProcessingTask)
          ?.segmentName === segmentName
      ) {
        state.currentProcessingTask = null;
        state.isGenerating = false;
      }

      if (state.currentProcessingScene) {
        const currentSceneSegment = Object.values(state.sceneStatuses).find(
          (scene) =>
            `${scene.sceneTitle}_${scene.sceneNumber}` ===
            state.currentProcessingScene,
        )?.segmentName;

        if (currentSceneSegment === segmentName) {
          state.currentProcessingScene = null;
        }
      }
    },
  },
});

export const {
  addToQueue,
  removeFromQueue,
  clearQueue,
  updateTaskStatus,
  setIsGenerating,
  setCurrentProcessingTask,
  setCurrentProcessingScene,
  initializeSceneStatuses,
  updateSceneStatus,
  resetSceneStatus,
  clearSceneStatuses,
  markSegmentScenesAsCompleted,
  stopSegmentGeneration,
} = filmGenerationSlice.actions;

export default filmGenerationSlice.reducer;

// Selectors
export const selectQueueTasks = (state: {
  filmGeneration: FilmGenerationState;
}) => state.filmGeneration.queueTasks;

export const selectSceneStatuses = (state: {
  filmGeneration: FilmGenerationState;
}) => state.filmGeneration.sceneStatuses;

export const selectIsGenerating = (state: {
  filmGeneration: FilmGenerationState;
}) => state.filmGeneration.isGenerating;

export const selectCurrentProcessingTask = (state: {
  filmGeneration: FilmGenerationState;
}) => state.filmGeneration.currentProcessingTask;

export const selectNextQueuedTask = (state: {
  filmGeneration: FilmGenerationState;
}) => state.filmGeneration.queueTasks.find((task) => task.status === "queued");

export const selectSegmentProgress =
  (segmentName: string) => (state: { filmGeneration: FilmGenerationState }) => {
    const segmentScenes = Object.values(
      state.filmGeneration.sceneStatuses,
    ).filter((scene) => scene.segmentName === segmentName);

    if (segmentScenes.length === 0) return 0;

    const completedScenes = segmentScenes.filter(
      (scene) => scene.status === "completed",
    );

    return (completedScenes.length / segmentScenes.length) * 100;
  };

export const selectOverallProgress = (state: {
  filmGeneration: FilmGenerationState;
}) => {
  const totalScenes = Object.keys(state.filmGeneration.sceneStatuses).length;

  if (totalScenes === 0) return 0;

  const completedScenes = Object.values(
    state.filmGeneration.sceneStatuses,
  ).filter((scene) => scene.status === "completed").length;

  return (completedScenes / totalScenes) * 100;
};
