import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import {
  startRender,
  checkRenderStatus,
  cancelRender,
} from "../services/renderService";

interface RenderState {
  isRendering: boolean;
  currentTaskId: string | null;
  progress: number;
  status:
    | "idle"
    | "queued"
    | "rendering"
    | "completed"
    | "failed"
    | "cancelled";
  renderedVideoUrl: string | null;
  error: string | null;
  estimatedTime: number | null;
  bucketName: string | null;
  renderHistory: Array<{
    taskId: string;
    projectId: string;
    timestamp: number;
    status: string;
    url?: string;
  }>;
}

const initialState: RenderState = {
  isRendering: false,
  currentTaskId: null,
  progress: 0,
  status: "idle",
  renderedVideoUrl: null,
  error: null,
  estimatedTime: null,
  bucketName: null,
  renderHistory: [],
};

const renderSlice = createSlice({
  name: "render",
  initialState,
  reducers: {
    resetRender: (state) => {
      state.isRendering = false;
      state.currentTaskId = null;
      state.progress = 0;
      state.status = "idle";
      state.renderedVideoUrl = null;
      state.error = null;
      state.estimatedTime = null;
      state.bucketName = null;
    },
    updateProgress: (state, action: PayloadAction<number>) => {
      state.progress = Math.max(0, Math.min(100, action.payload));
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.status = "failed";
      state.isRendering = false;
    },
    clearError: (state) => {
      state.error = null;
    },
    addToHistory: (
      state,
      action: PayloadAction<{
        taskId: string;
        projectId: string;
        status: string;
        url?: string;
      }>,
    ) => {
      const historyItem = {
        ...action.payload,
        timestamp: Date.now(),
      };

      state.renderHistory = [historyItem];
    },
  },
  extraReducers: (builder) => {
    builder
      // Start render
      .addCase(startRender.pending, (state) => {
        state.isRendering = true;
        state.status = "queued";
        state.error = null;
        state.progress = 0;
      })
      .addCase(startRender.fulfilled, (state, action) => {
        state.currentTaskId = action.payload.taskId;
        state.estimatedTime = action.payload.estimatedTime;
        state.bucketName = action.payload.bucketName;
        state.status = "rendering";
        state.progress = 5; // Initial progress
      })
      .addCase(startRender.rejected, (state, action) => {
        state.isRendering = false;
        state.status = "failed";
        state.error = action.payload as string;
      })

      // Check status
      .addCase(checkRenderStatus.fulfilled, (state, action) => {
        const { status, progress, url, error } = action.payload;

        state.status = status;
        state.progress = progress || state.progress;

        if (status === "completed") {
          state.isRendering = false;
          state.renderedVideoUrl = url || null;
          state.progress = 100;
        } else if (status === "failed") {
          state.isRendering = false;
          state.error = error || "Render failed";
        }
      })
      .addCase(checkRenderStatus.rejected, (state, action) => {
        state.error = action.payload as string;
      })

      // Cancel render
      .addCase(cancelRender.fulfilled, (state) => {
        state.isRendering = false;
        state.status = "cancelled";
        state.currentTaskId = null;
      })
      .addCase(cancelRender.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const {
  resetRender,
  updateProgress,
  setError,
  clearError,
  addToHistory,
} = renderSlice.actions;
export default renderSlice.reducer;
