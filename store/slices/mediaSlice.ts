import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface UploadedMediaItem {
  id: string;
  url: string;
  pathname: string;
  contentType: string;
  size: number;
  name: string;
  type: "image" | "video" | "audio";
  uploadedAt: string;
}

export interface MediaState {
  uploadedMedia: UploadedMediaItem[];
  isLoading: boolean;
}

// Local storage key for persisting uploaded media
const MEDIA_STORAGE_KEY = "ascension-uploaded-media";

// Helper function to load from local storage
const loadFromLocalStorage = (): UploadedMediaItem[] => {
  if (typeof window === "undefined") return [];

  try {
    const stored = localStorage.getItem(MEDIA_STORAGE_KEY);

    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Failed to load media from local storage:", error);

    return [];
  }
};

// Helper function to save to local storage
const saveToLocalStorage = (media: UploadedMediaItem[]) => {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(MEDIA_STORAGE_KEY, JSON.stringify(media));
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Failed to save media to local storage:", error);
  }
};

const initialState: MediaState = {
  uploadedMedia: loadFromLocalStorage(),
  isLoading: false,
};

const mediaSlice = createSlice({
  name: "media",
  initialState,
  reducers: {
    setIsLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    addUploadedMedia: (state, action: PayloadAction<UploadedMediaItem>) => {
      state.uploadedMedia.push(action.payload);
      saveToLocalStorage(state.uploadedMedia);
    },
    removeUploadedMedia: (state, action: PayloadAction<string>) => {
      state.uploadedMedia = state.uploadedMedia.filter(
        (item) => item.id !== action.payload,
      );
      saveToLocalStorage(state.uploadedMedia);
    },
    setUploadedMedia: (state, action: PayloadAction<UploadedMediaItem[]>) => {
      state.uploadedMedia = action.payload;
      saveToLocalStorage(state.uploadedMedia);
    },
    clearUploadedMedia: (state) => {
      state.uploadedMedia = [];
      saveToLocalStorage([]);
    },
  },
});

export const {
  setIsLoading,
  addUploadedMedia,
  removeUploadedMedia,
  setUploadedMedia,
  clearUploadedMedia,
} = mediaSlice.actions;
export default mediaSlice.reducer;
