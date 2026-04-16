import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import Cookies from "js-cookie";

import { setAssetUrl } from "./projectSlice";

import { config } from "@/config";

interface MergeState {
  isLoading: boolean;
  error: string | null;
  currentTaskId: string | null;
  lastMergedVideoUrl: string | null;
  lastAudioVideoUrl: string | null;
}

const initialState: MergeState = {
  isLoading: false,
  error: null,
  currentTaskId: null,
  lastMergedVideoUrl: null,
  lastAudioVideoUrl: null,
};

// Helper function to check status
export const checkStatus = createAsyncThunk<
  string | null,
  { taskId: string; sceneId?: string },
  { rejectValue: string }
>(
  "merge/checkStatus",
  async ({ taskId, sceneId }, { rejectWithValue, dispatch }) => {
    try {
      const token = Cookies.get("token");
      const response = await axios.get(
        `${config.apiUrl}/api/v1/trailer/combine/status/${taskId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.status === 200) {
        if (sceneId) {
          dispatch(
            setAssetUrl({ type: "video", id: sceneId, url: response.data.url }),
          );
        }

        return response.data.url;
      }
      if (response.status === 202) {
        return null; // Still processing
      }
      if (response.status !== 200) {
        throw new Error(response.data.detail || "Status check failed");
      }

      return null;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to check status",
      );
    }
  },
);

export const addAudioToFinalVideo = createAsyncThunk<
  string,
  {
    videoUrl: string;
    audioUrl: string;
    scriptId: string;
    outputFormat: string;
  },
  { rejectValue: string }
>(
  "merge/addAudioToVideoFinalVideo",
  async (
    { videoUrl, audioUrl, scriptId, outputFormat },
    { dispatch, rejectWithValue },
  ) => {
    try {
      const token = Cookies.get("token");
      const response = await axios.post(
        `${config.apiUrl}/api/v1/trailer/combine/add-audio-to-final-video`,
        {
          video_url: videoUrl,
          audio_url: audioUrl,
          trailer_id: scriptId,
          output_format: outputFormat,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.status !== 200 && response.status !== 202) {
        throw new Error(response.data.detail || "Failed to add audio to video");
      }

      if (response.status === 202) {
        // Async processing - poll for completion
        const taskId = response.data.task_id;

        dispatch(setCurrentTaskId(taskId));

        let url: string | null = null;

        while (!url) {
          await new Promise((resolve) => setTimeout(resolve, 2500));

          const statusResult = await dispatch(checkStatus({ taskId }));

          if (checkStatus.fulfilled.match(statusResult)) {
            url = statusResult.payload;
          } else if (checkStatus.rejected.match(statusResult)) {
            throw new Error(statusResult.payload || "Failed to check status");
          }
        }

        dispatch(clearCurrentTaskId());

        return url;
      }

      if (response.status === 200) {
        return response.data.url;
      }

      throw new Error("Unexpected response status");
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to add audio to video",
      );
    }
  },
);

export const mergeVideos = createAsyncThunk<
  string,
  { videoUrls: string[] },
  { rejectValue: string }
>("merge/mergeVideos", async ({ videoUrls }, { dispatch, rejectWithValue }) => {
  try {
    const token = Cookies.get("token");
    const response = await axios.post(
      `${config.apiUrl}/api/v1/trailer/combine/combine-video`,
      {
        video_urls: videoUrls,
        output_format: "mp4",
      },
      { headers: { Authorization: `Bearer ${token}` } },
    );

    if (response.status !== 200 && response.status !== 202) {
      throw new Error(response.data.detail || "Failed to merge videos");
    }

    if (response.status === 202) {
      // Async processing - poll for completion
      const taskId = response.data.task_id;

      dispatch(setCurrentTaskId(taskId));

      let url: string | null = null;

      while (!url) {
        await new Promise((resolve) => setTimeout(resolve, 2500));

        const statusResult = await dispatch(checkStatus({ taskId }));

        if (checkStatus.fulfilled.match(statusResult)) {
          url = statusResult.payload;
        } else if (checkStatus.rejected.match(statusResult)) {
          throw new Error(statusResult.payload || "Failed to check status");
        }
      }

      dispatch(clearCurrentTaskId());

      return url;
    }

    if (response.status === 200) {
      return response.data.url;
    }

    throw new Error("Unexpected response status");
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Failed to merge videos",
    );
  }
});

export const addAudioToVideo = createAsyncThunk<
  string,
  {
    videoUrl: string;
    audioUrl: string;
    scriptId: string;
    outputFormat: string;
    sceneId?: string;
    sceneNumber?: number;
  },
  { rejectValue: string }
>(
  "merge/addAudioToVideo",
  async (
    { videoUrl, audioUrl, scriptId, outputFormat, sceneId, sceneNumber },
    { dispatch, rejectWithValue },
  ) => {
    try {
      const token = Cookies.get("token");
      const response = await axios.post(
        `${config.apiUrl}/api/v1/trailer/combine/add-audio-to-scene`,
        {
          video_url: videoUrl,
          audio_url: audioUrl,
          trailer_id: scriptId,
          output_format: outputFormat,
          scene_number: sceneNumber,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.status !== 200 && response.status !== 202) {
        throw new Error(response.data.detail || "Failed to add audio to video");
      }

      if (response.status === 202) {
        // Async processing - poll for completion
        const taskId = response.data.task_id;

        dispatch(setCurrentTaskId(taskId));

        let url: string | null = null;

        while (!url) {
          await new Promise((resolve) => setTimeout(resolve, 2500));

          const statusResult = await dispatch(checkStatus({ taskId, sceneId }));

          if (checkStatus.fulfilled.match(statusResult)) {
            url = statusResult.payload;
          } else if (checkStatus.rejected.match(statusResult)) {
            throw new Error(statusResult.payload || "Failed to check status");
          }
        }

        dispatch(clearCurrentTaskId());

        return url;
      }

      if (response.status === 200) {
        return response.data.url;
      }

      throw new Error("Unexpected response status");
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to add audio to video",
      );
    }
  },
);

const mergeSlice = createSlice({
  name: "merge",
  initialState,
  reducers: {
    setCurrentTaskId: (state, action: PayloadAction<string | null>) => {
      state.currentTaskId = action.payload;
    },
    clearCurrentTaskId: (state) => {
      state.currentTaskId = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    resetMerge: (state) => {
      state.isLoading = false;
      state.error = null;
      state.currentTaskId = null;
      state.lastMergedVideoUrl = null;
      state.lastAudioVideoUrl = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Add audio to video
      .addCase(addAudioToVideo.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addAudioToVideo.fulfilled, (state, action) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(addAudioToVideo.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Failed to add audio to video";
        state.currentTaskId = null;
      })
      // Merge videos
      .addCase(mergeVideos.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(mergeVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        state.error = null;
        state.lastMergedVideoUrl = action.payload;
      })
      .addCase(mergeVideos.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Failed to merge videos";
        state.currentTaskId = null;
      })
      // Check status
      .addCase(checkStatus.pending, (state) => {
        // Don't set loading for status checks as they're part of polling
      })
      .addCase(checkStatus.fulfilled, (state, action) => {
        // Status check successful - url will be handled by the calling thunk
      })
      .addCase(checkStatus.rejected, (state, action) => {
        state.error = action.payload || "Failed to check status";
        state.currentTaskId = null;
      });
  },
});

export const { setCurrentTaskId, clearCurrentTaskId, clearError, resetMerge } =
  mergeSlice.actions;

export default mergeSlice.reducer;
