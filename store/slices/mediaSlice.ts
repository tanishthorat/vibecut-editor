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
}

const initialState: MediaState = {
  uploadedMedia: [],
};

const mediaSlice = createSlice({
  name: "media",
  initialState,
  reducers: {
    addUploadedMedia: (state, action: PayloadAction<UploadedMediaItem>) => {
      state.uploadedMedia.push(action.payload);
    },
    removeUploadedMedia: (state, action: PayloadAction<string>) => {
      state.uploadedMedia = state.uploadedMedia.filter(
        (item) => item.id !== action.payload,
      );
    },
    setUploadedMedia: (state, action: PayloadAction<UploadedMediaItem[]>) => {
      state.uploadedMedia = action.payload;
    },
    clearUploadedMedia: (state) => {
      state.uploadedMedia = [];
    },
  },
});

export const {
  addUploadedMedia,
  removeUploadedMedia,
  setUploadedMedia,
  clearUploadedMedia,
} = mediaSlice.actions;
export default mediaSlice.reducer;
