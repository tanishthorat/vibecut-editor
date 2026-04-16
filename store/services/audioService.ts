import { createAsyncThunk } from "@reduxjs/toolkit";
import Cookies from "js-cookie";

import {
  clearErrors,
  setAssetUrl,
  setAudioLoading,
  setError,
  setSceneAudioGenerating,
  updateSceneVideo,
} from "../slices/projectSlice";
import { addAudioToVideo } from "../slices/mergeSlice";
import { RootState } from "..";

import axios from "@/utils/axiosInterceptor";
import { config } from "@/config";
import Script from "@/models/script";
import Scene from "@/models/scene";

export const startAudioGeneration = createAsyncThunk<
  void,
  { script: Script },
  { rejectValue: string }
>(
  "project/startAudioGeneration",
  async ({ script }, { dispatch, getState, rejectWithValue }) => {
    try {
      if (!script) {
        return rejectWithValue("Script is required");
      }

      const state = getState() as RootState;
      const { voiceoverUrls: audioUrls, backgroundAudio } =
        state.project.assets;

      // Mark generation as started
      dispatch(setAudioLoading(true));

      const scenesNeedAudio = script.scenes.filter(
        (scene) =>
          !scene.is_title_scene && !audioUrls[scene.id] && scene.video_url,
      );

      scenesNeedAudio.forEach((scene) => {
        dispatch(
          setSceneAudioGenerating({ sceneId: scene.id, generating: true }),
        );
      });

      // Process scenes sequentially instead of in parallel
      for (let i = 0; i < script.scenes.length; i++) {
        const scene = script.scenes[i];

        if (scene.is_title_scene) {
          // Skip title scene
          continue;
        }

        if (audioUrls[scene.id]) {
          // Skip scenes that already have audio
          continue;
        }

        try {
          await dispatch(
            generateSceneWithAudio({
              scriptId: script.id,
              scene,
            }),
          );
        } catch (error) {
          console.error(
            `❌ Error generating audio for scene ${scene.scene_number}:`,
            error,
          );
        }
        // Add a small delay between requests
        if (i < script.scenes.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }

      if (backgroundAudio) {
        return;
      }

      //not Generate background soundtrack
      // const backgroundResult = await dispatch(
      //   generateBackgroundSoundtrack({
      //     prompt: script.sound_effect,
      //     scriptId: script.id,
      //   }),
      // );

      // if (generateBackgroundSoundtrack.fulfilled.match(backgroundResult)) {
      //   dispatch(
      //     setAssetUrl({
      //       type: "backgroundAudio",
      //       id: script.id,
      //       url: backgroundResult.payload,
      //     }),
      //   );
      // }
    } catch (error) {
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : "Failed to start audio generation",
      );
    } finally {
      dispatch(setAudioLoading(false));
    }
  },
);

export const generateSceneWithAudio = createAsyncThunk<
  string,
  { scriptId: string; scene: Scene },
  { rejectValue: string }
>(
  "project/generateSceneWithAudio",
  async ({ scriptId, scene }, { dispatch, rejectWithValue }) => {
    try {
      dispatch(clearErrors({ type: "audio", id: scene.id }));
      if (scene.is_title_scene) {
        return scene.video_url || "";
      }

      // Generate sound effects first
      const soundEffectsResult = await dispatch(
        generateSoundEffects({
          scriptId,
          prompt: scene.sound_effect || "",
          sceneNumber: scene.scene_number,
          videoUrl: scene.video_url || "",
          sceneId: scene.id,
        }),
      );

      if (generateSoundEffects.rejected.match(soundEffectsResult)) {
        throw new Error(
          soundEffectsResult.payload || "Failed to generate voiceover",
        );
      }

      const urlWithSoundEffect = soundEffectsResult.payload;

      // If no voiceover, return the video with sound effects
      if (!scene.voiceover?.text) {
        dispatch(
          setAssetUrl({
            type: "voiceover",
            id: scene.id,
            url: urlWithSoundEffect,
          }),
        );

        // Update the scene's video URL with the sound effects video URL
        dispatch(
          updateSceneVideo({
            sceneId: scene.id,
            videoUrl: urlWithSoundEffect,
            generating: false,
          }),
        );

        // Mark audio generation as complete for this scene
        dispatch(
          setSceneAudioGenerating({ sceneId: scene.id, generating: false }),
        );

        return urlWithSoundEffect;
      }

      // Generate voiceover
      const voice = scene?.character?.gender === "male" ? "arcas" : "asteria";
      const voiceOverResult = await dispatch(
        generateVoiceOver({
          sceneNumber: scene.scene_number,
          scriptId,
          text: scene.voiceover.text,
          voice,
          sceneId: scene.id,
        }),
      );

      if (generateVoiceOver.rejected.match(voiceOverResult)) {
        throw new Error(
          voiceOverResult.payload || "Failed to generate voiceover",
        );
      }

      const urlForVoiceOver = voiceOverResult.payload;

      // Store voiceover URL
      dispatch(
        setAssetUrl({
          type: "voiceover",
          id: scene.id,
          url: urlForVoiceOver,
        }),
      );

      const mergeResult = await dispatch(
        addAudioToVideo({
          videoUrl: urlWithSoundEffect,
          audioUrl: urlForVoiceOver,
          scriptId,
          outputFormat: "mp4",
          sceneId: scene.id,
          sceneNumber: scene.scene_number,
        }),
      );

      if (addAudioToVideo.fulfilled.match(mergeResult)) {
        // Update the scene's video URL with the merged video URL
        dispatch(
          updateSceneVideo({
            sceneId: scene.id,
            videoUrl: mergeResult.payload,
            generating: false,
          }),
        );

        // Mark audio generation as complete for this scene
        dispatch(
          setSceneAudioGenerating({ sceneId: scene.id, generating: false }),
        );

        return mergeResult.payload;
      } else if (addAudioToVideo.rejected.match(mergeResult)) {
        throw new Error(
          mergeResult.payload || "Failed to merge audio with video",
        );
      }

      throw new Error("Unknown error while merging audio with video");
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to generate scene with audio";

      // Add error specific to this scene
      dispatch(
        setError({
          type: "audio",
          id: scene.id,
          error: errorMessage,
        }),
      );

      return rejectWithValue(errorMessage);
    }
  },
);

export const generateSoundEffects = createAsyncThunk<
  string,
  {
    scriptId: string;
    prompt: string;
    sceneNumber: number;
    sceneId: string;
    videoUrl: string;
  },
  { rejectValue: string }
>(
  "project/generateSoundEffects",
  async (
    { scriptId, prompt, sceneNumber, videoUrl, sceneId },
    { rejectWithValue, dispatch },
  ) => {
    try {
      const token = Cookies.get("token");

      const response = await axios.post(
        `${config.apiUrl}/api/v1/trailer/audio/sound-effects/generate`,
        {
          trailer_id: scriptId,
          prompt: prompt,
          scene_number: sceneNumber,
          video_url: videoUrl,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 120000,
        },
      );

      if (response.status !== 200) {
        throw new Error(
          response.data.detail || "Failed to generate sound effects",
        );
      }

      return response.data.video_url;
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to generate sound effects";

      dispatch(
        setError({
          type: "audio",
          id: sceneId,
          error: errorMessage,
        }),
      );

      return rejectWithValue(errorMessage);
    }
  },
);

export const generateVoiceOver = createAsyncThunk<
  string,
  {
    sceneNumber: number;
    scriptId: string;
    text: string;
    voice: string;
    sceneId: string;
  },
  { rejectValue: string }
>(
  "audio/generateVoiceOver",
  async (
    { sceneNumber, scriptId, text, voice, sceneId },
    { rejectWithValue, dispatch },
  ) => {
    try {
      const token = Cookies.get("token");

      const response = await axios.post(
        `${config.apiUrl}/api/v1/trailer/audio/voiceover/generate`,
        {
          scene_number: sceneNumber,
          trailer_id: scriptId,
          text: text,
          voice: voice,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.status !== 200) {
        throw new Error(response.data.detail || "Failed to generate voiceover");
      }

      return response.data.audio_url;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to generate voiceover";

      dispatch(
        setError({
          type: "audio",
          id: sceneId,
          error: errorMessage,
        }),
      );

      return rejectWithValue(errorMessage);
    }
  },
);

export const generateBackgroundSoundtrack = createAsyncThunk<
  string,
  {
    prompt: string;
    scriptId: string;
    duration?: number;
  },
  { rejectValue: string }
>(
  "project/generateBackgroundSoundtrack",
  async (
    { prompt, scriptId, duration = 55 },
    { dispatch, rejectWithValue },
  ) => {
    try {
      const token = Cookies.get("token");
      const response = await axios.post(
        `${config.apiUrl}/api/v1/trailer/audio/background-soundtrack/generate`,
        {
          duration,
          prompt,
          trailer_id: scriptId,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.status !== 200 && response.status !== 202) {
        throw new Error(
          response.data.detail || "Failed to generate background soundtrack",
        );
      }

      const taskId = response.data.task_id;
      let url: string | null = null;

      // Poll for completion
      while (!url) {
        await new Promise((resolve) => setTimeout(resolve, 2500));

        const statusResult = await dispatch(
          checkBackgroundSoundtrackStatus({ taskId }),
        );

        if (checkBackgroundSoundtrackStatus.fulfilled.match(statusResult)) {
          url = statusResult.payload;
        } else if (
          checkBackgroundSoundtrackStatus.rejected.match(statusResult)
        ) {
          throw new Error(
            statusResult.payload || "Failed to check soundtrack status",
          );
        }
      }

      return url;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : "Failed to generate background soundtrack",
      );
    }
  },
);

export const checkBackgroundSoundtrackStatus = createAsyncThunk<
  string | null,
  { taskId: string },
  { rejectValue: string }
>(
  "project/checkBackgroundSoundtrackStatus",
  async ({ taskId }, { rejectWithValue }) => {
    try {
      const token = Cookies.get("token");
      const response = await axios.get(
        `${config.apiUrl}/api/v1/trailer/audio/background-soundtrack/status/${taskId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.status === 200) {
        return response.data.audio_url;
      }
      if (response.status === 202) {
        return null; // Still processing
      }

      throw new Error(
        response.data.detail || "Failed to check soundtrack status",
      );
    } catch (error) {
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : "Failed to check soundtrack status",
      );
    }
  },
);
