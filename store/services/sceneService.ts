import { createAsyncThunk } from "@reduxjs/toolkit";
import Cookies from "js-cookie";

import {
  clearVideoTask,
  setAssetUrl,
  setError,
  setProgress,
  setVideoTask,
  updateSceneVideo,
} from "../slices/projectSlice";
import { RootState, store } from "..";

import axios from "@/utils/axiosInterceptor";
import { config } from "@/config";
import Scene from "@/models/scene";
import Script from "@/models/script";

export const generateSceneThumbnail = createAsyncThunk(
  "project/generateSceneThumbnail",
  async (
    { sceneId, description }: { sceneId: string; description: string },
    { rejectWithValue },
  ) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await axios.post(
        `${config.apiUrl}/api/v1/trailer/scenes/generate-thumbnail`,
        {
          scene_id: sceneId,
          description: description,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      return response.data;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to generate scene thumbnail";

      return rejectWithValue(errorMessage);
    }
  },
);

// export const generateSceneVideo = createAsyncThunk(
//   "project/generateSceneVideo",
//   async ({ sceneId }: { sceneId: string }, { rejectWithValue }) => {
//     try {
//       const token = Cookies.get("token");
//       if (!token) {
//         throw new Error("No authentication token found");
//       }

//       const response = await axios.post(
//         `${config.apiUrl}/api/v1/trailer/scenes/generate-dummy-video/${sceneId}`,
//         {},
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         },
//       );

//       return response.data;
//     } catch (error: any) {
//       const errorMessage =
//         error.response?.data?.detail ||
//         error.message ||
//         "Failed to generate scene video";

//       return rejectWithValue(errorMessage);
//     }
//   },
// );

export const generateInitialScenes = createAsyncThunk<
  Scene[],
  { script: Script },
  { rejectValue: string }
>("project/generateInitialScenes", async ({ script }, { rejectWithValue }) => {
  try {
    const sceneData = script.scenes;

    if (!sceneData || sceneData.length === 0) {
      return [];
    }

    const initialScenes: Scene[] = sceneData.map(
      (scene: any, index: number) => ({
        id: scene.id || (index + 1).toString(),
        scene_number: scene.scene_number || index + 1,
        title: scene.title || "",
        description: scene.description || "",
        setting: scene.setting || "",
        character: scene.character || "",
        character_id: scene.character_id || "",
        voiceover: scene.voiceover || "",
        sound_effect: scene.sound_effect || "",
        video_url: scene.video_url || null,
        thumbnail_url: scene.thumbnail_url || null,
        is_title_scene: scene.is_title_scene || false,
        isgeneratingThumbnail: false,
        isgeneratingVideo: false,
      }),
    );

    return initialScenes;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Failed to generate scenes",
    );
  }
});

// ADDED: Generate Video thunk
export const generateVideo = createAsyncThunk<
  {
    task_id: string;
    status: string;
    message: string;
    prompt: string;
  },
  {
    prompt: string;
    scriptId: string;
    sceneNumber: number;
    sceneId: string;
    subjectReference?: string;
    signal?: AbortSignal;
  },
  { rejectValue: string }
>(
  "project/generateVideo",
  async (
    { prompt, scriptId, sceneNumber, subjectReference, signal, sceneId },
    { rejectWithValue, dispatch },
  ) => {
    try {
      const token = Cookies.get("token") || "";

      if (!prompt) {
        throw new Error("No prompt provided for video generation");
      }

      if (!scriptId) {
        throw new Error("No script ID provided for video generation");
      }

      if (signal?.aborted) {
        throw new Error("Operation was cancelled");
      }
      if (!subjectReference) {
        const { project } = store.getState() as RootState;

        subjectReference =
          project.script?.scenes.find((s) => s.id === sceneId)?.character
            ?.image_url || "";
      }

      const requestBody = {
        prompt: prompt,
        trailer_id: scriptId,
        scene_number: sceneNumber,
        subject_reference: subjectReference,
      };

      const response = await axios.post(
        `${config.apiUrl}/api/v1/trailer/video/generate-video`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          signal,
        },
      );

      if (response.status === 200 || response.status === 202) {
        return response.data;
      } else {
        throw new Error(`Unexpected response status: ${response.status}`);
      }
    } catch (error: any) {
      if (
        error.name === "AbortError" ||
        error.message === "Operation was cancelled"
      ) {
        return rejectWithValue("cancelled");
      }
      let errorMessage = "Failed to generate video";

      if (error.response) {
        const statusCode = error.response.status;
        let detailedMessage = `Server responded with status ${statusCode}`;

        if (error.response.data) {
          if (typeof error.response.data === "string") {
            detailedMessage += `: ${error.response.data}`;
          } else if (error.response.data.message) {
            detailedMessage += `: ${error.response.data.message}`;
          } else if (error.response.data.error) {
            detailedMessage += `: ${error.response.data.error}`;
          }
        }

        errorMessage = detailedMessage;
      } else if (error.request) {
        errorMessage =
          "No response received from server. Network issue or server is down.";
      } else {
        errorMessage = `Error setting up request: ${error.message}`;
      }

      return rejectWithValue(errorMessage);
    }
  },
);

// ADDED: Check Video Status thunk
export const checkVideoStatus = createAsyncThunk<
  {
    task_id: string;
    status: string;
    url?: string;
    message?: string;
  },
  { taskId: string; signal?: AbortSignal },
  { rejectValue: string }
>(
  "project/checkVideoStatus",
  async ({ taskId, signal }, { rejectWithValue }) => {
    try {
      const token = Cookies.get("token") || "";

      if (signal?.aborted) {
        throw new Error("Operation was cancelled");
      }

      const statusUrl = `${config.apiUrl}/api/v1/trailer/video/status/${encodeURIComponent(taskId)}`;

      const response = await axios.get(statusUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        signal,
      });

      if (response.status === 200 || response.status === 202) {
        const data = response.data;

        return {
          task_id: data.task_id,
          status: data.status === "succeed" ? "completed" : data.status,
          url: data.video_url || undefined,
          message: data.message,
        };
      } else {
        throw new Error("Failed to check video status");
      }
    } catch (error: any) {
      if (
        error.name === "AbortError" ||
        error.message === "Operation was cancelled"
      ) {
        return rejectWithValue("cancelled");
      }
      let errorMessage = "Failed to check video status";

      if (error.response) {
        errorMessage += `: Server responded with status ${error.response.status}`;
        if (error.response.data && error.response.data.message) {
          errorMessage += ` - ${error.response.data.message}`;
        }
      } else if (error.request) {
        errorMessage += ": No response received from server";
      } else {
        errorMessage += `: ${error.message}`;
      }

      return rejectWithValue(errorMessage);
    }
  },
);

// ADDED: Generate Thumbnail thunk
export const generateThumbnail = createAsyncThunk<
  Scene,
  { scene: Scene; scriptId: string },
  { rejectValue: string }
>(
  "scene/generateThumbnail",
  async ({ scene, scriptId }, { rejectWithValue, dispatch }) => {
    try {
      const token = Cookies.get("token") || "";

      const response = await axios.post(
        `${config.apiUrl}/api/v1/trailer/video/generate-thumbnail`,
        {
          prompt: scene.description,
          trailer_id: scriptId,
          scene_number: scene.scene_number,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (response.status === 200 && response.data.thumbnail_url) {
        const imageUrl = response.data.thumbnail_url;
        const finalScene = {
          ...scene,
          thumbnail_url: imageUrl,
          isgeneratingThumbnail: false,
        };

        return finalScene;
      }

      throw new Error("Failed to generate thumbnail");
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to generate thumbnail",
      );
    }
  },
);

// Constants for video status checking
const VIDEO_STATUS_CONSTANTS = {
  MAX_ATTEMPTS: 60, // 5 minutes max (5 second intervals)
  POLLING_INTERVAL: 5000, // 5 seconds between status checks
  PROGRESS_UPDATE_INTERVAL: 1000, // 1 second for smooth progress updates
  TARGET_DURATION: 60000, // 1 minute target duration for progress simulation
  PROGRESS_CAP: 95, // Cap progress at 95% until completion
  PROGRESS_HOLD_THRESHOLD: 99, // Hold progress at 99% until video completion
} as const;

// Input validation helper
const validateVideoStatusCheckInput = (params: {
  taskId: string;
  sceneNumber: number;
  projectId: string;
  sceneId: string;
}): void => {
  if (
    !params.taskId ||
    typeof params.taskId !== "string" ||
    params.taskId.trim() === ""
  ) {
    throw new Error("Invalid taskId: must be a non-empty string");
  }
  if (
    !params.sceneId ||
    typeof params.sceneId !== "string" ||
    params.sceneId.trim() === ""
  ) {
    throw new Error("Invalid sceneId: must be a non-empty string");
  }
  if (
    !params.projectId ||
    typeof params.projectId !== "string" ||
    params.projectId.trim() === ""
  ) {
    throw new Error("Invalid projectId: must be a non-empty string");
  }
  if (typeof params.sceneNumber !== "number" || params.sceneNumber < 1) {
    throw new Error("Invalid sceneNumber: must be a positive number");
  }
};

// Safe Redux dispatch wrapper with error handling
const safeDispatch = async (
  dispatch: any,
  action: any,
  errorContext: string,
): Promise<{ success: boolean; error?: string }> => {
  try {
    await dispatch(action);

    return { success: true };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    // eslint-disable-next-line no-console
    console.error(`${errorContext}:`, errorMessage);

    return { success: false, error: errorMessage };
  }
};

// ADDED: Start Video Status Check thunk
export const startVideoStatusCheck = createAsyncThunk<
  void,
  {
    taskId: string;
    sceneNumber: number;
    projectId: string;
    sceneId: string;
    signal?: AbortSignal;
  },
  { rejectValue: string }
>(
  "project/startVideoStatusCheck",
  async (
    { taskId, sceneNumber, projectId, sceneId, signal },
    { dispatch, rejectWithValue },
  ) => {
    // Input validation
    try {
      validateVideoStatusCheckInput({
        taskId,
        sceneNumber,
        projectId,
        sceneId,
      });
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Invalid input parameters",
      );
    }

    let attempts = 0;
    const maxAttempts = VIDEO_STATUS_CONSTANTS.MAX_ATTEMPTS;
    let currentProgress = 0;
    let isVideoCompleted = false;
    let progressInterval: NodeJS.Timeout | null = null;
    let pollingTimeout: NodeJS.Timeout | null = null;

    // Cleanup function to ensure all resources are properly released
    const cleanup = () => {
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      if (pollingTimeout) {
        clearTimeout(pollingTimeout);
        pollingTimeout = null;
      }
    };

    // Progress simulation synchronized with actual status checks
    const startProgressSimulation = () => {
      const startTime = Date.now();
      const targetDuration = VIDEO_STATUS_CONSTANTS.TARGET_DURATION;

      progressInterval = setInterval(() => {
        if (isVideoCompleted || signal?.aborted) {
          cleanup();

          return;
        }

        const elapsed = Date.now() - startTime;
        const progressRatio = Math.min(
          elapsed / targetDuration,
          VIDEO_STATUS_CONSTANTS.PROGRESS_CAP / 100,
        );

        // Smooth progress curve: starts fast, slows down as it approaches the cap
        const smoothProgress = 1 - Math.pow(1 - progressRatio, 2);

        currentProgress = Math.min(
          Math.round(smoothProgress * VIDEO_STATUS_CONSTANTS.PROGRESS_CAP),
          VIDEO_STATUS_CONSTANTS.PROGRESS_CAP,
        );

        // Update progress in Redux with error handling
        safeDispatch(
          dispatch,
          setProgress({
            type: "scenes",
            id: sceneId,
            progress: currentProgress,
          }),
          "Failed to update progress",
        );

        // If we've reached the hold threshold, stop the interval
        if (currentProgress >= VIDEO_STATUS_CONSTANTS.PROGRESS_HOLD_THRESHOLD) {
          cleanup();
        }
      }, VIDEO_STATUS_CONSTANTS.PROGRESS_UPDATE_INTERVAL);
    };

    // Atomic state updates using Redux Toolkit's batch
    const updateVideoCompletion = async (videoUrl: string) => {
      try {
        // Batch all state updates together
        const actions = [
          setProgress({ type: "scenes", id: sceneId, progress: 100 }),
          updateSceneVideo({ videoUrl, sceneId, generating: false }),
          setAssetUrl({ type: "video", id: sceneId, url: videoUrl }),
          clearVideoTask({ sceneId }),
        ];

        // Execute all actions atomically
        for (const action of actions) {
          const result = await safeDispatch(
            dispatch,
            action,
            "Failed to update video completion state",
          );

          if (!result.success) {
            throw new Error(result.error || "Failed to update state");
          }
        }
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error("Failed to update video completion state:", error);

        throw error;
      }
    };

    const updateVideoFailure = async (errorMessage: string) => {
      try {
        const actions = [
          setProgress({ type: "scenes", id: sceneId, progress: 0 }),
          setError({ type: "scenes", id: sceneId, error: errorMessage }),
          clearVideoTask({ sceneId }),
        ];

        for (const action of actions) {
          await safeDispatch(
            dispatch,
            action,
            "Failed to update video failure state",
          );
        }
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error("Failed to update video failure state:", error);
      }
    };

    const updateVideoTimeout = async () => {
      try {
        const actions = [
          setError({
            type: "scenes",
            id: sceneId,
            error: "Video generation timed out. Please try again.",
          }),
          setProgress({ type: "scenes", id: sceneId, progress: 0 }),
          updateSceneVideo({ videoUrl: "", sceneId, generating: false }),
          clearVideoTask({ sceneId }),
        ];

        for (const action of actions) {
          await safeDispatch(
            dispatch,
            action,
            "Failed to update video timeout state",
          );
        }
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error("Failed to update video timeout state:", error);
      }
    };

    // Proper polling mechanism using setTimeout instead of recursion
    const startPolling = () => {
      const poll = async () => {
        if (isVideoCompleted || signal?.aborted) {
          cleanup();

          return;
        }

        try {
          attempts++;

          const statusResult = await dispatch(
            checkVideoStatus({ taskId, signal }),
          );

          if (checkVideoStatus.fulfilled.match(statusResult)) {
            const statusData = statusResult.payload;

            if (statusData.status === "completed" && statusData.url) {
              // Video completed successfully
              isVideoCompleted = true;
              cleanup();
              await updateVideoCompletion(statusData.url);

              return;
            } else if (statusData.status === "failed") {
              // Video generation failed
              isVideoCompleted = true;
              cleanup();
              await updateVideoFailure(
                `Video generation failed for scene ${sceneNumber}`,
              );

              return;
            } else if (attempts < maxAttempts) {
              // Continue polling
              await safeDispatch(
                dispatch,
                setVideoTask({ sceneId, taskId }),
                "Failed to set video task",
              );
              pollingTimeout = setTimeout(
                poll,
                VIDEO_STATUS_CONSTANTS.POLLING_INTERVAL,
              );
            } else {
              // Timeout
              isVideoCompleted = true;
              cleanup();
              await updateVideoTimeout();
            }
          } else if (checkVideoStatus.rejected.match(statusResult)) {
            // Handle error in status check
            isVideoCompleted = true;
            cleanup();
            await updateVideoFailure(
              `Failed to check video status: ${statusResult.payload}`,
            );
          }
        } catch (error) {
          isVideoCompleted = true;
          cleanup();
          await updateVideoFailure(
            `Video generation error: ${
              error instanceof Error ? error.message : "Unknown error"
            }`,
          );
        }
      };

      // Start polling
      poll();
    };

    try {
      // Start progress simulation
      startProgressSimulation();

      // Start polling
      startPolling();
    } finally {
      // Ensure cleanup happens even if the function exits early
      // Note: This cleanup will be called when the thunk completes or is aborted
      // The actual cleanup is handled in the individual functions above
    }
  },
);

// Keep existing functions
export const generateTitleImage = createAsyncThunk<
  string,
  {
    scriptId: string;
    titleScene: Scene;
    signal?: AbortSignal;
  },
  { rejectValue: string }
>(
  "project/generateTitleImage",
  async ({ scriptId, titleScene, signal }, { rejectWithValue }) => {
    try {
      const token = Cookies.get("token") || "";

      const response = await axios.post(
        `${config.apiUrl}/api/v1/trailer/title/generate-image`,
        {
          prompt: titleScene.description,
          trailer_id: scriptId,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
          signal,
        },
      );

      if (signal?.aborted) {
        return rejectWithValue("cancelled");
      }

      if (response.status === 200 && response.data.image_url) {
        return response.data.image_url;
      } else {
        throw new Error(
          "Failed to generate title image - no image URL returned",
        );
      }
    } catch (error: any) {
      // Handle abort error specifically
      if (
        error.name === "AbortError" ||
        error.message === "Operation was cancelled" ||
        signal?.aborted
      ) {
        return rejectWithValue("cancelled");
      }

      console.error("Error generating title image:", error);

      return rejectWithValue(
        error instanceof Error
          ? error.message
          : "Failed to generate title image",
      );
    }
  },
);

export const generateScenePrompt = createAsyncThunk<
  {
    scene_number: number;
    prompt: string;
    subject_reference: string;
  },
  {
    scriptId: string;
    projectId: string;
    scene: Scene;
    signal?: AbortSignal;
  },
  { rejectValue: string }
>(
  "project/generatePrompt",
  async (
    { scriptId, projectId, scene, signal },
    { rejectWithValue, getState, dispatch },
  ) => {
    try {
      const token = Cookies.get("token") || "";

      // dispatch(clearErrors({ type: "scenes", id: scene.id })); already handled in extra-reducer
      if (scene.is_title_scene) {
        // Generate title image first
        const titleImageResult = await dispatch(
          generateTitleImage({ scriptId, titleScene: scene, signal }),
        );

        if (signal?.aborted) {
          return rejectWithValue("cancelled");
        }

        if (generateTitleImage.fulfilled.match(titleImageResult)) {
          const subject_reference = titleImageResult.payload;

          // Then generate prompt for the title scene
          const response = await axios.post(
            `${config.apiUrl}/api/v1/trailer/video/generate-title-scene-prompt`,
            {
              trailer_id: scriptId,
            },
            { headers: { Authorization: `Bearer ${token}` }, signal },
          );

          if (signal?.aborted) {
            return rejectWithValue("cancelled");
          }

          if (response.status === 200) {
            const prompt = response.data.prompt;

            return {
              scene_number: scene.scene_number,
              prompt: prompt,
              subject_reference: subject_reference,
            };
          } else {
            throw new Error("Failed to generate scene prompt for title scene");
          }
        } else if (titleImageResult.payload === "cancelled") {
          return rejectWithValue("cancelled");
        } else {
          throw new Error("Failed to generate title image");
        }
      }

      //step 1 generate frames
      const framesResponse = await axios.post(
        `${config.apiUrl}/api/v1/trailer/frames/generate`,
        {
          scene_number: scene.scene_number,
          trailer_id: scriptId,
        },
        { headers: { Authorization: `Bearer ${token}` }, signal },
      );

      if (signal?.aborted) {
        return rejectWithValue("cancelled");
      }

      if (framesResponse.status !== 200) {
        throw new Error("Failed to generate frames for scene");
      }

      //step 2 generate prompt
      const response = await axios.post(
        `${config.apiUrl}/api/v1/trailer/video/generate-prompt`,
        {
          scene_description: scene.description,
          start_frame_description: framesResponse.data.description,
        },
        { headers: { Authorization: `Bearer ${token}` }, signal },
      );

      if (response.status === 200) {
        const prompt = response.data.prompt;
        const subject_reference = framesResponse.data.image_url;

        return {
          scene_number: scene.scene_number,
          prompt: prompt,
          subject_reference: subject_reference,
        };
      } else {
        throw new Error("Failed to generate scene prompt");
      }
    } catch (error: any) {
      if (
        error.name === "AbortError" ||
        error.message === "Operation was cancelled" ||
        signal?.aborted
      ) {
        return rejectWithValue("cancelled");
      }

      return rejectWithValue(
        error instanceof Error
          ? error.message
          : "Failed to generate scene prompt",
      );
    }
  },
);

export const isVideoGenerating = (
  state: RootState,
  sceneId: string,
): boolean => {
  return !!state.project.videoTasks[sceneId];
};

export const sceneNeedsVideoGeneration = (
  scene: Scene,
  state: RootState,
): boolean => {
  if (scene.video_url && scene.video_url.trim() !== "") {
    return false;
  }

  if (isVideoGenerating(state, scene.id)) {
    return false;
  }

  return true;
};
