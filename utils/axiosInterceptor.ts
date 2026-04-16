import axios from "axios";
import { addToast } from "@heroui/react";

import { store } from "@/store";
import { showInsufficientCreditsModal } from "@/store/slices/creditsSlice";
import { refreshUser } from "@/store/slices/authSlice";
import { setWebTourActive } from "@/store/slices/projectSlice";

const getTaskTypeFromUrl = (url: string): string => {
  // Trailer endpoints
  if (url.includes("/trailer/script/generate"))
    return "trailer script generation";
  if (url.includes("/trailer/script/optimize"))
    return "trailer script optimization";
  if (url.includes("/trailer/character/generate-prompt"))
    return "character prompt generation";
  if (url.includes("/trailer/character/generate-image"))
    return "character image generation";
  if (url.includes("/trailer/character/upload-image"))
    return "character image upload";
  if (url.includes("/trailer/title/generate-image"))
    return "title image generation";
  if (url.includes("/trailer/video/generate-prompt"))
    return "video prompt generation";
  if (url.includes("/trailer/video/generate-video"))
    return "trailer video generation";
  if (url.includes("/trailer/video/generate-dummy-video"))
    return "dummy video generation";
  if (url.includes("/trailer/audio/voiceover/generate"))
    return "voiceover generation";
  if (url.includes("/trailer/audio/sound-effects/generate"))
    return "sound effects generation";
  if (url.includes("/trailer/audio/background-soundtrack/generate"))
    return "background soundtrack generation";
  if (url.includes("/trailer/combine/combine-video"))
    return "video combination";
  if (url.includes("/trailer/combine/add-audio-to-scene"))
    return "audio-to-scene addition";
  if (url.includes("/trailer/combine/add-audio-to-final-video"))
    return "final audio addition";

  // Shortfilm endpoints
  if (url.includes("/shortfilm/storyboard/create"))
    return "storyboard creation";
  if (url.includes("/shortfilm/segment/generate")) return "segment generation";
  if (url.includes("/shortfilm/character/prompt"))
    return "character prompt generation";
  if (url.includes("/shortfilm/character/generate"))
    return "character image generation";
  if (url.includes("/shortfilm/character/upload-image"))
    return "character image upload";
  if (url.includes("/shortfilm/frames/generate")) return "frame generation";
  if (url.includes("/shortfilm/video/prompt")) return "video prompt generation";
  if (url.includes("/shortfilm/video/generate"))
    return "shortfilm video generation";
  if (url.includes("/shortfilm/video/generate-dummy"))
    return "dummy video generation";
  if (url.includes("/shortfilm/dialogue/generate"))
    return "dialogue generation";

  // Legacy endpoints (keeping for backward compatibility)
  if (url.includes("/generate-poster")) return "poster generation";
  if (url.includes("/character-image")) return "character image generation";
  if (url.includes("/generate-script")) return "script generation";
  if (url.includes("/generate-prompt")) return "prompt generation";
  if (url.includes("/generate-video")) return "video generation";
  if (url.includes("/generate-audio")) return "audio generation";
  if (url.includes("/sound-effect")) return "sound effect generation";
  if (url.includes("/generate-thumbnail")) return "thumbnail generation";
  if (url.includes("/generate-image")) return "image generation";

  return "this task";
};

const isGenerationEndpoint = (url: string): boolean => {
  const generationEndpoints = [
    // Trailer generation endpoints
    "/trailer/script/generate",
    "/trailer/script/optimize",
    "/trailer/script/update-scene",
    "/trailer/character/generate-prompt",
    "/trailer/character/generate-image",
    "/trailer/character/upload-image",
    "/trailer/title/generate-image",
    "/trailer/video/generate-prompt",
    "/trailer/video/generate-video",
    "/trailer/video/generate-dummy-video",
    "/trailer/audio/voiceover/generate",
    "/trailer/audio/sound-effects/generate",
    "/trailer/audio/background-soundtrack/generate",
    "/trailer/combine/combine-video",
    "/trailer/combine/add-audio-to-scene",
    "/trailer/combine/add-audio-to-final-video",

    // Shortfilm generation endpoints
    "/shortfilm/storyboard/create",
    "/shortfilm/segment/generate",
    "/shortfilm/character/edit",
    "/shortfilm/character/prompt",
    "/shortfilm/character/generate",
    "/shortfilm/character/upload-image",
    "/shortfilm/frames/generate",
    "/shortfilm/video/prompt",
    "/shortfilm/video/generate",
    "/shortfilm/video/generate-dummy",
    "/shortfilm/dialogue/generate",
  ];

  return generationEndpoints.some((endpoint) => url.includes(endpoint));
};

// to check maintenance mode
// axios.interceptors.request.use(
//   (config) => {
//     const requestUrl = config.url || "";

//     if (isGenerationEndpoint(requestUrl)) {
//       const state = store.getState();
//       const isMaintenanceMode = state.project.isMaintenanceMode;

//       if (isMaintenanceMode) {
//         addToast({
//           title: "Service Unavailable",
//           description:
//             "Generation services are currently under maintenance. Please try again later.",
//           color: "warning",
//         });

//         return Promise.reject(new Error("Services are under maintenance"));
//       }
//     }

//     return config;
//   },
//   (error) => {
//     return Promise.reject(error);
//   },
// );

axios.interceptors.response.use(
  async (response) => {
    const requestUrl = response.config.url || "";

    // Only refresh user data for generation endpoints that consume credits
    if (isGenerationEndpoint(requestUrl)) {
      store.dispatch(refreshUser());
    }

    return response;
  },
  (error) => {
    // Don't show insufficient credits modal if it's a maintenance mode cancellation
    if (error.message === "Services are under maintenance") {
      return Promise.reject(error);
    }

    if (error.response?.status === 402) {
      const taskType = getTaskTypeFromUrl(error.config?.url || "");

      store.dispatch(showInsufficientCreditsModal({ taskType }));
      store.dispatch(setWebTourActive(false));

      addToast({
        title: "Insufficient Credits",
        description: `Please purchase more credits to continue.`,
        color: "danger",
      });
    }

    return Promise.reject(error);
  },
);

export default axios;
