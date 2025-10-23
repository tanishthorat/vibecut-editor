import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import Cookies from "js-cookie";
import axios from "axios";

import ProjectSteps from "@/models/projectSteps";
import Project from "@/models/project";
import { config } from "@/config";
import Script from "@/models/script";

export interface ProjectState {
  // Project metadata
  projects: Project[] | null;
  currentProject: Project | null;
  isScriptEditing: boolean;
  currentProjectData: ProjectSteps | null;
  isMaintenanceMode: boolean;

  // Content data (single source of truth)
  script: Script | null;
  projectNotFound: boolean;
  isGeneratingStoryboard: boolean;
  hasUnsavedChanges: boolean;

  // Generation states
  isLoading: {
    projects: boolean;
    script: boolean;
    scenes: boolean;
    characters: boolean;
    audio: boolean;
    poster: boolean;
    storyboard: boolean;
  };

  // Generation progress (using string IDs to match API)
  progress: {
    scenes: { [sceneId: string]: number };
    characters: { [characterId: string]: number };
    audio: { [sceneId: string]: number };
  };

  // Errors (using string IDs to match API)
  errors: {
    project: string | null;
    script: string | null;
    storyboard: string | null;
    scenes: { [sceneId: string]: string };
    characters: { [characterId: string]: string };
    audio: { [sceneId: string]: string };
  };

  // URLs and assets (using string IDs to match API)
  assets: {
    posterUrl: string | null;
    voiceoverUrls: { [sceneId: string]: string };
    videoUrls: { [sceneId: string]: string };
    backgroundAudio: string | null;
    mergedVideo: string | null;
  };

  // Add task tracking
  abortControllers: Record<string, boolean>;
  videoTasks: { [sceneId: string]: string };
  isContinueSegmentGen: boolean;

  shortfilmVideoTasks: Record<string, string>;

  // Character generation queue
  queuedCharacterIds: string[];

  // Poster generation specific
  isPosterGenerating: boolean;
  posterGenerationStatus: {
    [projectId: string]: "idle" | "generating" | "completed" | "failed";
  };
  activePollTimers: { [projectId: string]: NodeJS.Timeout };
  isWebTourActive: boolean;
}

const initialState: ProjectState = {
  projects: null,
  currentProject: null,
  currentProjectData: null,
  isMaintenanceMode: false, // set to false when not in maintenance
  isScriptEditing: false,
  hasUnsavedChanges: false,
  script: null,
  isGeneratingStoryboard: false,
  projectNotFound: false,
  isLoading: {
    projects: false,
    script: false,
    scenes: false,
    characters: false,
    audio: false,
    poster: false,
    storyboard: false,
  },
  progress: {
    scenes: {},
    characters: {},
    audio: {},
  },
  errors: {
    project: null,
    script: null,
    storyboard: null,
    scenes: {},
    characters: {},
    audio: {},
  },
  assets: {
    posterUrl: null,
    voiceoverUrls: {},
    videoUrls: {},
    backgroundAudio: null,
    mergedVideo: null,
  },
  abortControllers: {},
  videoTasks: {},
  shortfilmVideoTasks: {},
  isContinueSegmentGen: false,
  isPosterGenerating: false,
  posterGenerationStatus: {},
  activePollTimers: {},
  isWebTourActive: false,
  queuedCharacterIds: [],
};

export const createProject = createAsyncThunk(
  "project/createProject",
  async (
    {
      name,
      projectType,
    }: { name: string; projectType: "TRAILER" | "SHORTFILM" },
    { rejectWithValue },
  ) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await axios.post(
        `${config.apiUrl}/api/v1/projects/create`,
        { name, project_type: projectType },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status !== 200) {
        throw new Error(response.data.detail);
      }

      return response.data.project;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to create project";

      return rejectWithValue(errorMessage);
    }
  },
);

interface GetProjectResponse {
  message: string;
  project: Project;
}

export const getProject = createAsyncThunk(
  "project/getProject",
  async (id: string, { rejectWithValue }) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await axios.get<GetProjectResponse & { detail: string }>(
        `${config.apiUrl}/api/v1/projects/get/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status !== 200) {
        throw new Error(response.data.detail);
      }

      return response.data.project;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to get project";

      return rejectWithValue(errorMessage);
    }
  },
);

export const listProjects = createAsyncThunk(
  "project/listProjects",
  async (_, { rejectWithValue }) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await axios.get(
        `${config.apiUrl}/api/v1/projects/list`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status !== 200) {
        throw new Error(response.data.detail);
      }

      return response.data.projects || [];
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to list projects";

      return rejectWithValue(errorMessage);
    }
  },
);

// Project slice
const projectSlice = createSlice({
  name: "project",
  initialState,
  reducers: {
    setHasUnsavedChanges: (state, action: PayloadAction<boolean>) => {
      state.hasUnsavedChanges = action.payload;
    },

    setProjectNotFound: (state, action: PayloadAction<boolean>) => {
      state.projectNotFound = action.payload;
    },

    setCurrentProjectData: (
      state,
      action: PayloadAction<ProjectSteps | null>,
    ) => {
      const projectSteps = action.payload;

      state.currentProjectData = projectSteps;
    },

    updateCurrentProjectData: (
      state,
      action: PayloadAction<{
        stepId: string;
        status: "not_started" | "in_progress" | "completed";
      }>,
    ) => {
      const { stepId, status } = action.payload;
      const target = state.currentProjectData;

      if (target) {
        const step = target.steps.find((s) => s.id === stepId);

        if (step) {
          step.status = status;

          // Recalculate completed steps
          target.completedsteps = target.steps.filter(
            (s) => s.status === "completed",
          ).length;
        }
      }
    },

    clearError: (state) => {
      state.errors.project = null;
    },

    setCurrentProject: (state, action: PayloadAction<Project | null>) => {
      state.currentProject = action.payload;
      // Clear script when switching projects
      if (!action.payload) {
        state.script = null;
      }
    },

    // Character updates - modify the character within the script

    // Scene updates - modify the scene within the script

    // Asset management

    // Save to localStorage with script-specific keys

    loadAssetsFromStorage: (
      state,
      action: PayloadAction<{ scriptId: string }>,
    ) => {
      const { scriptId } = action.payload;

      try {
        const savedAssets = localStorage.getItem("assets");

        if (savedAssets) {
          const allAssets = JSON.parse(savedAssets);
          const scriptAssets = allAssets[scriptId];

          if (scriptAssets) {
            state.assets = {
              ...state.assets,
              voiceoverUrls: scriptAssets.voiceoverUrls || {},
              videoUrls: scriptAssets.videoUrls || {},
              backgroundAudio: scriptAssets.backgroundAudio || null,
              mergedVideo: scriptAssets.mergedVideo || null,
            };
          } else {
            state.assets = {
              ...state.assets,
              voiceoverUrls: {},
              videoUrls: {},
              backgroundAudio: null,
              mergedVideo: null,
            };
          }
        } else {
          // Reset assets if no localStorage data exists
          state.assets = {
            ...state.assets,
            voiceoverUrls: {},
            videoUrls: {},
            backgroundAudio: null,
            mergedVideo: null,
          };
        }
      } catch (error) {
        console.warn("Failed to load assets from localStorage:", error);
        // Reset assets on error
        state.assets = {
          ...state.assets,
          voiceoverUrls: {},
          videoUrls: {},
          backgroundAudio: null,
          mergedVideo: null,
        };
      }
    },

    // Add action to clear assets for a specific script

    // Progress tracking

    // Error management
    setError: (
      state,
      action: PayloadAction<{
        type: "scenes" | "characters" | "audio";
        id: string;
        error: string;
      }>,
    ) => {
      const { type, id, error } = action.payload;

      state.errors[type][id] = error;
    },

    clearErrors: (
      state,
      action: PayloadAction<{
        type?: "scenes" | "characters" | "audio";
        id?: string;
      }>,
    ) => {
      const { type, id } = action.payload;

      if (type && id) {
        delete state.errors[type][id];
      } else if (type) {
        state.errors[type] = {};
      } else {
        state.errors = {
          project: null,
          script: null,
          scenes: {},
          characters: {},
          audio: {},
          storyboard: null,
        };
      }
    },

    setProjectError: (
      state,
      action: PayloadAction<{
        type: "storyboard" | "script" | "project";
        error: string;
        id: string;
      }>,
    ) => {
      const { type, error, id } = action.payload;

      state.errors[type] = error;
    },

    // Poster management

    // Scene mangagement

    // Audio management

    // Task management

    loadVideoTasksFromStorage: (
      state,
      action: PayloadAction<{ scriptId: string }>,
    ) => {
      const { scriptId } = action.payload;

      try {
        const savedTasks = localStorage.getItem("videoTasks");

        if (savedTasks) {
          const allTasks = JSON.parse(savedTasks);
          const scriptTasks = allTasks[scriptId] || {};

          Object.keys(scriptTasks).forEach((sceneId) => {
            const taskData = scriptTasks[sceneId];

            state.videoTasks[sceneId] = taskData.taskId;
            state.progress.scenes[sceneId] = taskData.progress;
          });
        } else {
          state.videoTasks = {};
        }
      } catch (error) {
        console.warn("Failed to load video tasks from localStorage:", error);
        state.videoTasks = {};
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Project - FIXED
      .addCase(createProject.pending, (state) => {
        state.isLoading.projects = true;
        state.errors.project = null;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.isLoading.projects = false;
        state.errors.project = null;

        // Add to projects list
        if (state.projects) {
          state.projects.push(action.payload);
        } else {
          state.projects = [action.payload];
        }

        // Set as current project
        state.currentProject = action.payload;
        state.currentProjectData = null;
        state.script = null;
      })
      .addCase(createProject.rejected, (state, action) => {
        state.isLoading.projects = false;
        state.errors.project = action.payload as string;
      })

      // Get Project - ADDED
      .addCase(getProject.pending, (state) => {
        state.isLoading.projects = true;
        state.projectNotFound = false;
        state.errors.project = null;
      })
      .addCase(getProject.fulfilled, (state, action) => {
        state.isLoading.projects = false;
        state.errors.project = null;
        state.currentProject = action.payload;
      })
      .addCase(getProject.rejected, (state, action) => {
        state.isLoading.projects = false;
        state.projectNotFound = true;
        state.errors.project = action.payload as string;
      })

      //get ShortFilm
      // .addCase(getShortfilm.fulfilled, (state, action) => {
      //   state.storyboard.characters = action.payload.characters;
      // })

      // List Projects - ADDED
      .addCase(listProjects.pending, (state) => {
        state.isLoading.projects = true;
        state.errors.project = null;
      })
      .addCase(listProjects.fulfilled, (state, action) => {
        state.isLoading.projects = false;
        state.errors.project = null;
        state.projects = action.payload;
      })
      .addCase(listProjects.rejected, (state, action) => {
        state.isLoading.projects = false;
        state.errors.project = action.payload as string;
      });

    // Get Script - ADDED

    // Generate Script - ADDED

    // Scene thunks

    // Generate Scene with Audio
  },
});

export const {
  clearError,
  setCurrentProject,
  setError,
  setProjectError,
  clearErrors,
  loadAssetsFromStorage,
  loadVideoTasksFromStorage,
  setCurrentProjectData,
  updateCurrentProjectData,
  setProjectNotFound,
  setHasUnsavedChanges,
} = projectSlice.actions;

export default projectSlice.reducer;
