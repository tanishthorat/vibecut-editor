import { createAsyncThunk } from "@reduxjs/toolkit";
import Cookies from "js-cookie";
import { addToast } from "@heroui/react";

import axios from "@/utils/axiosInterceptor";
import { config } from "@/config";

export const generateScript = createAsyncThunk(
  "project/generateScript",
  async (
    { projectId, prompt }: { projectId: string; prompt: string },
    { rejectWithValue },
  ) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await axios.post(
        `${config.apiUrl}/api/v1/trailer/script/generate`,
        {
          prompt: prompt,
          project_id: projectId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      return response.data.trailer;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to generate script";

      return rejectWithValue(errorMessage);
    }
  },
);

export const optimizeScript = createAsyncThunk(
  "project/optimizeScript",
  async (
    { projectId, prompt }: { projectId: string; prompt: string },
    { rejectWithValue },
  ) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await axios.post(
        `${config.apiUrl}/api/v1/trailer/script/optimize`,
        {
          project_id: projectId,
          user_script: prompt,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      return response.data.script;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to optimize script";

      return rejectWithValue(errorMessage);
    }
  },
);

export const getScript = createAsyncThunk(
  "project/getScript",
  async (scriptId: string, { rejectWithValue, getState }) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }
      const currentScriptId = scriptId;

      if (!currentScriptId) {
        throw new Error("No script ID provided");
      }

      const response = await axios.get(
        `${config.apiUrl}/api/v1/trailer/${currentScriptId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Cache-Control": "no-cache, no-store, must-revalidate",
            Pragma: "no-cache",
            Expires: "0",
          },
        },
      );

      if (response.status !== 200 && response.status !== 304) {
        throw new Error(response.data.detail);
      }

      return response.data.trailer;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail || error.message || "Failed to get script";

      return rejectWithValue(errorMessage);
    }
  },
);

export interface UpdateSceneData {
  description: string;
  is_title_scene: boolean;
  scene_number: number;
  setting: string;
  sound_effect: string;
  title: string;
  voiceover?: {
    emotion: string;
    text: string;
  };
}

export interface UpdateSceneRequest {
  new_scene: UpdateSceneData;
  scene_number: number;
  trailer_id: string;
}

export const modifyScene = createAsyncThunk(
  "project/updateScene",
  async (
    {
      scriptId,
      sceneNumber,
      sceneData,
    }: {
      scriptId: string;
      sceneNumber: number;
      sceneData: Partial<UpdateSceneData>;
    },
    { rejectWithValue },
  ) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      if (!scriptId) {
        throw new Error("Script ID is required");
      }

      if (!sceneNumber || sceneNumber < 1 || sceneNumber > 11) {
        throw new Error("Scene number must be between 1 and 11");
      }

      if (!sceneData.title?.trim()) {
        throw new Error("Scene title is required");
      }

      if (!sceneData.description?.trim()) {
        throw new Error("Scene description is required");
      }

      if (!sceneData.setting?.trim()) {
        throw new Error("Scene setting is required");
      }

      // Prepare the request payload
      const requestPayload: UpdateSceneRequest = {
        new_scene: {
          description: sceneData.description.trim(),
          is_title_scene: sceneData.is_title_scene || false,
          scene_number: sceneNumber,
          setting: sceneData.setting.trim(),
          sound_effect: sceneData.sound_effect?.trim() || "",
          title: sceneData.title.trim(),
          voiceover: sceneData.voiceover || undefined,
        },
        scene_number: sceneNumber,
        trailer_id: scriptId,
      };

      const response = await axios.patch(
        `${config.apiUrl}/api/v1/trailer/script/update-scene`,
        requestPayload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (response.status !== 200) {
        throw new Error(response.data.detail || "Failed to update scene");
      }

      return {
        updatedScript: response.data.script,
        sceneNumber,
        message: "Scene updated successfully",
      };
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to update scene";

      return rejectWithValue(errorMessage);
    }
  },
);

export const setFinalTrailerVideo = createAsyncThunk(
  "trailer/setFinalTrailerVideo",
  async (
    { trailer_id, video_url }: { trailer_id: string; video_url: string },
    { rejectWithValue, dispatch },
  ) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      if (!trailer_id || trailer_id.trim() === "") {
        throw new Error("Trailer ID is required");
      }

      if (!video_url || video_url.trim() === "") {
        throw new Error("Video URL is required");
      }
      const response = await axios.patch(
        `${config.apiUrl}/api/v1/trailer/${trailer_id}/final-video`,
        {
          final_video_url: video_url,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status !== 200) {
        addToast({
          title: "Error",
          description: "Failed to save final video, please render again.",
          color: "danger",
        });
      }

      return response.data;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to set final video";

      return rejectWithValue(errorMessage);
    }
  },
);
