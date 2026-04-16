import { createAsyncThunk } from "@reduxjs/toolkit";
import Cookies from "js-cookie";
import { addToast } from "@heroui/react";

import {
  clearShortfilmVideoTask,
  setError,
  setProjectError,
  setShortfilmSceneVideoGenerating,
  setShortfilmVideoTask,
  updateSingleSceneInSegment,
} from "../slices/projectSlice";
import { updateSceneStatus } from "../slices/filmGenerationSlice";

import axios from "@/utils/axiosInterceptor";
import { config } from "@/config";
import Character from "@/models/character";
import { store } from "@/store/index";
import { RootState } from "@/store";

export interface StoryboardRequest {
  duration: number;
  project_id: string;
  script: string;
}

// export interface Character {
//   name: string;
//   description: string;
//   role: string;
//   gender: "Male" | "Female" | "Other";
//   image_url: string | null;
// }

export interface FilmScene {
  character: SceneCharacter;
  character_id: string;
  description: string;
  dialogue: { text: string; tone: string };
  scene_number: number;
  video_url: string | null;
  setting: string;
  title: string;
  thumbnail_url?: string;
  id: string;
  // isgeneratingVideo?: boolean;
}

export interface Segment {
  name: string;
  description: string;
  scenes: FilmScene[];
  total_duration: number | null;
  video_url: string | null;
}

export interface Storyboard {
  id: string;
  title: string;
  project_id: string;
  summary: string;
  characters: Character[];
  segments: Segment[];
  video_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Shortfilm {
  id: string;
  project_id: string;
  title: string;
  summary: string;
  characters: Character[];
  segments: Segment[];
}

export interface StoryboardResponse {
  message: string;
  shortfilm_id: string;
  shortfilm: Storyboard;
}

export interface GenerateSegmentRequest {
  project_id: string;
  shortfilm_id: string;
}

export interface SceneCharacter {
  id: string;
  name: string;
  description: string;
  role: string;
  gender: string;
  image_url: string;
}

export interface DetailedScene {
  scene_number: number;
  title: string;
  description: string;
  setting: string;
  character: SceneCharacter;
  character_id: string;
  dialogue: { text: string; tone: string };
  video_url: string | null;
  id: string;
}

export interface GenerateSegmentResponse {
  message: string;
  status: string;
  task_id: string;
  detail?: string;
}

export interface CharacterImageResponse {
  message: string;
  character_name: string;
  image_url: string;
  prompt: string;
  project_id: string;
  shortfilm_id: string;
}

export interface SettingImageRequest {
  setting_description: string;
}

export interface SettingImageResponse {
  message: string;
  task_status: string;
  image_url: string;
}

export interface FramesRequest {
  scene_number: number;
  segment_name: string;
  shortfilm_id: string;
}

export interface Frame {
  message: string;
  description: string;
  image_url: string;
}

export interface FramesResponse {
  message: string;
  description: string;
  image_url: string;
}

export interface VideoPromptRequest {
  scene_description: string;
  start_frame_description: string;
}

export interface VideoPromptResponse {
  message: string;
  prompt: string;
  negative_prompt: string;
}

export interface ShortfilmVideoRequest {
  shortfilm_id: string;
  segment_name: string;
  scene_number: number;
  scene?: FilmScene;
  prompt: string;
  negative_prompt: string;
  start_image_url: string;
}

export interface ShortfilmVideoResponse {
  task_id: string;
  status: string;
  message: string;
  url?: string;
}

// Add the dialogue generation interface
export interface DialogueGenerationRequest {
  scene_number: number;
  segment_name: string;
  shortfilm_id: string;
  text: string;
  video_url: string;
  voice: string;
}

export interface DialogueGenerationResponse {
  message: string;
  url: string;
  shortfilm_id: string;
  segment_name: string;
  scene_number: number;
}

export const generateStoryboard = createAsyncThunk<
  StoryboardResponse,
  StoryboardRequest,
  { rejectValue: string }
>(
  "project/generateStoryboard",
  async (
    { duration, project_id, script }: StoryboardRequest,
    { rejectWithValue },
  ) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      // Validate required fields
      if (!script || script.trim() === "") {
        throw new Error("Script content is required");
      }

      if (!project_id || project_id.trim() === "") {
        throw new Error("Project ID is required");
      }

      if (!duration || duration <= 0) {
        throw new Error("Duration must be greater than 0");
      }

      const requestBody: StoryboardRequest = {
        duration,
        project_id,
        script: script.trim(),
      };

      const response = await axios.post(
        `${config.apiUrl}/api/v1/shortfilm/storyboard/create`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (response.status !== 200) {
        throw new Error(response.data?.detail || "Failed to create storyboard");
      }

      return response.data as StoryboardResponse;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to generate storyboard";

      return rejectWithValue(errorMessage);
    }
  },
);

export interface SegmentStatusResponse {
  status: "processing" | "completed" | "failed";
  message: string;
  task_id?: string;
  shortfilm?: {
    id: string;
    title: string;
    segments: Segment[];
  };
  error?: string;
}

// Poll segment generation status
export const pollSegmentGenerationStatus = createAsyncThunk<
  SegmentStatusResponse,
  { taskId: string },
  { rejectValue: string }
>("shortfilm/pollSegmentStatus", async ({ taskId }, { rejectWithValue }) => {
  try {
    const token = Cookies.get("token");

    if (!token) {
      throw new Error("No authentication token found");
    }

    if (!taskId || taskId.trim() === "") {
      throw new Error("Task ID is required");
    }

    const response = await axios.get(
      `${config.apiUrl}/api/v1/shortfilm/segment/status/${taskId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (response.status !== 200 && response.status !== 202) {
      throw new Error(
        response.data?.detail || "Failed to get segment generation status",
      );
    }

    return response.data as SegmentStatusResponse;
  } catch (error: any) {
    const errorMessage =
      error.response?.data?.detail ||
      error.message ||
      "Failed to poll segment generation status";

    return rejectWithValue(errorMessage);
  }
});

// Reusable polling function for segment generation
export const waitForSegmentGeneration = createAsyncThunk<
  SegmentStatusResponse,
  { taskId: string; shortfilmId: string },
  { rejectValue: string }
>(
  "shortfilm/waitForSegmentGeneration",
  async ({ taskId, shortfilmId }, { dispatch, rejectWithValue }) => {
    const POLL_INTERVAL = 5000; // 5 seconds
    const MAX_ATTEMPTS = 600; // 50 minutes max (600 * 5 seconds)
    let attempts = 0;

    return new Promise((resolve, reject) => {
      const poll = async (): Promise<void> => {
        attempts++;

        try {
          const result = await dispatch(
            pollSegmentGenerationStatus({ taskId }),
          );

          if (pollSegmentGenerationStatus.fulfilled.match(result)) {
            const response = result.payload;

            if (response.status === "completed") {
              resolve(response);

              return;
            } else if (response.status === "failed") {
              dispatch(
                setProjectError({
                  type: "storyboard",
                  error: response.error || "Segment generation failed",
                  id: shortfilmId,
                }),
              );
              reject(new Error(response.error || "Segment generation failed"));

              return;
            } else if (response.status === "processing") {
              if (attempts < MAX_ATTEMPTS) {
                setTimeout(poll, POLL_INTERVAL);
              } else {
                dispatch(
                  setProjectError({
                    type: "storyboard",
                    error: "Segment generation timed out after 50 minutes",
                    id: shortfilmId,
                  }),
                );
                reject(new Error("Segment generation timed out"));

                return;
              }
            }
          } else {
            if (attempts < MAX_ATTEMPTS) {
              setTimeout(poll, POLL_INTERVAL);
            } else {
              dispatch(
                setProjectError({
                  type: "storyboard",
                  error: "Failed to check segment generation status",
                  id: shortfilmId,
                }),
              );
              reject(new Error("Failed to check segment generation status"));

              return;
            }
          }
        } catch (error: any) {
          if (attempts < MAX_ATTEMPTS) {
            setTimeout(poll, POLL_INTERVAL);
          } else {
            dispatch(
              setProjectError({
                type: "storyboard",
                error: "Failed to check segment generation status",
                id: shortfilmId,
              }),
            );
            reject(error);

            return;
          }
        }
      };

      poll();
    });
  },
);

export const getShortfilm = createAsyncThunk(
  "project/getShortfilm",
  async ({ shortfilmId }: { shortfilmId: string }, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${config.apiUrl}/api/v1/shortfilm/${shortfilmId}`,
        {
          headers: {
            Authorization: `Bearer ${Cookies.get("token")}`,
          },
        },
      );

      if (response.status !== 200) {
        throw new Error(response.data?.detail || "Failed to fetch short film");
      }

      return response.data;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to fetch short film";

      return rejectWithValue(errorMessage);
    }
  },
);

export const getScenesForSegment = createAsyncThunk<
  SegmentStatusResponse,
  GenerateSegmentRequest,
  { rejectValue: string }
>(
  "shortfilm/generateSegmentScenes",
  async (
    { project_id, shortfilm_id }: GenerateSegmentRequest,
    { rejectWithValue, dispatch },
  ) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      // Validate required fields
      if (!project_id || project_id.trim() === "") {
        throw new Error("Project ID is required");
      }

      if (!shortfilm_id || shortfilm_id.trim() === "") {
        throw new Error("Shortfilm ID is required");
      }

      const requestBody: GenerateSegmentRequest = {
        project_id: project_id.trim(),
        shortfilm_id: shortfilm_id.trim(),
      };

      // Step 1: Initiate segment generation
      const response = await axios.post(
        `${config.apiUrl}/api/v1/shortfilm/segment/generate`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          timeout: 300000,
        },
      );

      if (response.status !== 200 && response.status !== 202) {
        dispatch(
          setProjectError({
            type: "storyboard",
            error:
              "Failed to generate segment scenes, please Try again or contact support.",
            id: shortfilm_id,
          }),
        );
        throw new Error(
          response.data?.detail || "Failed to generate segment scenes",
        );
      }

      const initialResponse = response.data as GenerateSegmentResponse;

      // Step 2: If we got a task_id, wait for completion
      if (initialResponse.task_id) {
        const completedResult = await dispatch(
          waitForSegmentGeneration({
            taskId: initialResponse.task_id,
            shortfilmId: shortfilm_id,
          }),
        );

        if (waitForSegmentGeneration.fulfilled.match(completedResult)) {
          return completedResult.payload;
        } else {
          dispatch(
            setProjectError({
              type: "storyboard",
              error:
                "Failed to generate segment scenes, please Try again or contact support.",
              id: shortfilm_id,
            }),
          );
          throw new Error(
            completedResult.payload || "Failed to complete segment generation",
          );
        }
      }

      return response.data as SegmentStatusResponse;
    } catch (error: any) {
      dispatch(
        setProjectError({
          type: "storyboard",
          error:
            "Failed to generate segment scenes, please Try again or contact support.",
          id: shortfilm_id,
        }),
      );
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to generate segment scenes";

      return rejectWithValue(errorMessage);
    }
  },
);

export const generateCharacterImageForFilm = createAsyncThunk(
  "shortfilm/generateCharacterImage",
  async (
    {
      characterType,
      name,
      projectId,
      shortfilmId,
    }: {
      characterType: string;
      name: string;
      projectId: string;
      shortfilmId: string;
      character: Character;
    },
    { rejectWithValue },
  ) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      // Validate required fields
      if (!characterType || characterType.trim() === "") {
        throw new Error("Character type is required");
      }

      if (!name || name.trim() === "") {
        throw new Error("Character name is required");
      }

      if (!projectId || projectId.trim() === "") {
        throw new Error("Project ID is required");
      }

      if (!shortfilmId || shortfilmId.trim() === "") {
        throw new Error("Shortfilm ID is required");
      }

      // Step 1: Generate character prompt

      const promptResponse = await axios.post(
        `${config.apiUrl}/api/v1/shortfilm/character/prompt`,
        {
          character_type: characterType.toLowerCase().includes("main")
            ? "main"
            : "supporting",
          name: name.trim(),
          project_id: projectId.trim(),
          shortfilm_id: shortfilmId.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (promptResponse.status !== 200) {
        throw new Error(
          promptResponse.data?.detail || "Failed to generate character prompt",
        );
      }

      const { prompt } = promptResponse.data;

      if (!prompt) {
        throw new Error("No prompt received from prompt generation");
      }

      // Step 2: Generate character image using the prompt

      const imageResponse = await axios.post(
        `${config.apiUrl}/api/v1/shortfilm/character/generate`,
        {
          prompt: prompt,
          project_id: projectId.trim(),
          shortfilm_id: shortfilmId.trim(),
          character_name: name.trim(), // Include character name for reference
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (imageResponse.status !== 200) {
        throw new Error(
          imageResponse.data?.detail || "Failed to generate character image",
        );
      }

      return {
        ...imageResponse.data,
        character_name: name,
        character_type: characterType,
        prompt: prompt,
      };
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to generate character image";

      return rejectWithValue(errorMessage);
    }
  },
);

export const validateStoryboardRequest = (
  data: Partial<StoryboardRequest>,
): string[] => {
  const errors: string[] = [];

  if (!data.script || data.script.trim() === "") {
    errors.push("Script content is required");
  }

  if (!data.project_id || data.project_id.trim() === "") {
    errors.push("Project ID is required");
  }

  if (!data.duration || data.duration <= 0) {
    errors.push("Duration must be greater than 0");
  }

  if (data.duration && (data.duration < 10 || data.duration > 30)) {
    errors.push("Duration should be between 10-30 minutes for short films");
  }

  return errors;
};

// Step 2: Generate Scene Frames
export const generateSceneFrames = createAsyncThunk<
  FramesResponse,
  FramesRequest & { scene: FilmScene; signal?: AbortSignal },
  { rejectValue: string }
>(
  "shortfilm/generateSceneFrames",
  async (
    { scene, segment_name, shortfilm_id, signal },
    { rejectWithValue },
  ) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const requestBody: FramesRequest = {
        scene_number: scene.scene_number,
        segment_name: segment_name.toLowerCase(),
        shortfilm_id: shortfilm_id,
      };

      const response = await axios.post(
        `${config.apiUrl}/api/v1/shortfilm/frames/generate`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          signal,
        },
      );

      if (response.status !== 200) {
        throw new Error(
          response.data?.detail || "Failed to generate scene frames",
        );
      }

      return response.data as FramesResponse;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to generate scene frames";

      return rejectWithValue(errorMessage);
    }
  },
);

// Step 3: Generate Video Prompt
export const generateShortfilmVideoPrompt = createAsyncThunk<
  VideoPromptResponse,
  VideoPromptRequest & { signal?: AbortSignal },
  { rejectValue: string }
>(
  "shortfilm/generateVideoPrompt",
  async (
    { scene_description, start_frame_description, signal },
    { rejectWithValue },
  ) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      // Validate required fields
      if (!scene_description || scene_description.trim() === "") {
        throw new Error("Scene description is required");
      }

      if (!start_frame_description || start_frame_description.trim() === "") {
        throw new Error("Start frame description is required");
      }

      const requestBody: VideoPromptRequest = {
        scene_description: scene_description.trim(),
        start_frame_description: start_frame_description.trim(),
      };

      const response = await axios.post(
        `${config.apiUrl}/api/v1/shortfilm/video/prompt`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          signal,
        },
      );

      if (response.status !== 200) {
        throw new Error(
          response.data?.detail || "Failed to generate video prompt",
        );
      }

      return response.data as VideoPromptResponse;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to generate video prompt";

      return rejectWithValue(errorMessage);
    }
  },
);

// Step 4: Generate Video
export const generateShortfilmVideo = createAsyncThunk<
  ShortfilmVideoResponse,
  ShortfilmVideoRequest & { signal?: AbortSignal },
  { rejectValue: string }
>(
  "shortfilm/generateVideo",
  async (
    {
      shortfilm_id,
      segment_name,
      scene_number,
      prompt,
      negative_prompt,
      start_image_url,
      signal,
    },
    { rejectWithValue },
  ) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      // Validate required fields
      if (!shortfilm_id || shortfilm_id.trim() === "") {
        throw new Error("Shortfilm ID is required");
      }

      if (!segment_name || segment_name.trim() === "") {
        throw new Error("Segment name is required");
      }

      if (!scene_number || scene_number < 1) {
        throw new Error("Valid scene number is required");
      }

      if (!prompt || prompt.trim() === "") {
        throw new Error("Video prompt is required");
      }

      if (!negative_prompt || negative_prompt.trim() === "") {
        throw new Error("Negative prompt is required");
      }

      if (!start_image_url || start_image_url.trim() === "") {
        throw new Error("Start image URL is required");
      }

      // Validate segment name
      const validSegments = [
        "exposition",
        "rising_action",
        "climax",
        "falling_action",
        "resolution",
      ];

      if (!validSegments.includes(segment_name.toLowerCase())) {
        throw new Error(
          `Invalid segment name. Must be one of: ${validSegments.join(", ")}`,
        );
      }

      const requestBody: ShortfilmVideoRequest = {
        shortfilm_id: shortfilm_id.trim(),
        segment_name: segment_name.toLowerCase(),
        scene_number,
        prompt: prompt.trim(),
        negative_prompt: negative_prompt.trim(),
        start_image_url: start_image_url.trim(),
      };

      const response = await axios.post(
        `${config.apiUrl}/api/v1/shortfilm/video/generate`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          signal,
          timeout: 300000, // 5 minutes timeout
        },
      );

      if (response.status !== 200 && response.status !== 202) {
        throw new Error(
          response.data?.detail || "Failed to generate shortfilm video",
        );
      }

      return response.data as ShortfilmVideoResponse;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to generate shortfilm video";

      return rejectWithValue(errorMessage);
    }
  },
);

// Step 5: Generate Dialogue Audio
export const generateSceneDialogue = createAsyncThunk<
  DialogueGenerationResponse,
  DialogueGenerationRequest & { scene: FilmScene; signal?: AbortSignal },
  { rejectValue: string }
>(
  "shortfilm/generateDialogue",
  async (
    {
      scene_number,
      segment_name,
      shortfilm_id,
      text,
      video_url,
      voice,
      scene,
      signal,
    },
    { rejectWithValue },
  ) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      // Validate required fields
      if (!shortfilm_id || shortfilm_id.trim() === "") {
        throw new Error("Shortfilm ID is required");
      }

      if (!segment_name || segment_name.trim() === "") {
        throw new Error("Segment name is required");
      }

      if (!scene_number || scene_number < 1) {
        throw new Error("Valid scene number is required");
      }

      if (!text || text.trim() === "") {
        throw new Error("Dialogue text is required");
      }

      if (!video_url || video_url.trim() === "") {
        throw new Error("Video URL is required");
      }

      // Smart voice selection - use character info if available
      let selectedVoice = voice || "charlotte";
      const character = scene.character;

      if (character) {
        selectedVoice = selectVoiceForCharacter(character);
        // console.log(
        //   `🎤 Selected voice "${selectedVoice}" for character "${character.name}" (${character.gender}, ${character.role})`,
        // );
      }

      if (!selectedVoice || selectedVoice.trim() === "") {
        selectedVoice = "charlotte";
      }

      // Validate segment name
      const validSegments = [
        "exposition",
        "rising_action",
        "climax",
        "falling_action",
        "resolution",
      ];

      if (!validSegments.includes(segment_name.toLowerCase())) {
        throw new Error(
          `Invalid segment name. Must be one of: ${validSegments.join(", ")}`,
        );
      }

      const requestBody: DialogueGenerationRequest = {
        scene_number,
        segment_name: segment_name.toLowerCase(),
        shortfilm_id: shortfilm_id.trim(),
        text: text.trim(),
        video_url: video_url.trim(),
        voice: selectedVoice.trim(),
      };

      const response = await axios.post(
        `${config.apiUrl}/api/v1/shortfilm/dialogue/generate`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          signal,
          timeout: 300000, // 5 minutes timeout
        },
      );

      if (response.status !== 200) {
        throw new Error(
          response.data?.detail || "Failed to generate scene dialogue",
        );
      }

      return response.data as DialogueGenerationResponse;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to generate scene dialogue";

      return rejectWithValue(errorMessage);
    }
  },
);

// Comprehensive scene generation that combines all steps
// Update the generateCompleteShortfilmScene in shortfilmService.ts
export const generateCompleteShortfilmScene = createAsyncThunk<
  {
    scene_number: number;
    frames: FramesResponse;
    video_prompt: VideoPromptResponse;
    video_task: ShortfilmVideoResponse;
    dialogue?: DialogueGenerationResponse;
  },
  {
    shortfilm_id: string;
    segment_name: string;
    scene: FilmScene;
    voice?: string;
    signal?: AbortSignal;
  },
  { rejectValue: string }
>(
  "shortfilm/generateCompleteScene",
  async (
    { shortfilm_id, segment_name, scene, voice = "charlotte", signal },
    { dispatch, rejectWithValue },
  ) => {
    try {
      // Check if cancelled before starting
      if (signal?.aborted) {
        return rejectWithValue("cancelled");
      }

      // Set scene as generating
      const currentState = store.getState() as RootState;
      const sceneId = scene.id;
      const sceneKey = scene.id;
      const { description, scene_number, setting, character, dialogue } = scene;
      const scene_description = description;

      dispatch(
        setShortfilmSceneVideoGenerating({
          sceneId,
          generating: true,
          segmentName: segment_name,
          sceneNumber: scene_number,
        }),
      );

      // Step 1: Generate Scene Frames
      const framesResult = await dispatch(
        generateSceneFrames({
          scene_number,
          segment_name,
          shortfilm_id,
          scene,
          signal,
        }),
      );

      if (signal?.aborted) {
        return rejectWithValue("cancelled");
      }

      if (generateSceneFrames.rejected.match(framesResult)) {
        const errorMessage =
          framesResult.payload || "Failed to generate scene frames";

        dispatch(
          setError({
            id: sceneId,
            type: "scenes",
            error: errorMessage,
          }),
        );

        dispatch(
          updateSceneStatus({
            sceneKey,
            status: {
              status: "failed",
              progress: 0,
            },
          }),
        );

        throw new Error(errorMessage);
      }

      const frames = framesResult.payload;

      // Step 2: Generate Video Prompt
      const promptResult = await dispatch(
        generateShortfilmVideoPrompt({
          scene_description,
          start_frame_description: frames.image_url,
          signal,
        }),
      );

      if (signal?.aborted) {
        return rejectWithValue("cancelled");
      }

      if (generateShortfilmVideoPrompt.rejected.match(promptResult)) {
        const errorMessage =
          promptResult.payload || "Failed to generate video prompt";

        dispatch(
          setError({
            id: sceneId,
            type: "scenes",
            error: errorMessage,
          }),
        );

        dispatch(
          updateSceneStatus({
            sceneKey,
            status: {
              status: "failed",
              progress: 0,
            },
          }),
        );

        throw new Error(errorMessage);
      }

      const videoPrompt = promptResult.payload;

      // Step 3: Generate Video
      const videoResult = await dispatch(
        generateShortfilmVideo({
          shortfilm_id,
          segment_name,
          scene_number,
          scene,
          prompt: videoPrompt.prompt,
          negative_prompt: videoPrompt.negative_prompt,
          start_image_url: frames.image_url,
          signal,
        }),
      );

      if (signal?.aborted) {
        return rejectWithValue("cancelled");
      }

      if (generateShortfilmVideo.rejected.match(videoResult)) {
        const errorMessage = videoResult.payload || "Failed to generate video";

        dispatch(
          setError({
            id: sceneId,
            type: "scenes",
            error: errorMessage,
          }),
        );

        dispatch(
          updateSceneStatus({
            sceneKey,
            status: {
              status: "failed",
              progress: 0,
            },
          }),
        );

        throw new Error(errorMessage);
      }

      const videoTask = videoResult.payload;
      let dialogueResponse: DialogueGenerationResponse | undefined;

      // Check if we got immediate video URL or need to poll
      if (videoTask.status === "completed" && videoTask.url) {
        if (dialogue && dialogue.text.trim() !== "") {
          try {
            const dialogueResult = await dispatch(
              generateSceneDialogue({
                scene_number,
                segment_name,
                shortfilm_id,
                text: dialogue.text,
                video_url: videoTask.url,
                scene: scene,
                voice,
                signal,
              }),
            );

            if (generateSceneDialogue.fulfilled.match(dialogueResult)) {
              dialogueResponse = dialogueResult.payload;

              // Update scene with final video URL (with dialogue)
              dispatch(
                updateSingleSceneInSegment({
                  segmentName: segment_name,
                  sceneNumber: scene_number,
                  sceneData: { video_url: dialogueResponse.url },
                }),
              );
            } else {
              dispatch(
                updateSingleSceneInSegment({
                  segmentName: segment_name,
                  sceneNumber: scene_number,
                  sceneData: { video_url: videoTask.url },
                }),
              );
            }
          } catch {
            dispatch(
              updateSingleSceneInSegment({
                segmentName: segment_name,
                sceneNumber: scene_number,
                sceneData: { video_url: videoTask.url },
              }),
            );
          }
        } else {
          dispatch(
            updateSingleSceneInSegment({
              segmentName: segment_name,
              sceneNumber: scene_number,
              sceneData: { video_url: videoTask.url },
            }),
          );
        }

        // Mark as completed
        dispatch(
          updateSceneStatus({
            sceneKey,
            status: {
              status: "completed",
              progress: 100,
            },
          }),
        );

        dispatch(
          setShortfilmSceneVideoGenerating({
            sceneId,
            generating: false,
            segmentName: segment_name,
            sceneNumber: scene.scene_number,
          }),
        );
      } else if (videoTask.status === "processing" && videoTask.task_id) {
        dispatch(
          setShortfilmVideoTask({
            sceneId: sceneId,
            taskId: videoTask.task_id,
          }),
        );

        // Start polling immediately - dialogue will be handled in the polling function
        dispatch(
          startShortfilmVideoStatusCheck({
            taskId: videoTask.task_id,
            sceneId: sceneId,
            segmentName: segment_name,
            sceneNumber: scene_number,
            shortfilm_id: shortfilm_id,
            dialogue: dialogue ? dialogue.text : "",
            scene,
            voice,
          }),
        );
      }

      return {
        scene_number,
        frames,
        video_prompt: videoPrompt,
        video_task: videoTask,
        dialogue: dialogueResponse,
      };
    } catch (error: any) {
      // Handle cancellation specifically
      if (error.message === "cancelled" || signal?.aborted) {
        return rejectWithValue("cancelled");
      }

      // Clear generating status on error
      dispatch(
        setShortfilmSceneVideoGenerating({
          sceneId: scene.id,
          generating: false,
          segmentName: segment_name,
          sceneNumber: scene.scene_number,
        }),
      );

      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to generate complete scene";

      return rejectWithValue(errorMessage);
    }
  },
);

// Add polling management thunk
export const startShortfilmVideoStatusCheck = createAsyncThunk<
  void,
  {
    taskId: string;
    sceneId: string;
    segmentName: string;
    sceneNumber: number;
    shortfilm_id: string;
    scene: FilmScene;
    dialogue?: string;
    voice?: string;
  },
  { rejectValue: string }
>(
  "shortfilm/startVideoStatusCheck",
  async (
    {
      taskId,
      sceneId,
      segmentName,
      sceneNumber,
      dialogue = "",
      voice = "charlotte",
      shortfilm_id,
      scene,
    },
    { dispatch },
  ) => {
    const POLL_INTERVAL = 10000; // 10 seconds
    const MAX_ATTEMPTS = 360; // 1 hour max (360 * 10 seconds)
    let attempts = 0;

    const poll = async (): Promise<void> => {
      attempts++;

      try {
        const result = await dispatch(pollShortfilmVideoStatus({ taskId }));

        if (pollShortfilmVideoStatus.fulfilled.match(result)) {
          const { status, url } = result.payload;

          if (status === "completed" && url) {
            let finalVideoUrl = url;

            if (dialogue && dialogue.trim() !== "") {
              try {
                dispatch(
                  updateSceneStatus({
                    sceneKey: sceneId,
                    status: {
                      status: "processing",
                      progress: 90, // Almost done, just dialogue left
                    },
                  }),
                );

                const dialogueResult = await dispatch(
                  generateSceneDialogue({
                    scene_number: sceneNumber,
                    segment_name: segmentName,
                    shortfilm_id: shortfilm_id,
                    text: dialogue,
                    video_url: url,
                    scene,
                    voice,
                  }),
                );

                if (generateSceneDialogue.fulfilled.match(dialogueResult)) {
                  finalVideoUrl = dialogueResult.payload.url;
                }
              } catch {}
            }

            // Update scene with final video URL
            dispatch(
              updateSceneStatus({
                sceneKey: sceneId,
                status: {
                  status: "completed",
                  progress: 100,
                },
              }),
            );

            dispatch(
              updateSingleSceneInSegment({
                segmentName,
                sceneNumber,
                sceneData: { video_url: finalVideoUrl },
              }),
            );

            // Update scene status to completed
            // Use the same scene key format as in useProject.ts: ${scene.title}_${scene.scene_number}
            // We need to get the scene title from the storyboard
            const currentState = store.getState() as RootState;
            const storyboard = currentState.project.storyboard;
            const foundScene = storyboard?.segments
              ?.find((seg: any) => seg.name === segmentName)
              ?.scenes?.find((s: any) => s.scene_number === sceneNumber);

            if (foundScene) {
              const sceneKey = `${foundScene.title}_${sceneNumber}`;

              dispatch(
                updateSceneStatus({
                  sceneKey,
                  status: {
                    status: "completed",
                    progress: 100,
                  },
                }),
              );
            }

            // Clear generating status and task
            dispatch(
              setShortfilmSceneVideoGenerating({
                sceneId,
                generating: false,
                segmentName,
                sceneNumber,
              }),
            );

            dispatch(clearShortfilmVideoTask({ sceneId }));

            return; // Stop polling
          } else if (status === "failed") {
            // Clear generating status and task
            dispatch(
              updateSceneStatus({
                sceneKey: sceneId,
                status: {
                  status: "failed",
                  progress: 100,
                  error: "Video generation failed",
                },
              }),
            );
            dispatch(
              setShortfilmSceneVideoGenerating({
                sceneId,
                generating: false,
                segmentName,
                sceneNumber,
              }),
            );

            dispatch(clearShortfilmVideoTask({ sceneId }));

            return; // Stop polling
          } else if (status === "processing") {
            // Continue polling if not max attempts
            if (attempts < MAX_ATTEMPTS) {
              setTimeout(poll, POLL_INTERVAL);
            } else {
              // Max attempts reached
              dispatch(
                setShortfilmSceneVideoGenerating({
                  sceneId,
                  generating: false,
                  segmentName,
                  sceneNumber,
                }),
              );

              dispatch(clearShortfilmVideoTask({ sceneId }));
            }
          }
        } else {
          // Polling request failed, retry if not max attempts
          if (attempts < MAX_ATTEMPTS) {
            setTimeout(poll, POLL_INTERVAL);
          } else {
            dispatch(
              setShortfilmSceneVideoGenerating({
                sceneId,
                generating: false,
                segmentName,
                sceneNumber,
              }),
            );

            dispatch(clearShortfilmVideoTask({ sceneId }));
          }
        }
      } catch {
        if (attempts < MAX_ATTEMPTS) {
          setTimeout(poll, POLL_INTERVAL);
        } else {
          dispatch(
            setShortfilmSceneVideoGenerating({
              sceneId,
              generating: false,
              segmentName,
              sceneNumber,
            }),
          );

          dispatch(clearShortfilmVideoTask({ sceneId }));
        }
      }
    };

    // Start polling immediately
    setTimeout(poll, 1000); // Start after 1 second
  },
);

interface SegmentResponse {
  segment: {
    name: string;
    description: string;
    scenes: DetailedScene[];
  };
  message: string;
}

// Add this new AsyncThunk to shortfilmService.ts first
export const getSegmentData = createAsyncThunk<
  SegmentResponse,
  { shortfilm_id: string; segment_name: string },
  { rejectValue: string }
>(
  "shortfilm/getSegmentData",
  async ({ shortfilm_id, segment_name }, { rejectWithValue }) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await axios.get(
        `${config.apiUrl}/api/v1/shortfilm/segment/${shortfilm_id}/${segment_name}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status !== 200) {
        throw new Error(
          response.data?.detail || "Failed to fetch segment data",
        );
      }

      return response.data as SegmentResponse;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to fetch segment data";

      return rejectWithValue(errorMessage);
    }
  },
);

export interface ShortfilmVideoStatusResponse {
  status: "processing" | "completed" | "failed";
  message: string;
  task_id: string;
  url?: string;
  error?: string;
}

// Polling service for shortfilm video status
export const pollShortfilmVideoStatus = createAsyncThunk<
  ShortfilmVideoStatusResponse,
  { taskId: string },
  { rejectValue: string }
>("shortfilm/pollVideoStatus", async ({ taskId }, { rejectWithValue }) => {
  try {
    const token = Cookies.get("token");

    if (!token) {
      throw new Error("No authentication token found");
    }

    if (!taskId || taskId.trim() === "") {
      throw new Error("Task ID is required");
    }

    const response = await axios.get(
      `${config.apiUrl}/api/v1/shortfilm/video/status/${taskId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (response.status !== 200 && response.status !== 202) {
      throw new Error(response.data?.detail || "Failed to get video status");
    }

    return response.data as ShortfilmVideoStatusResponse;
  } catch (error: any) {
    const errorMessage =
      error.response?.data?.detail ||
      error.message ||
      "Failed to poll video status";

    return rejectWithValue(errorMessage);
  }
});

// Add voice selection utility at the top of the file
const AVAILABLE_VOICES = {
  Female: ["lily", "charlotte", "matilda", "sarah", "jessica"],
  Male: ["daniel", "bill", "brian", "george", "liam"],
};

// Simple voice selection function
const selectVoiceForCharacter = (character: SceneCharacter): string => {
  const { gender, role, name } = character;
  const availableVoices =
    AVAILABLE_VOICES[gender as keyof typeof AVAILABLE_VOICES] ||
    AVAILABLE_VOICES.Female;

  // Create deterministic selection based on character name (for consistency)
  const nameHash = name.split("").reduce((hash, char) => {
    return (hash << 5) - hash + char.charCodeAt(0);
  }, 0);
  const voiceIndex = Math.abs(nameHash) % availableVoices.length;

  // Role-based selection with fallback to hash-based selection
  if (role.toLowerCase().includes("main")) {
    // Main characters get specific voices
    const mainVoices =
      gender === "Female"
        ? ["charlotte", "lily", "sarah"]
        : ["daniel", "liam", "george"];

    const mainIndex = Math.abs(nameHash) % mainVoices.length;

    return mainVoices[mainIndex];
  }

  // Supporting characters use all available voices
  return availableVoices[voiceIndex];
};

//set final video for shortfilm
export const setFinalShortfilmVideo = createAsyncThunk(
  "shortfilm/setFinalShortfilmVideo",
  async (
    { shortfilm_id, video_url }: { shortfilm_id: string; video_url: string },
    { rejectWithValue, dispatch },
  ) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      if (!shortfilm_id || shortfilm_id.trim() === "") {
        throw new Error("Shortfilm ID is required");
      }

      if (!video_url || video_url.trim() === "") {
        throw new Error("Video URL is required");
      }
      const response = await axios.patch(
        `${config.apiUrl}/api/v1/shortfilm/${shortfilm_id}/final-video`,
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
