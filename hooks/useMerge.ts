import { useCallback } from "react";

import { useAppDispatch, useAppSelector } from "@/store";
import {
  addAudioToVideo,
  mergeVideos,
  checkStatus,
  clearError,
  resetMerge,
  addAudioToFinalVideo,
} from "@/store/slices/mergeSlice";

export const useMerge = () => {
  const dispatch = useAppDispatch();
  const {
    isLoading,
    error,
    currentTaskId,
    lastMergedVideoUrl,
    lastAudioVideoUrl,
  } = useAppSelector((state) => state.merge);

  const handleAddAudioToFinalVideo = useCallback(
    async (
      videoUrl: string,
      audioUrl: string,
      scriptId: string,
      outputFormat: string,
    ): Promise<string> => {
      const result = await dispatch(
        addAudioToFinalVideo({ videoUrl, audioUrl, scriptId, outputFormat }),
      );

      if (addAudioToFinalVideo.fulfilled.match(result)) {
        return result.payload; // Return the actual string URL
      } else if (addAudioToFinalVideo.rejected.match(result)) {
        throw new Error(result.payload || "Failed to add audio to video");
      }

      throw new Error("Unknown error occurred while adding audio to video");
    },
    [dispatch],
  );

  const handleAddAudioToVideo = useCallback(
    async (
      videoUrl: string,
      audioUrl: string,
      scriptId: string,
      outputFormat: string,
    ): Promise<string> => {
      const result = await dispatch(
        addAudioToVideo({ videoUrl, audioUrl, scriptId, outputFormat }),
      );

      if (addAudioToVideo.fulfilled.match(result)) {
        return result.payload;
      } else if (addAudioToVideo.rejected.match(result)) {
        throw new Error(result.payload || "Failed to add audio to video");
      }

      throw new Error("Unknown error occurred while adding audio to video");
    },
    [dispatch],
  );

  const handleMergeVideos = useCallback(
    async (videoUrls: string[]): Promise<string> => {
      const result = await dispatch(mergeVideos({ videoUrls }));

      if (mergeVideos.fulfilled.match(result)) {
        return result.payload; // Return the actual string URL
      } else if (mergeVideos.rejected.match(result)) {
        throw new Error(result.payload || "Failed to merge videos");
      }

      throw new Error("Unknown error occurred while merging videos");
    },
    [dispatch],
  );

  const handleCheckStatus = useCallback(
    async (taskId: string): Promise<string | null> => {
      const result = await dispatch(checkStatus({ taskId }));

      if (checkStatus.fulfilled.match(result)) {
        return result.payload; // Return the actual string URL or null
      } else if (checkStatus.rejected.match(result)) {
        throw new Error(result.payload || "Failed to check status");
      }

      throw new Error("Unknown error occurred while checking status");
    },
    [dispatch],
  );

  const handleClearError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleResetMerge = useCallback(() => {
    dispatch(resetMerge());
  }, [dispatch]);

  return {
    // State
    isLoading,
    error,
    currentTaskId,
    lastMergedVideoUrl,
    lastAudioVideoUrl,

    // Actions (maintaining original function names for compatibility)
    addAudioToFinalVideo: handleAddAudioToFinalVideo,
    addAudioToVideo: handleAddAudioToVideo,
    mergeVideos: handleMergeVideos,
    checkStatus: handleCheckStatus,
    clearError: handleClearError,
    resetMerge: handleResetMerge,
  };
};
