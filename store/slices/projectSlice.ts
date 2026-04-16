import {
  createSlice,
  createAsyncThunk,
  PayloadAction,
  createSelector,
} from "@reduxjs/toolkit";
import Cookies from "js-cookie";
import { addToast } from "@heroui/react";

import {
  generateCharacterImage,
  uploadCharacterImage,
} from "../services/characterService";
import {
  generateInitialScenes,
  generateScenePrompt,
  generateSceneThumbnail,
  generateVideo,
  startVideoStatusCheck,
} from "../services/sceneService";
import {
  generateScript,
  getScript,
  optimizeScript,
  modifyScene,
  setFinalTrailerVideo,
} from "../services/scriptService";
import { RootState } from "..";
import { generateSceneWithAudio } from "../services/audioService";
import {
  generateCharacterImageForFilm,
  generateCompleteShortfilmScene,
  generateSceneFrames,
  generateShortfilmVideo,
  generateShortfilmVideoPrompt,
  generateStoryboard,
  getScenesForSegment,
  pollShortfilmVideoStatus,
  setFinalShortfilmVideo,
  Storyboard,
} from "../services/shortfilmService";

import axios from "@/utils/axiosInterceptor";
import ProjectSteps from "@/models/projectSteps";
import Project, { ProjectType } from "@/models/project";
import { config } from "@/config";
import { storeProjectDataLocal } from "@/utils/projectStorage";
import Character from "@/models/character";
import Scene from "@/models/scene";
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
  storyboard: Storyboard | null; // For short film projects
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
  storyboard: null,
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

export const generatePoster = createAsyncThunk(
  "project/generatePoster",
  async (projectId: string, { rejectWithValue, getState, dispatch }) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      // it means script changed
      const state = getState() as RootState;
      const scriptId = state.project.script?.id;

      dispatch(clearAssetsForScript({ scriptId: scriptId || "" }));

      const response = await axios.post(
        `${config.apiUrl}/api/v1/projects/generate-poster/${projectId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          timeout: 600000,
        },
      );

      const responseData = response.data;

      if (responseData.task_id) {
        dispatch(updateProjectPoster({ projectId, imageUrl: "generating" }));
        dispatch(
          startPosterPolling({
            projectId,
            taskId: responseData.task_id,
            token,
          }),
        );

        return { projectId, taskId: responseData.task_id };
      } else if (responseData.image_url) {
        dispatch(
          updateProjectPoster({ projectId, imageUrl: responseData.image_url }),
        );

        return { projectId, imageUrl: responseData.image_url };
      } else {
        throw new Error("Invalid response from poster generation");
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to generate poster";

      if (axios.isAxiosError(error) && error.response?.status === 504) {
        return rejectWithValue("timeout");
      }

      addToast({
        description: "Failed to start poster generation.",
        color: "danger",
      });

      return rejectWithValue(errorMessage);
    }
  },
);

export const pollPosterStatus = createAsyncThunk(
  "project/pollPosterStatus",
  async (
    {
      projectId,
      taskId,
      token,
    }: { projectId: string; taskId: string; token: string },
    { rejectWithValue, dispatch },
  ) => {
    try {
      const response = await axios.get(
        `${config.apiUrl}/api/v1/projects/generate-poster/${taskId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          timeout: 30000,
        },
      );

      if (response.status === 200) {
        const data = response.data;

        if (data.status === "completed" && data.image_url) {
          dispatch(
            updateProjectPoster({ projectId, imageUrl: data.image_url }),
          );
          dispatch(stopPosterPolling(projectId));

          addToast({
            description: "Poster generated successfully!",
            color: "success",
          });

          return { projectId, status: "completed", imageUrl: data.image_url };
        } else if (data.status === "failed" || data.status === "error") {
          dispatch(stopPosterPolling(projectId));

          addToast({
            description: "Poster generation failed. Please try again.",
            color: "danger",
          });

          return { projectId, status: "failed" };
        } else if (data.status === "processing") {
          return { projectId, status: "processing" };
        }
      }

      return { projectId, status: "polling" };
    } catch (error: any) {
      console.error("Error polling task status:", error);

      return { projectId, status: "error" };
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

    // Character queue management
    setQueuedCharacterIds: (state, action: PayloadAction<string[]>) => {
      state.queuedCharacterIds = action.payload;
    },

    addToCharacterQueue: (state, action: PayloadAction<string>) => {
      if (!state.queuedCharacterIds.includes(action.payload)) {
        state.queuedCharacterIds.push(action.payload);
      }
    },

    removeFromCharacterQueue: (state, action: PayloadAction<string>) => {
      state.queuedCharacterIds = state.queuedCharacterIds.filter(
        (id) => id !== action.payload,
      );
    },

    clearCharacterQueue: (state) => {
      state.queuedCharacterIds = [];
    },
    setWebTourActive: (state, action: PayloadAction<boolean>) => {
      state.isWebTourActive = action.payload;
    },
    setAbortController: (
      state,
      action: PayloadAction<{ key: string; active: boolean }>,
    ) => {
      state.abortControllers[action.payload.key] = action.payload.active;
    },
    clearAbortController: (state, action: PayloadAction<{ key: string }>) => {
      delete state.abortControllers[action.payload.key];
    },
    setProjectNotFound: (state, action: PayloadAction<boolean>) => {
      state.projectNotFound = action.payload;
    },
    clearAllAbortControllers: (state) => {
      state.abortControllers = {};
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
    setSegmentGeneration: (state, payload: PayloadAction<boolean>) => {
      state.isContinueSegmentGen = payload.payload;
    },
    setShortfilmVideoTask: (
      state,
      action: PayloadAction<{ sceneId: string; taskId: string }>,
    ) => {
      const { sceneId, taskId } = action.payload;

      state.shortfilmVideoTasks[sceneId] = taskId;

      const shortfilmId = state.storyboard?.id;

      if (shortfilmId) {
        try {
          const existingTasks = JSON.parse(
            localStorage.getItem("shortfilmVideoTasks") || "{}",
          );

          if (!existingTasks[shortfilmId]) {
            existingTasks[shortfilmId] = {};
          }

          existingTasks[shortfilmId][sceneId] = {
            taskId: taskId,
            timestamp: Date.now(),
          };
          localStorage.setItem(
            "shortfilmVideoTasks",
            JSON.stringify(existingTasks),
          );
        } catch (error) {
          console.warn(
            "Failed to save shortfilm video task to localStorage:",
            error,
          );
        }
      }
    },

    clearShortfilmVideoTask: (
      state,
      action: PayloadAction<{ sceneId: string }>,
    ) => {
      const { sceneId } = action.payload;

      delete state.shortfilmVideoTasks[sceneId];

      const shortfilmId = state.storyboard?.id;

      if (shortfilmId) {
        try {
          const existingTasks = JSON.parse(
            localStorage.getItem("shortfilmVideoTasks") || "{}",
          );

          if (
            existingTasks[shortfilmId] &&
            existingTasks[shortfilmId][sceneId]
          ) {
            delete existingTasks[shortfilmId][sceneId];
            localStorage.setItem(
              "shortfilmVideoTasks",
              JSON.stringify(existingTasks),
            );
          }
        } catch (error) {
          console.warn(
            "Failed to remove shortfilm video task from localStorage:",
            error,
          );
        }
      }
    },

    loadShortfilmVideoTasksFromStorage: (
      state,
      action: PayloadAction<{ shortfilmId: string }>,
    ) => {
      const { shortfilmId } = action.payload;

      try {
        const existingTasks = JSON.parse(
          localStorage.getItem("shortfilmVideoTasks") || "{}",
        );

        if (existingTasks[shortfilmId]) {
          // Load tasks that are less than 24 hours old
          const twentyFourHoursAgo = Date.now() - 24 * 60 * 60 * 1000;

          Object.entries(existingTasks[shortfilmId]).forEach(
            ([sceneId, taskData]: [string, any]) => {
              if (taskData.timestamp > twentyFourHoursAgo) {
                state.shortfilmVideoTasks[sceneId] = taskData.taskId;
              }
            },
          );
        }
      } catch (error) {
        console.warn(
          "Failed to load shortfilm video tasks from localStorage:",
          error,
        );
      }
    },

    clearShortfilmVideoTasksForShortfilm: (
      state,
      action: PayloadAction<{ shortfilmId: string }>,
    ) => {
      const { shortfilmId } = action.payload;

      try {
        const existingTasks = JSON.parse(
          localStorage.getItem("shortfilmVideoTasks") || "{}",
        );

        if (existingTasks[shortfilmId]) {
          delete existingTasks[shortfilmId];
          localStorage.setItem(
            "shortfilmVideoTasks",
            JSON.stringify(existingTasks),
          );
        }

        // Clear from Redux state
        state.shortfilmVideoTasks = {};
      } catch (error) {
        console.warn("Failed to clear shortfilm video tasks:", error);
      }
    },

    setShortfilmSceneVideoGenerating: (
      state,
      action: PayloadAction<{
        sceneId: string;
        generating: boolean;
        segmentName?: string;
        sceneNumber?: number;
      }>,
    ) => {
      const { sceneId, generating, segmentName, sceneNumber } = action.payload;

      if (state.storyboard?.segments && segmentName && sceneNumber) {
        const segment = state.storyboard.segments.find(
          (s) => s.name === segmentName,
        );

        if (segment) {
          const scene = segment.scenes.find(
            (s) => s.scene_number === sceneNumber,
          );

          if (scene) {
            // Add a generating flag to the scene if it doesn't exist
            (scene as any).isGeneratingVideo = generating;
          }
        }
      }
    },

    setStoryboard: (state, action: PayloadAction<Storyboard>) => {
      state.storyboard = action.payload;
      state.isLoading.storyboard = false;
    },

    clearStoryboard: (state) => {
      state.storyboard = null;
    },

    setIsScriptEditing: (state, action: PayloadAction<boolean>) => {
      state.isScriptEditing = action.payload;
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

    setScript: (state, action: PayloadAction<Script>) => {
      state.script = action.payload;
    },

    clearScript: (state) => {
      state.script = null;
    },

    // Character updates - modify the character within the script
    updateCharacter: (
      state,
      action: PayloadAction<{ character: Character; contentType: ProjectType }>,
    ) => {
      const { contentType } = action.payload;

      if (contentType === "TRAILER" && state.script?.characters) {
        const characterIndex = state.script.characters.findIndex(
          (char) => char.id === action.payload.character.id,
        );

        if (characterIndex !== -1) {
          state.script.characters[characterIndex] = action.payload.character;
        }
      } else if (contentType === "SHORTFILM" && state.storyboard?.characters) {
        if (state.storyboard?.characters) {
          const characterIndex = state.storyboard.characters.findIndex(
            (char) => char.id === action.payload.character.id,
          );

          if (characterIndex !== -1) {
            state.storyboard.characters[characterIndex] =
              action.payload.character;
          }
        }
      }
    },

    setCharacterLoading: (
      state,
      action: PayloadAction<{
        characterId: string;
        loading: boolean;
        type?: ProjectType;
      }>,
    ) => {
      const { characterId, loading, type = "TRAILER" } = action.payload;

      if (type === "TRAILER" && state.script?.characters) {
        const character = state.script.characters.find(
          (char) => char.id === characterId,
        );

        if (character) {
          character.isLoading = loading;
        }
      } else {
        if (state.storyboard?.characters) {
          const character = state.storyboard.characters.find(
            (char) => char.name === characterId,
          );

          if (character) {
            character.isLoading = loading;
          }
        }
      }
    },

    // Scene updates - modify the scene within the script
    updateScene: (state, action: PayloadAction<Scene>) => {
      if (state.script?.scenes) {
        const sceneIndex = state.script.scenes.findIndex(
          (scene) => scene.id === action.payload.id,
        );

        if (sceneIndex !== -1) {
          state.script.scenes[sceneIndex] = action.payload;
        }
      }
    },

    setSceneThumbnailGenerating: (
      state,
      action: PayloadAction<{ sceneId: string; generating: boolean }>,
    ) => {
      const { sceneId, generating } = action.payload;

      if (state.script?.scenes) {
        const scene = state.script.scenes.find((scene) => scene.id === sceneId);

        if (scene) {
          scene.isgeneratingThumbnail = generating;
        }
      }
    },

    setSceneVideoGenerating: (
      state,
      action: PayloadAction<{ sceneId: string; generating: boolean }>,
    ) => {
      const { sceneId, generating } = action.payload;

      if (state.script?.scenes) {
        const scene = state.script.scenes.find((scene) => scene.id === sceneId);

        if (scene) {
          scene.isgeneratingVideo = generating;
        }
      }
    },

    // Asset management
    setAssetUrl: (
      state,
      action: PayloadAction<{
        type: "voiceover" | "video" | "backgroundAudio" | "mergedVideo";
        id: string;
        url: string;
      }>,
    ) => {
      const { type, id, url } = action.payload;

      switch (type) {
        case "voiceover":
          if (id) state.assets.voiceoverUrls[id] = url;
          break;
        case "video":
          if (id) state.assets.videoUrls[id] = url;
          break;
        case "backgroundAudio":
          state.assets.backgroundAudio = url;
          break;
        case "mergedVideo":
          state.assets.mergedVideo = url;
          break;
      }

      // Save to localStorage with script-specific keys
      const scriptId = state.script?.id;

      if (scriptId) {
        try {
          // Get existing assets structure from localStorage
          const existingData = JSON.parse(
            localStorage.getItem("assets") || "{}",
          );

          // Ensure the script key exists
          if (!existingData[scriptId]) {
            existingData[scriptId] = {
              voiceoverUrls: {},
              videoUrls: {},
              backgroundAudio: null,
              mergedVideo: null,
            };
          }

          // Update the specific asset
          switch (type) {
            case "voiceover":
              if (id) {
                existingData[scriptId].voiceoverUrls[id] = url;
              }
              break;
            case "video":
              if (id) {
                existingData[scriptId].videoUrls[id] = url;
              }
              break;
            case "backgroundAudio":
              existingData[scriptId].backgroundAudio = url;
              break;
            case "mergedVideo":
              existingData[scriptId].mergedVideo = url;
              break;
          }

          // Save back to localStorage
          localStorage.setItem("assets", JSON.stringify(existingData));
        } catch (error) {}
      }
    },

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
    clearAssetsForScript: (
      state,
      action: PayloadAction<{ scriptId: string }>,
    ) => {
      const { scriptId } = action.payload;

      try {
        const savedAssets = localStorage.getItem("assets");

        if (savedAssets) {
          const allAssets = JSON.parse(savedAssets);

          if (allAssets[scriptId]) {
            delete allAssets[scriptId];
            localStorage.setItem("assets", JSON.stringify(allAssets));
          }
        }

        state.assets = {
          ...state.assets,
          voiceoverUrls: {},
          videoUrls: {},
          backgroundAudio: null,
          mergedVideo: null,
        };
      } catch (error) {}
    },

    // Progress tracking
    setProgress: (
      state,
      action: PayloadAction<{
        type: "scenes" | "characters" | "audio";
        id: string;
        progress: number;
      }>,
    ) => {
      const { type, id, progress } = action.payload;

      state.progress[type][id] = progress;
    },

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
    updateProjectPoster: (
      state,
      action: PayloadAction<{ projectId: string; imageUrl: string }>,
    ) => {
      const { projectId, imageUrl } = action.payload;

      if (state.projects) {
        state.projects = state.projects.map((project) => {
          if (project.id === projectId) {
            return {
              ...project,
              poster_url: imageUrl,
            };
          }

          return project;
        });
      }

      if (state.currentProject && state.currentProject.id === projectId) {
        state.currentProject = {
          ...state.currentProject,
          poster_url: imageUrl,
        };
      }

      if (imageUrl !== "generating" && imageUrl !== "failed") {
        state.posterGenerationStatus[projectId] = "completed";
        state.isPosterGenerating = false;
        storeProjectDataLocal(projectId, {
          projectPoster: imageUrl,
        });
      } else if (imageUrl === "failed") {
        state.posterGenerationStatus[projectId] = "failed";
        state.isPosterGenerating = false;
      } else if (imageUrl === "generating") {
        state.posterGenerationStatus[projectId] = "generating";
      }
    },

    startPosterPolling: (
      state,
      action: PayloadAction<{
        projectId: string;
        taskId: string;
        token: string;
      }>,
    ) => {
      const { projectId } = action.payload;

      if (state.activePollTimers[projectId]) {
        clearTimeout(state.activePollTimers[projectId]);
      }

      state.posterGenerationStatus[projectId] = "generating";
      state.isPosterGenerating = true;
    },

    stopPosterPolling: (state, action: PayloadAction<string>) => {
      const projectId = action.payload;

      if (state.activePollTimers[projectId]) {
        clearTimeout(state.activePollTimers[projectId]);
        delete state.activePollTimers[projectId];
      }

      state.isPosterGenerating = false;
    },

    setPosterGenerationStatus: (
      state,
      action: PayloadAction<{
        projectId: string;
        status: "idle" | "generating" | "completed" | "failed";
      }>,
    ) => {
      const { projectId, status } = action.payload;

      state.posterGenerationStatus[projectId] = status;

      if (status !== "generating") {
        state.isPosterGenerating = false;
      }
    },

    // Scene mangagement
    updateSceneVideo: (
      state,
      action: PayloadAction<{
        sceneId: string;
        videoUrl: string;
        generating: boolean;
      }>,
    ) => {
      const { sceneId, videoUrl, generating } = action.payload;

      if (state.script?.scenes) {
        const scene = state.script.scenes.find((s) => s.id === sceneId);

        if (scene) {
          scene.video_url = videoUrl;
          scene.isgeneratingVideo = generating;
        }
      }
    },

    setScenesLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading.scenes = action.payload;
    },

    // Audio management
    setAudioLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading.audio = action.payload;
    },

    setSceneAudioGenerating: (
      state,
      action: PayloadAction<{ sceneId: string; generating: boolean }>,
    ) => {
      const { sceneId, generating } = action.payload;

      if (state.script?.scenes) {
        const scene = state.script.scenes.find((scene) => scene.id === sceneId);

        if (scene) {
          // Add this property to track audio generation state
          scene.isgeneratingAudio = generating;
        }
      }
    },

    clearAudioErrors: (state) => {
      state.errors.audio = {};
    },

    // Task management
    setVideoTask: (
      state,
      action: PayloadAction<{ sceneId: string; taskId: string }>,
    ) => {
      const { sceneId, taskId } = action.payload;

      state.videoTasks[sceneId] = taskId;

      const scriptId = state.script?.id;

      if (scriptId) {
        try {
          const existingTasks = JSON.parse(
            localStorage.getItem("videoTasks") || "{}",
          );

          if (!existingTasks[scriptId]) {
            existingTasks[scriptId] = {};
          }

          existingTasks[scriptId][sceneId] = {
            taskId: taskId,
            progress: state.progress.scenes[sceneId],
          };
          localStorage.setItem("videoTasks", JSON.stringify(existingTasks));
        } catch (error) {
          console.warn("Failed to save video task to localStorage:", error);
        }
      }
    },

    clearVideoTask: (state, action: PayloadAction<{ sceneId: string }>) => {
      const { sceneId } = action.payload;

      delete state.videoTasks[sceneId];

      // Remove from localStorage
      const scriptId = state.script?.id;

      if (scriptId) {
        try {
          const existingTasks = JSON.parse(
            localStorage.getItem("videoTasks") || "{}",
          );

          if (existingTasks[scriptId] && existingTasks[scriptId][sceneId]) {
            delete existingTasks[scriptId][sceneId];
            localStorage.setItem("videoTasks", JSON.stringify(existingTasks));
          }
        } catch (error) {
          console.warn("Failed to remove video task from localStorage:", error);
        }
      }
    },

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

    clearVideoTasksForScript: (
      state,
      action: PayloadAction<{ scriptId: string }>,
    ) => {
      const { scriptId } = action.payload;

      try {
        const savedTasks = localStorage.getItem("videoTasks");

        if (savedTasks) {
          const allTasks = JSON.parse(savedTasks);

          if (allTasks[scriptId]) {
            delete allTasks[scriptId];
            localStorage.setItem("videoTasks", JSON.stringify(allTasks));
          }
        }

        state.videoTasks = {};
      } catch (error) {
        console.warn("Failed to clear video tasks for script:", error);
      }
    },

    updateSegmentScenes: (
      state,
      action: PayloadAction<{
        segmentName: string;
        scenes: any[];
      }>,
    ) => {
      if (state.storyboard && state.storyboard.segments) {
        const segmentIndex = state.storyboard.segments.findIndex(
          (segment) => segment.name === action.payload.segmentName,
        );

        if (segmentIndex !== -1) {
          state.storyboard.segments[segmentIndex].scenes =
            action.payload.scenes;
        }
      }
    },

    updateSingleSceneInSegment: (
      state,
      action: PayloadAction<{
        segmentName: string;
        sceneNumber: number;
        sceneData: any;
      }>,
    ) => {
      if (state.storyboard && state.storyboard.segments) {
        const segmentIndex = state.storyboard.segments.findIndex(
          (segment) => segment.name === action.payload.segmentName,
        );

        if (segmentIndex !== -1) {
          const segment = state.storyboard.segments[segmentIndex];

          if (segment.scenes && segment.scenes.length > 0) {
            const sceneIndex = segment.scenes.findIndex(
              (scene) => scene.scene_number === action.payload.sceneNumber,
            );

            if (sceneIndex !== -1) {
              segment.scenes[sceneIndex] = {
                ...segment.scenes[sceneIndex],
                ...action.payload.sceneData,
              };
            } else {
              segment.scenes.push({
                scene_number: action.payload.sceneNumber,
                ...action.payload.sceneData,
              });

              segment.scenes.sort((a, b) => a.scene_number - b.scene_number);
            }
          } else {
            segment.scenes = [
              {
                scene_number: action.payload.sceneNumber,
                ...action.payload.sceneData,
              },
            ];
          }
        }
      }
    },

    setFinalVideoUrl: (
      state,
      action: PayloadAction<{ url: string; projectType: ProjectType }>,
    ) => {
      if (action.payload.projectType === "SHORTFILM" && state.storyboard) {
        state.storyboard.video_url = action.payload.url;
      } else {
        state.script!.video_url = action.payload.url;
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
        state.storyboard = null;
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
      })

      // Get Script - ADDED
      .addCase(getScript.pending, (state) => {
        state.isLoading.script = true;
        state.errors.script = null;
      })

      .addCase(getScript.fulfilled, (state, action) => {
        state.isLoading.script = false;
        state.errors.script = null;

        // FIXED: Ensure all characters have isLoading property
        const scriptWithLoadingStates = {
          ...action.payload,
          characters:
            action.payload.characters?.map((char: Character) => ({
              ...char,
              isLoading: char.isLoading ?? false,
            })) || [],
          scenes:
            action.payload.scenes?.map((scene: any) => ({
              ...scene,
              isgeneratingThumbnail: scene.isgeneratingThumbnail ?? false,
              isgeneratingVideo: scene.isgeneratingVideo ?? false,
              isgeneratingAudio: scene.isgeneratingAudio ?? false,
            })) || [],
        };

        state.script = scriptWithLoadingStates;
      })

      .addCase(getScript.rejected, (state, action) => {
        state.isLoading.script = false;
        state.errors.script = action.payload as string;
      })

      // Generate Script - ADDED
      .addCase(generateScript.pending, (state) => {
        state.isLoading.script = true;
        state.errors.script = null;
      })
      .addCase(generateScript.fulfilled, (state, action) => {
        state.isLoading.script = false;
        state.errors.script = null;
        state.script = action.payload;
      })
      .addCase(generateScript.rejected, (state, action) => {
        state.isLoading.script = false;
        state.errors.script = action.payload as string;
      })

      // Optimize Script - ADDED
      .addCase(optimizeScript.pending, (state) => {
        state.isLoading.script = true;
        state.errors.script = null;
      })
      .addCase(optimizeScript.fulfilled, (state, action) => {
        state.isLoading.script = false;
        state.errors.script = null;
        state.script = action.payload;
      })
      .addCase(optimizeScript.rejected, (state, action) => {
        state.isLoading.script = false;
        state.errors.script = action.payload as string;
      })

      // Character thunks
      .addCase(generateCharacterImage.pending, (state, action) => {
        const characterId = action.meta.arg.character.id;

        if (state.errors.characters[characterId]) {
          delete state.errors.characters[characterId];
        }
        state.isLoading.characters = true;

        // Set specific character loading
        if (state.script?.characters) {
          const character = state.script.characters.find(
            (char) => char.id === characterId,
          );

          if (character) {
            character.isLoading = true;
          }
        }
      })
      .addCase(generateCharacterImage.fulfilled, (state, action) => {
        state.isLoading.characters = false;
        const characterId = action.meta.arg.character.id;

        // Remove character from queue
        state.queuedCharacterIds = state.queuedCharacterIds.filter(
          (id) => id !== characterId,
        );

        // Update character in script
        if (state.script?.characters) {
          const index = state.script.characters.findIndex(
            (char) => char.id === characterId,
          );

          if (index !== -1) {
            state.script.characters[index] = action.payload;
          }
        }
      })
      .addCase(generateCharacterImage.rejected, (state, action) => {
        const characterId = action.meta.arg.character.id;

        state.isLoading.characters = false;
        state.errors.characters[characterId] = action.payload as string;

        // Remove character from queue on error
        state.queuedCharacterIds = state.queuedCharacterIds.filter(
          (id) => id !== characterId,
        );

        // Clear character loading
        if (state.script?.characters) {
          const character = state.script.characters.find(
            (char) => char.id === characterId,
          );

          if (character) {
            character.isLoading = false;
          }
        }
      })

      .addCase(generateCharacterImageForFilm.pending, (state, action) => {
        const character = action.meta.arg.character;

        if (state.errors.characters[character.id]) {
          delete state.errors.characters[character.id];
        }

        state.isLoading.characters = true;

        // Set specific character loading for shortfilm characters
        if (state.storyboard?.characters) {
          const char = state.storyboard.characters.find(
            (char) => char.id === character.id,
          );

          if (char) {
            char.isLoading = true;
          }
        }
      })

      .addCase(generateCharacterImageForFilm.fulfilled, (state, action) => {
        state.isLoading.characters = false;
        const character = action.meta.arg.character;

        // Remove character from queue
        state.queuedCharacterIds = state.queuedCharacterIds.filter(
          (id) => id !== character.id,
        );

        // Update character in storyboard
        if (state.storyboard?.characters) {
          const index = state.storyboard.characters.findIndex(
            (char) => char.id === character.id,
          );

          if (index !== -1) {
            // Update the character with the new image URL
            state.storyboard.characters[index] = {
              ...state.storyboard.characters[index],
              image_url: action.payload.image_url,
              isLoading: false,
            };
          }
        }
      })

      .addCase(generateCharacterImageForFilm.rejected, (state, action) => {
        const characterName = action.meta.arg.name;
        const characterId = action.meta.arg.character.id;

        state.isLoading.characters = false;

        // Remove character from queue on error
        state.queuedCharacterIds = state.queuedCharacterIds.filter(
          (id) => id !== characterId,
        );

        // Use character name as key for shortfilm character errors
        const characterKey = characterId;

        state.errors.characters[characterKey] = action.payload as string;

        // Clear character loading for shortfilm characters
        if (state.storyboard?.characters) {
          const character = state.storyboard.characters.find(
            (char) => char.name === characterName,
          );

          if (character) {
            character.isLoading = false;
          }
        }
      })

      // Upload Character Image - ADDED
      .addCase(uploadCharacterImage.pending, (state, action) => {
        const characterId = action.meta.arg.character.id;
        const projectType = action.meta.arg.projectType;

        if (state.errors.characters[characterId]) {
          delete state.errors.characters[characterId];
        }

        state.isLoading.characters = true;

        if (projectType === "TRAILER" && state.script?.characters) {
          const character = state.script.characters.find(
            (char) => char.id === characterId,
          );

          if (character) {
            character.isLoading = true;
          }
        } else if (projectType === "SHORTFILM") {
          if (state.storyboard?.characters) {
            const character = state.storyboard.characters.find(
              (char) => char.id === characterId,
            );

            if (character) {
              character.isLoading = true;
            }
          }
        }
      })
      .addCase(uploadCharacterImage.fulfilled, (state, action) => {
        const projectType = action.meta.arg.projectType;

        state.isLoading.characters = false;

        // Update character with new image URL
        if (
          projectType === "TRAILER" &&
          state.script?.characters &&
          action.payload.image_url
        ) {
          const index = state.script.characters.findIndex(
            (char) => char.id === action.meta.arg.character.id,
          );

          if (index !== -1) {
            state.script.characters[index].image_url = action.payload.image_url;
            state.script.characters[index].isLoading = false;
          }
        } else if (
          projectType === "SHORTFILM" &&
          state.storyboard?.characters &&
          action.payload.image_url
        ) {
          const index = state.storyboard.characters.findIndex(
            (char) => char.id === action.meta.arg.character.id,
          );

          if (index !== -1) {
            state.storyboard.characters[index].image_url =
              action.payload.image_url;
            state.storyboard.characters[index].isLoading = false;
          }
        }
      })
      .addCase(uploadCharacterImage.rejected, (state, action) => {
        const characterId = action.meta.arg.character.id;
        const projectType = action.meta.arg.projectType;

        state.isLoading.characters = false;
        state.errors.characters[characterId] = action.payload as string;

        if (projectType === "TRAILER" && state.script?.characters) {
          const character = state.script.characters.find(
            (char) => char.id === characterId,
          );

          if (character) {
            character.isLoading = false;
          }
        } else {
          if (state.storyboard?.characters) {
            const character = state.storyboard.characters.find(
              (char) => char.id === characterId,
            );

            if (character) {
              character.isLoading = false;
            }
          }
        }
      })

      // Scene thunks
      .addCase(generateSceneThumbnail.pending, (state, action) => {
        const sceneId = action.meta.arg.sceneId;

        state.isLoading.scenes = true;

        if (state.script?.scenes) {
          const scene = state.script.scenes.find(
            (scene) => scene.id === sceneId,
          );

          if (scene) {
            scene.isgeneratingThumbnail = true;
          }
        }
      })
      .addCase(generateSceneThumbnail.fulfilled, (state, action) => {
        state.isLoading.scenes = false;

        // Update scene in script
        if (state.script?.scenes) {
          const index = state.script.scenes.findIndex(
            (scene) => scene.id === action.meta.arg.sceneId,
          );

          if (index !== -1) {
            state.script.scenes[index].thumbnail_url =
              action.payload.thumbnail_url;
            state.script.scenes[index].isgeneratingThumbnail = false;
          }
        }
      })
      .addCase(generateSceneThumbnail.rejected, (state, action) => {
        const sceneId = action.meta.arg.sceneId;

        state.isLoading.scenes = false;
        state.errors.scenes[sceneId] = action.payload as string;

        if (state.script?.scenes) {
          const scene = state.script.scenes.find(
            (scene) => scene.id === sceneId,
          );

          if (scene) {
            scene.isgeneratingThumbnail = false;
          }
        }
      })
      // Generate Poster
      .addCase(generatePoster.pending, (state, action) => {
        const projectId = action.meta.arg;

        state.isLoading.poster = true;
        state.posterGenerationStatus[projectId] = "generating";
        state.errors.project = null;
      })
      .addCase(generatePoster.fulfilled, (state, action) => {
        state.isLoading.poster = false;
        state.errors.project = null;
      })
      .addCase(generatePoster.rejected, (state, action) => {
        const projectId = action.meta.arg;

        addToast({
          title: "Error",
          description: "Something went wrong while generating the poster",
          color: "danger",
        });

        state.isLoading.poster = false;

        if (action.payload !== "timeout") {
          state.isPosterGenerating = false;
          state.posterGenerationStatus[projectId] = "failed";
          state.errors.project = action.payload as string;
        }
      })

      //Generate Scene
      .addCase(generateInitialScenes.pending, (state) => {
        state.isLoading.scenes = true;
      })
      .addCase(generateInitialScenes.fulfilled, (state, action) => {
        state.isLoading.scenes = false;
        if (state.script) {
          state.script.scenes = action.payload;
        }
      })
      .addCase(generateInitialScenes.rejected, (state, action) => {
        state.isLoading.scenes = false;
        state.errors.script = action.payload as string;
      })

      // Poll Poster Status
      .addCase(pollPosterStatus.fulfilled, (state, action) => {
        const { projectId, status } = action.payload;

        if (status === "completed") {
          state.posterGenerationStatus[projectId] = "completed";
          state.isPosterGenerating = false;
        } else if (status === "failed") {
          state.posterGenerationStatus[projectId] = "failed";
          state.isPosterGenerating = false;
        }
      })

      //poll Video status
      .addCase(startVideoStatusCheck.pending, (state, action) => {
        const { sceneId } = action.meta.arg;

        if (state.script?.scenes) {
          const scene = state.script.scenes.find(
            (scene) => scene.id === sceneId,
          );

          if (scene && scene.isgeneratingVideo === undefined) {
            scene.isgeneratingVideo = true;
          }
        }
      })

      .addCase(startVideoStatusCheck.fulfilled, (state, action) => {
        const { sceneId } = action.meta.arg;
      })

      .addCase(startVideoStatusCheck.rejected, (state, action) => {
        const { sceneId, sceneNumber } = action.meta.arg;

        if (state.script?.scenes) {
          const scene = state.script.scenes.find(
            (scene) => scene.id === sceneId,
          );

          if (scene) {
            scene.isgeneratingVideo = false;
          }
        }

        if (state.progress.scenes[sceneId]) {
          delete state.progress.scenes[sceneId];
        }

        state.errors.scenes[sceneId] =
          (action.payload as string) ||
          `Video status check failed for scene ${sceneNumber}`;
      })

      // Generate Scene Prompt - ADDED
      .addCase(generateScenePrompt.pending, (state, action) => {
        const { scene } = action.meta.arg;
        const sceneId = scene.id;

        if (state.errors.scenes[sceneId]) {
          delete state.errors.scenes[sceneId];
        }
      })
      .addCase(generateScenePrompt.fulfilled, (state, action) => {
        const { scene } = action.meta.arg;
      })
      .addCase(generateScenePrompt.rejected, (state, action) => {
        const { scene } = action.meta.arg;
        const sceneId = scene.id;
        const sceneNumber = scene.scene_number;

        const errorMessage =
          (action.payload as string) ||
          `Failed to generate prompt for scene ${sceneNumber}`;

        state.errors.scenes[sceneId] = errorMessage;
        state.progress.scenes[sceneId] = 0;

        if (state.script?.scenes) {
          const sceneToUpdate = state.script.scenes.find(
            (s) => s.id === sceneId,
          );

          if (sceneToUpdate && sceneToUpdate.isgeneratingVideo) {
            sceneToUpdate.isgeneratingVideo = false;
          }
        }
      })

      .addCase(generateVideo.pending, (state, action) => {
        const { sceneId } = action.meta.arg;

        if (state.script?.scenes) {
          const scene = state.script.scenes.find(
            (scene) => scene.id === sceneId,
          );

          if (scene) {
            scene.isgeneratingVideo = true;
            if (state.errors.scenes[sceneId]) {
              delete state.errors.scenes[sceneId];
            }
          }
        }
      })

      .addCase(generateVideo.fulfilled, (state, action) => {
        const { sceneId } = action.meta.arg;
        const { task_id } = action.payload;

        if (state.script?.scenes && task_id) {
          const scene = state.script.scenes.find(
            (scene) => scene.id === sceneId,
          );

          if (scene) {
            state.videoTasks[sceneId] = task_id;

            const scriptId = state.script?.id;

            if (scriptId) {
              try {
                const existingTasks = JSON.parse(
                  localStorage.getItem("videoTasks") || "{}",
                );

                if (!existingTasks[scriptId]) {
                  existingTasks[scriptId] = {};
                }

                existingTasks[scriptId][sceneId] = task_id;
                localStorage.setItem(
                  "videoTasks",
                  JSON.stringify(existingTasks),
                );
              } catch (error) {
                console.warn(
                  "Failed to save video task to localStorage:",
                  error,
                );
              }
            }
          }
        }
      })

      .addCase(generateVideo.rejected, (state, action) => {
        const { sceneId, sceneNumber } = action.meta.arg;

        if (state.script?.scenes) {
          const scene = state.script.scenes.find(
            (scene) => scene.id === sceneId,
          );

          if (scene) {
            scene.isgeneratingVideo = false;
            if (state.progress.scenes[sceneId]) {
              delete state.progress.scenes[sceneId];
            }

            const errorMessage =
              (action.payload as string) ||
              `Failed to start video generation for scene ${sceneNumber}`;

            state.errors.scenes[sceneId] = errorMessage;

            if (state.videoTasks[sceneId]) {
              delete state.videoTasks[sceneId];

              const scriptId = state.script?.id;

              if (scriptId) {
                try {
                  const existingTasks = JSON.parse(
                    localStorage.getItem("videoTasks") || "{}",
                  );

                  if (
                    existingTasks[scriptId] &&
                    existingTasks[scriptId][sceneId]
                  ) {
                    delete existingTasks[scriptId][sceneId];
                    localStorage.setItem(
                      "videoTasks",
                      JSON.stringify(existingTasks),
                    );
                  }
                } catch (error) {
                  console.warn(
                    "Failed to remove video task from localStorage:",
                    error,
                  );
                }
              }
            }
          }
        }
      })

      // Generate Scene with Audio
      .addCase(generateSceneWithAudio.pending, (state, action) => {
        const { scene } = action.meta.arg;

        if (state.script?.scenes) {
          const sceneToUpdate = state.script.scenes.find(
            (s) => s.id === scene.id,
          );

          if (sceneToUpdate) {
            sceneToUpdate.isgeneratingAudio = true;
          }
        }
      })

      .addCase(generateSceneWithAudio.fulfilled, (state, action) => {
        const { scene } = action.meta.arg;

        if (state.script?.scenes) {
          const sceneToUpdate = state.script.scenes.find(
            (s) => s.id === scene.id,
          );

          if (sceneToUpdate) {
            sceneToUpdate.isgeneratingAudio = false;
          }
        }
      })

      .addCase(generateSceneWithAudio.rejected, (state, action) => {
        const { scene } = action.meta.arg;

        if (state.script?.scenes) {
          const sceneToUpdate = state.script.scenes.find(
            (s) => s.id === scene.id,
          );

          if (sceneToUpdate) {
            sceneToUpdate.isgeneratingAudio = false;
          }
        }
      })

      .addCase(modifyScene.fulfilled, (state, action) => {
        const { updatedScript } = action.payload;

        if (state.script?.scenes) {
          state.script = {
            ...state.script,
            ...updatedScript,
          };
        }
      })

      // shortfilm reducers
      .addCase(generateStoryboard.pending, (state) => {
        state.isLoading.storyboard = true;
      })

      .addCase(generateStoryboard.fulfilled, (state, action) => {
        state.storyboard = action.payload.shortfilm;
        state.isLoading.storyboard = false;
      })

      .addCase(generateStoryboard.rejected, (state, action) => {
        state.isLoading.storyboard = false;
        state.errors.storyboard = action.payload as string;
      })
      .addCase(getScenesForSegment.pending, (state, action) => {
        state.isGeneratingStoryboard = true;
      })

      .addCase(getScenesForSegment.fulfilled, (state, action) => {
        if (
          state.storyboard &&
          state.storyboard.segments &&
          action.payload.shortfilm?.segments
        ) {
          state.storyboard.segments = action.payload.shortfilm?.segments;
          state.isGeneratingStoryboard = false;
        }
      })

      .addCase(getScenesForSegment.rejected, (state, action) => {
        state.isGeneratingStoryboard = false;
      })

      // Shortfilm scene generation reducers

      .addCase(generateSceneFrames.pending, (state, action) => {
        state.isLoading.scenes = true;
      })
      .addCase(generateSceneFrames.fulfilled, (state, action) => {
        state.isLoading.scenes = false;
      })
      .addCase(generateSceneFrames.rejected, (state, action) => {
        state.isLoading.scenes = false;
        state.errors.scenes["frames"] = action.payload as string;
      })

      .addCase(generateShortfilmVideoPrompt.pending, (state, action) => {
        state.isLoading.scenes = true;
      })
      .addCase(generateShortfilmVideoPrompt.fulfilled, (state, action) => {
        state.isLoading.scenes = false;
      })
      .addCase(generateShortfilmVideoPrompt.rejected, (state, action) => {
        state.isLoading.scenes = false;
        state.errors.scenes["prompt"] = action.payload as string;
      })

      .addCase(generateShortfilmVideo.pending, (state, action) => {
        const { scene } = action.meta.arg;

        state.isLoading.scenes = true;

        // Mark specific scene as generating
        if (state.storyboard?.segments && scene) {
          state.storyboard.segments.forEach((segment) => {
            const foundScene = segment.scenes.find((s) => s.id === scene.id);

            if (foundScene) {
              foundScene.video_url = null; // Reset video URL during generation
            }
          });
        }
      })
      .addCase(generateShortfilmVideo.fulfilled, (state, action) => {
        const { scene_number } = action.meta.arg;
        const { task_id } = action.payload;

        state.isLoading.scenes = false;

        // Store task ID for polling
        if (task_id) {
          state.videoTasks[`shortfilm_scene_${scene_number}`] = task_id;
        }
      })
      .addCase(generateShortfilmVideo.rejected, (state, action) => {
        const { scene } = action.meta.arg;
        const sceneId = scene?.id;

        state.isLoading.scenes = false;
        if (sceneId) {
          state.errors.scenes[sceneId] = action.payload as string;
        }
      })

      .addCase(generateCompleteShortfilmScene.pending, (state, action) => {
        const { scene } = action.meta.arg;
        const sceneId = scene.id;

        state.isLoading.scenes = true;
        state.progress.scenes[sceneId] = 0;
      })
      .addCase(generateCompleteShortfilmScene.fulfilled, (state, action) => {
        const scene = action.meta.arg.scene;
        const video_task = action.payload.video_task;

        state.isLoading.scenes = false;
        state.progress.scenes[scene.id] = 100;

        // Store video task for polling
        if (video_task.task_id) {
          state.videoTasks[scene.id] = video_task.task_id;
        }
      })
      .addCase(generateCompleteShortfilmScene.rejected, (state, action) => {
        const scene = action.meta.arg.scene;
        const sceneId = scene.id;

        state.isLoading.scenes = false;

        // Handle cancellation differently from errors
        if (action.payload === "cancelled") {
          // For cancelled requests, don't set as failed - just reset to pending
          state.progress.scenes[sceneId] = 0;

          // Clear any existing video tasks
          if (state.shortfilmVideoTasks[sceneId]) {
            delete state.shortfilmVideoTasks[sceneId];
          }

          // Don't set error state for cancelled requests
        } else {
          // Handle actual errors
          state.errors.scenes[sceneId] = action.payload as string;
          state.progress.scenes[sceneId] = 0;
        }
      })

      .addCase(pollShortfilmVideoStatus.fulfilled, (state, action) => {
        const { status, task_id, url } = action.payload;

        const sceneId = Object.keys(state.shortfilmVideoTasks).find(
          (id) => state.shortfilmVideoTasks[id] === task_id,
        );

        if (sceneId && state.storyboard?.segments) {
          for (const segment of state.storyboard.segments) {
            const scene = segment.scenes.find(
              (s) => `${segment.name}_${s.scene_number}` === sceneId,
            );

            if (scene) {
              if (status === "completed" && url) {
                scene.video_url = url;
                (scene as any).isGeneratingVideo = false;

                delete state.shortfilmVideoTasks[sceneId];
              } else if (status === "failed") {
                (scene as any).isGeneratingVideo = false;

                delete state.shortfilmVideoTasks[sceneId];
              }
              break;
            }
          }
        }
      })
      .addCase(pollShortfilmVideoStatus.rejected, (state, action) => {
        addToast({
          color: "danger",
          title: "Oops! Unable to get the video please try again.",
          description: action.payload,
        });
      })

      .addCase(setFinalShortfilmVideo.fulfilled, (state, action) => {
        if (state.storyboard) {
          state.storyboard.video_url = action.payload.video_url;
        }
      })
      .addCase(setFinalTrailerVideo.fulfilled, (state, action) => {
        if (state.script) {
          state.script.video_url = action.meta.arg.video_url;
        }
      });
  },
});

export const {
  setStoryboard,
  clearError,
  setCurrentProject,
  setScript,
  clearScript,
  updateCharacter,
  setCharacterLoading,
  updateScene,
  updateSceneVideo,
  setSceneThumbnailGenerating,
  setSceneVideoGenerating,
  setAssetUrl,
  setProgress,
  setError,
  setProjectError,
  clearErrors,
  updateProjectPoster,
  startPosterPolling,
  stopPosterPolling,
  setPosterGenerationStatus,
  setScenesLoading,
  setAudioLoading,
  setSceneAudioGenerating,
  clearAudioErrors,
  loadAssetsFromStorage,
  clearAssetsForScript,
  setVideoTask,
  clearVideoTask,
  loadVideoTasksFromStorage,
  clearVideoTasksForScript,
  setIsScriptEditing,
  updateSegmentScenes,
  clearStoryboard,
  updateSingleSceneInSegment,
  setShortfilmVideoTask,
  clearShortfilmVideoTask,
  loadShortfilmVideoTasksFromStorage,
  clearShortfilmVideoTasksForShortfilm,
  setShortfilmSceneVideoGenerating,
  setSegmentGeneration,
  setCurrentProjectData,
  updateCurrentProjectData,
  setProjectNotFound,
  clearAbortController,
  setAbortController,
  clearAllAbortControllers,
  setFinalVideoUrl,
  setWebTourActive,
  setHasUnsavedChanges,
  setQueuedCharacterIds,
  addToCharacterQueue,
  removeFromCharacterQueue,
  clearCharacterQueue,
} = projectSlice.actions;

export default projectSlice.reducer;

export const selectAllScenes = createSelector(
  [(state: RootState) => state.project],
  (project) => {
    // Return empty array if no current project
    if (!project.currentProject) {
      return [];
    }

    const projectType = project.currentProject.project_type;

    // For trailer projects
    if (projectType === "TRAILER" && project.script?.scenes) {
      return project.script.scenes.map((scene) => ({
        id: scene.id,
        scene_number: scene.scene_number,
        title: scene.title,
        segment_name: null,
        video_url: scene.video_url,
        thumbnail_url: scene.thumbnail_url,
        type: projectType,
      }));
    }

    // For shortfilm projects
    if (projectType === "SHORTFILM" && project.storyboard?.segments) {
      interface ShortfilmScene {
        id: string;
        scene_number: number;
        title: string;
        segment_name: string | null;
        video_url: string | null;
        thumbnail_url: string | null;
        type: ProjectType;
      }

      const allScenes: ShortfilmScene[] = [];

      project.storyboard.segments.forEach((segment) => {
        if (segment.scenes) {
          segment.scenes.forEach((scene) => {
            allScenes.push({
              id: `${segment.name}_${scene.scene_number}`,
              scene_number: scene.scene_number,
              title: scene.title,
              segment_name: segment.name,
              video_url: scene.video_url,
              thumbnail_url: scene.thumbnail_url ?? null,
              type: projectType,
            });
          });
        }
      });

      // Sort by segment order and scene number
      const segmentOrder = [
        "exposition",
        "rising_action",
        "climax",
        "falling_action",
        "resolution",
      ];

      return allScenes.sort((a, b) => {
        const aSegmentIndex = segmentOrder.indexOf(
          a.segment_name?.toLowerCase() || "",
        );
        const bSegmentIndex = segmentOrder.indexOf(
          b.segment_name?.toLowerCase() || "",
        );

        if (aSegmentIndex !== bSegmentIndex) {
          return aSegmentIndex - bSegmentIndex;
        }

        return a.scene_number - b.scene_number;
      });
    }

    return [];
  },
);
