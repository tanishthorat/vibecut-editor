import { NOTIFICATION_CONFIG } from "@/config/notifications";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface CreditsState {
  isInsufficientCreditsModalOpen: boolean;
  currentTaskType: string;
  // New notification state
  notifications: {
    lowCredits: {
      isVisible: boolean;
      threshold: number;
      lastShownAt: number | null;
      isDismissed: boolean;
    };
  };
  lastKnownCredits: number;
}

const initialState: CreditsState = {
  isInsufficientCreditsModalOpen: false,
  currentTaskType: "",
  notifications: {
    lowCredits: {
      isVisible: false,
      threshold: NOTIFICATION_CONFIG.CREDIT_THRESHOLDS.LOW_CREDITS,
      lastShownAt: null,
      isDismissed: false,
    },
  },
  lastKnownCredits: 0,
};

const creditsSlice = createSlice({
  name: "credits",
  initialState,
  reducers: {
    showInsufficientCreditsModal: (
      state,
      action: PayloadAction<{ taskType: string }>,
    ) => {
      state.isInsufficientCreditsModalOpen = true;
      state.currentTaskType = action.payload.taskType;
    },
    hideInsufficientCreditsModal: (state) => {
      state.isInsufficientCreditsModalOpen = false;
      state.currentTaskType = "";
    },
    setCredits: (state, action: PayloadAction<number>) => {
      const newCredits = action.payload;
      const oldCredits = state.lastKnownCredits;

      // Only process valid credit values
      if (typeof newCredits !== "number" || newCredits < 0) {
        return;
      }

      // Check if credits dropped below threshold for the first time
      if (
        newCredits < state.notifications.lowCredits.threshold &&
        (oldCredits === 0 ||
          oldCredits >= state.notifications.lowCredits.threshold) &&
        !state.notifications.lowCredits.isDismissed
      ) {
        state.notifications.lowCredits.isVisible = true;
        state.notifications.lowCredits.lastShownAt = Date.now();
      }

      // Reset dismissed state if credits are refilled above threshold
      if (newCredits >= state.notifications.lowCredits.threshold) {
        state.notifications.lowCredits.isDismissed = false;
        state.notifications.lowCredits.isVisible = false;
      }

      state.lastKnownCredits = newCredits;
    },

    dismissLowCreditsNotification: (state) => {
      state.notifications.lowCredits.isVisible = false;
      state.notifications.lowCredits.isDismissed = true;
    },

    setLowCreditsThreshold: (state, action: PayloadAction<number>) => {
      state.notifications.lowCredits.threshold = action.payload;
    },

    resetLowCreditsNotification: (state) => {
      state.notifications.lowCredits.isVisible = false;
      state.notifications.lowCredits.isDismissed = false;
      state.notifications.lowCredits.lastShownAt = null;
    },
  },
});

export const {
  showInsufficientCreditsModal,
  hideInsufficientCreditsModal,
  setCredits,
  dismissLowCreditsNotification,
  setLowCreditsThreshold,
  resetLowCreditsNotification,
} = creditsSlice.actions;

export default creditsSlice.reducer;
