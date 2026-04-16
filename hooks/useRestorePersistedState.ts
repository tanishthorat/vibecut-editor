import { useEffect } from "react";

import { useAppDispatch } from "@/store";
import { setTracks, setCompositionDuration } from "@/store/slices/editingSlice";
import { setUploadedMedia } from "@/store/slices/mediaSlice";
import {
  getPersistedEditingState,
  getPersistedMediaState,
} from "@/store/middleware/persistenceMiddleware";

export const useRestorePersistedState = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    try {
      // Restore editing state
      const editingState = getPersistedEditingState();

      if (editingState) {
        if (editingState.tracks) {
          dispatch(setTracks(editingState.tracks));
        }

        if (editingState.compositionDurationInFrames) {
          dispatch(
            setCompositionDuration(editingState.compositionDurationInFrames),
          );
        }
      }

      // Restore media state
      const mediaState = getPersistedMediaState();

      if (mediaState && Array.isArray(mediaState) && mediaState.length > 0) {
        dispatch(setUploadedMedia(mediaState));
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to restore persisted state:", error);
    }
  }, [dispatch]);
};
