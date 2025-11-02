import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import {
  createUntitledProject,
  createProjectWithName,
} from "@/utils/videoProjectStorage";
// Add these interfaces
interface RenderSettings {
  format: "mp4" | "webm";
  quality: "low" | "medium" | "high";
  resolution: "720p" | "1080p" | "4k";
}

interface VideoRenderData {
  lastRenderedProjectHash?: string;
  lastRenderedVideoUrl?: string;
  lastRenderTimestamp?: number;
  outputSettings?: RenderSettings;
}

// Update VideoProject interface
export interface VideoProject {
  id: string;
  name: string;
  isUntitled: boolean;
  createdAt: number;
  updatedAt: number;
  thumbnail?: string;
  renderData?: VideoRenderData;
}

export interface VideoProjectState {
  projects: VideoProject[];
  activeProject: VideoProject | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: VideoProjectState = {
  projects: [],
  activeProject: null,
  isLoading: false,
  error: null,
};

const videoProjectSlice = createSlice({
  name: "videoProject",
  initialState,
  reducers: {
    // Load all projects
    setProjects: (state, action: PayloadAction<VideoProject[]>) => {
      state.projects = action.payload;
    },

    // Set active project
    setActiveProject: (state, action: PayloadAction<VideoProject | null>) => {
      state.activeProject = action.payload;
    },

    // Create new untitled project
    createNewUntitledProject: (state) => {
      const project = createUntitledProject();

      state.projects.push(project);
      state.activeProject = project;
    },

    // Create new project with custom name
    createNewProjectWithName: (
      state,
      action: PayloadAction<string | undefined>,
    ) => {
      const project = createProjectWithName(action.payload);

      state.projects.push(project);
      state.activeProject = project;
    },

    // Update active project
    updateActiveProject: (
      state,
      action: PayloadAction<Partial<VideoProject>>,
    ) => {
      if (state.activeProject) {
        state.activeProject = {
          ...state.activeProject,
          ...action.payload,
          updatedAt: Date.now(),
        };

        // Update in projects list
        const index = state.projects.findIndex(
          (p) => p.id === state.activeProject!.id,
        );

        if (index >= 0) {
          state.projects[index] = state.activeProject;
        }
      }
    },

    // Rename project
    renameProject: (
      state,
      action: PayloadAction<{ projectId: string; name: string }>,
    ) => {
      const { projectId, name } = action.payload;
      const project = state.projects.find((p) => p.id === projectId);

      if (project) {
        project.name = name;
        project.isUntitled = false;
        project.updatedAt = Date.now();

        if (state.activeProject?.id === projectId) {
          state.activeProject.name = name;
          state.activeProject.isUntitled = false;
        }
      }
    },

    // Delete project
    deleteProject: (state, action: PayloadAction<string>) => {
      const projectId = action.payload;

      state.projects = state.projects.filter((p) => p.id !== projectId);

      if (state.activeProject?.id === projectId) {
        state.activeProject = null;
      }
    },

    // Update project thumbnail
    updateProjectThumbnail: (
      state,
      action: PayloadAction<{ projectId: string; thumbnail: string }>,
    ) => {
      const { projectId, thumbnail } = action.payload;
      const project = state.projects.find((p) => p.id === projectId);

      if (project) {
        project.thumbnail = thumbnail;

        if (state.activeProject?.id === projectId) {
          state.activeProject.thumbnail = thumbnail;
        }
      }
    },

    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    clearActiveProject: (state) => {
      state.activeProject = null;
    },

    // Add new reducer to update render data
    updateProjectRenderData: (
      state,
      action: PayloadAction<{
        projectId: string;
        renderData: VideoRenderData;
      }>,
    ) => {
      const { projectId, renderData } = action.payload;
      const project = state.projects.find((p) => p.id === projectId);

      if (project) {
        project.renderData = {
          ...project.renderData,
          ...renderData,
          lastRenderTimestamp: Date.now(),
        };

        if (state.activeProject?.id === projectId) {
          state.activeProject.renderData = project.renderData;
        }
      }
    },

    // Add reducer to clear render data
    clearProjectRenderData: (state, action: PayloadAction<string>) => {
      const projectId = action.payload;
      const project = state.projects.find((p) => p.id === projectId);

      if (project) {
        delete project.renderData;

        if (state.activeProject?.id === projectId) {
          delete state.activeProject.renderData;
        }
      }
    },
  },
});

export const {
  setProjects,
  setActiveProject,
  createNewUntitledProject,
  createNewProjectWithName,
  updateActiveProject,
  renameProject,
  deleteProject,
  updateProjectThumbnail,
  setLoading,
  setError,
  clearActiveProject,
  updateProjectRenderData,
  clearProjectRenderData,
} = videoProjectSlice.actions;

export default videoProjectSlice.reducer;
