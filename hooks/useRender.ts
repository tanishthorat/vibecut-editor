import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  startRender,
  checkRenderStatus,
  cancelRender,
} from "@/store/services/renderService";
import { resetRender } from "@/store/slices/renderSlice";

export const useRender = () => {
  const dispatch = useAppDispatch();
  const renderState = useAppSelector((state) => state.render);

  const handleStartRender = useCallback(
    async (
      projectId: string,
      tracks: any[],
      canvasProperties: any,
      outputSettings: any,
    ) => {
      const renderRequest = {
        projectId,
        composition: {
          tracks,
          canvasProperties,
        },
        outputSettings,
      };

      return dispatch(startRender(renderRequest));
    },
    [dispatch],
  );

  const handleCheckStatus = useCallback(
    (taskId: string) => {
      return dispatch(checkRenderStatus(taskId));
    },
    [dispatch],
  );

  const handleCancelRender = useCallback(
    (taskId: string) => {
      return dispatch(cancelRender(taskId));
    },
    [dispatch],
  );

  const handleResetRender = useCallback(() => {
    dispatch(resetRender());
  }, [dispatch]);

  return {
    renderState,
    startRender: handleStartRender,
    checkStatus: handleCheckStatus,
    cancelRender: handleCancelRender,
    resetRender: handleResetRender,
  };
};
