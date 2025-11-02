import { createAsyncThunk } from "@reduxjs/toolkit";
import Cookies from "js-cookie";
import axios from "axios";

import { VideoProject } from "../slices/videoProjectSlice";

import { config } from "@/config";

export interface RenderRequest {
  projectId: string;
  projectData?: VideoProject;
  composition: {
    tracks: any[];
    canvasProperties: {
      width: number;
      height: number;
      fps: number;
      durationInFrames: number;
      backgroundColor: string;
    };
  };
  outputSettings: {
    format: "mp4" | "webm" | "gif";
    quality: "low" | "medium" | "high";
    resolution: "720p" | "1080p" | "4k";
  };
}

export interface RenderStatusResponse {
  taskId: string;
  status: "idle" | "queued" | "rendering" | "completed" | "failed";
  progress: number;
  url?: string;
  error?: string;
}

export const startRender = createAsyncThunk(
  "render/start",
  async (renderRequest: RenderRequest, { rejectWithValue }) => {
    try {
      const token = Cookies.get("token");
      const response = await axios.post(`/api/render`, renderRequest, {
        headers: { Authorization: `Bearer ${token}` },
        // timeout: 30000,
      });

      return response.data; // { taskId, estimatedTime, bucketName }
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.error || error.message || "Render failed",
      );
    }
  },
);

export const checkRenderStatus = createAsyncThunk(
  "render/checkStatus",
  async (taskId: string, { rejectWithValue }) => {
    try {
      const token = Cookies.get("token");
      const response = await axios.get(`/api/render?taskId=${taskId}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 15000,
      });

      return response.data as RenderStatusResponse;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.error || error.message || "Status check failed",
      );
    }
  },
);

export const cancelRender = createAsyncThunk(
  "render/cancel",
  async (taskId: string, { rejectWithValue }) => {
    try {
      const token = Cookies.get("token");
      const response = await axios.delete(
        `${config.apiUrl}/api/render?taskId=${taskId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || "Cancel failed");
    }
  },
);
