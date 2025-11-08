import { useCallback } from "react";

// import { useAppDispatch, useAppSelector } from "@/store";
// import {
//   addAudioToVideo,
//   mergeVideos,
//   checkStatus,
//   clearError,
//   resetMerge,
//   addAudioToFinalVideo,
// } from "@/store/slices/mergeSlice";

// Stub hook - merge slice not implemented yet
export const useMerge = () => {
  // const dispatch = useAppDispatch();
  // const {
  //   isLoading,
  //   error,
  //   currentTaskId,
  //   lastMergedVideoUrl,
  //   lastAudioVideoUrl,
  // } = useAppSelector((state) => state.merge);

  const handleAddAudioToFinalVideo = useCallback(
    async (
      _videoUrl: string,
      _audioUrl: string,
      _scriptId: string,
      _outputFormat: string,
    ): Promise<string> => {
      throw new Error("useMerge: addAudioToFinalVideo not implemented");
    },
    [],
  );

  const handleAddAudioToVideo = useCallback(
    async (
      _videoUrl: string,
      _audioUrl: string,
      _scriptId: string,
      _outputFormat: string,
    ): Promise<string> => {
      throw new Error("useMerge: addAudioToVideo not implemented");
    },
    [],
  );

  const handleMergeVideos = useCallback(
    async (_videoUrls: string[]): Promise<string> => {
      throw new Error("useMerge: mergeVideos not implemented");
    },
    [],
  );

  const handleCheckStatus = useCallback(
    async (_taskId: string): Promise<string | null> => {
      throw new Error("useMerge: checkStatus not implemented");
    },
    [],
  );

  const handleClearError = useCallback(() => {
    // No-op
  }, []);

  const handleResetMerge = useCallback(() => {
    // No-op
  }, []);

  return {
    // State
    isLoading: false,
    error: null,
    currentTaskId: null,
    lastMergedVideoUrl: null,
    lastAudioVideoUrl: null,

    // Actions (maintaining original function names for compatibility)
    addAudioToFinalVideo: handleAddAudioToFinalVideo,
    addAudioToVideo: handleAddAudioToVideo,
    mergeVideos: handleMergeVideos,
    checkStatus: handleCheckStatus,
    clearError: handleClearError,
    resetMerge: handleResetMerge,
  };
};
