import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";

import { AppDispatch, RootState } from "..";

import {
  Item,
  Track,
  EditingState,
  TextProperties,
  VideoEditProperties,
  SolidEditProperties,
  CanvasProperties,
  ToolType,
  isTextItem,
  isVideoItem,
  isSolidItem,
  DEFAULT_TEXT_PROPERTIES,
  DEFAULT_VIDEO_PROPERTIES,
  DEFAULT_SOLID_PROPERTIES,
  DEFAULT_CANVAS_PROPERTIES,
  TextItem,
  DEFAULT_AUDIO_PROPERTIES,
} from "@/types/remotionType";
import { loadTracksFromStorage } from "@/utils/storage";

// Initial tracks data (migrate existing data)
const initialTracks: Track[] = [
  {
    id: "track-0",
    name: "Image Layer",
    zIndex: 1,
    visible: true,
    locked: false,
    items: [
      {
        id: "image-1",
        type: "image",
        src: "https://www.ascensions.studio/images/posters/poster-5.webp",
        from: 0,
        durationInFrames: 500,
        videoStartFrame: 0,
        videoEndFrame: 500,
        left: 0,
        top: 0,
        width: DEFAULT_CANVAS_PROPERTIES.width,
        height: DEFAULT_CANVAS_PROPERTIES.height,
        isDragging: false,
        zIndex: 2,
        opacity: 1,
        rotation: 0,
        scale: 1,
        flip: { flipHorizontal: false, flipVertical: false },
        blur: 0,
        brightness: 1,
        contrast: 1,
        saturation: 1,
      },
    ],
  },
  {
    id: "track-1",
    name: "Background Video",
    zIndex: 1,
    visible: true,
    locked: false,
    items: [
      {
        id: "video-1",
        type: "video",
        src: "https://www.ascensions.studio/videos/Showcase_1.webm",
        from: 0,
        durationInFrames: 500,
        videoStartFrame: 0,
        videoEndFrame: 500,
        left: 0,
        top: 0,
        width: DEFAULT_CANVAS_PROPERTIES.width,
        height: DEFAULT_CANVAS_PROPERTIES.height,
        isDragging: false,
        zIndex: 1,
        opacity: 1,
        fadeInOut: {
          enabled: false,
          fadeInDuration: 30,
          fadeOutDuration: 30,
        },
        rotation: 0,
        scale: 1,
        flip: { flipHorizontal: false, flipVertical: false },
        volume: 1,
        playbackRate: 1,
        blur: 0,
        brightness: 1,
        contrast: 1,
        saturation: 1,
        cropSettings: {
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
        },
      },
    ],
  },
  {
    name: "Audio Track",
    zIndex: 2,
    items: [
      {
        ...DEFAULT_AUDIO_PROPERTIES,
        id: "audio-1",
        type: "audio",
        from: 0,
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        durationInFrames: 200,
        rotation: 0,
        scale: 1,
        isDragging: false,
        volume: 1,
      },
    ],
  },

  {
    name: "Text Overlay 1",
    zIndex: 2,
    items: [
      {
        id: "text-2",
        type: "text",
        text: "Welcome",
        background: { color: "", enabled: false },
        color: "yellow",
        from: 100,
        durationInFrames: 60,
        left: (DEFAULT_CANVAS_PROPERTIES.width - 500) / 2,
        top: (DEFAULT_CANVAS_PROPERTIES.height - 80) / 2 + 40,
        width: 500,
        height: 80,
        fontSize: 36,
        fontWeight: "bold",
        textAlign: "center",
        isDragging: false,
        zIndex: 2,
        rotation: 0,
        scale: 1,
        opacity: 1,
        fontFamily: "Arial",
        fontStyle: "normal",
        textDecoration: "none",
        letterSpacing: 0,
        lineHeight: "normal",
      },
    ],
  },
  {
    name: "Text Overlay 2",
    zIndex: 2,
    items: [
      {
        id: "text-1",
        type: "text",
        text: "Ascension Studios",
        background: undefined,
        color: "white",
        from: 0,
        durationInFrames: 90,
        left: (1280 - 600) / 2,
        top: (720 - 100) / 2 - 60,
        width: 800,
        height: 200,
        fontSize: 72,
        fontWeight: "bold",
        textAlign: "center",
        isDragging: false,
        zIndex: 2,
        lineHeight: "normal",
        rotation: 0,
        scale: 1,
        opacity: 1,
        fontFamily: "Arial",
        fontStyle: "normal",
        textDecoration: "none",
        letterSpacing: 0,
      },
    ],
  },
];

const initialCanvasProperties: CanvasProperties = {
  ...DEFAULT_CANVAS_PROPERTIES,
  width: 1920,
  height: 1080,
  backgroundColor: "#222326",
};

const initialState: EditingState = {
  isCropping: false,
  isTextEditing: false,
  selectedItemId: null,
  selectedItem: null,
  currentTool: "media",
  canvasProperties: initialCanvasProperties,
  textProperties: DEFAULT_TEXT_PROPERTIES,
  videoProperties: DEFAULT_VIDEO_PROPERTIES,
  solidProperties: DEFAULT_SOLID_PROPERTIES,
  isPropertiesPanelOpen: false,
  draggedItemId: null,
  clipboard: null,
  undoStack: [],
  redoStack: [],
  tracks: [],
  currentFrame: 0,
  isSplitting: false,
  compositionDurationInFrames: 500,
  isLoading: true,
};

const editingSlice = createSlice({
  name: "editing",
  initialState,
  reducers: {
    setIsLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setIsCropping: (
      state,
      action: PayloadAction<{ isCropping: boolean; itemId?: string }>,
    ) => {
      state.isCropping = action.payload.isCropping;
      state.selectedItemId = action.payload.isCropping
        ? (action.payload.itemId ?? null)
        : null;
    },
    setCurrentTool: (state, action: PayloadAction<ToolType>) => {
      state.currentTool = action.payload;
    },

    setSelectedItem: (state, action: PayloadAction<{ item: Item | null }>) => {
      const { item } = action.payload;

      if (item) {
        state.selectedItemId = item.id;
        state.selectedItem = item;

        // Load properties based on item type using type guards
        if (isTextItem(item)) {
          state.textProperties = {
            ...DEFAULT_TEXT_PROPERTIES,
            ...item,
            color: item.color || item.color || DEFAULT_TEXT_PROPERTIES.color,
          };
        } else if (isVideoItem(item)) {
          state.videoProperties = {
            ...DEFAULT_VIDEO_PROPERTIES,
            volume: item.volume,
            opacity: item.opacity,
            brightness: item.brightness,
            contrast: item.contrast,
            saturation: item.saturation,
            blur: item.blur,
            playbackRate: item.playbackRate,
            scale: item.scale,
            rotation: item.rotation,
          };
        } else if (isSolidItem(item)) {
          state.solidProperties = {
            ...DEFAULT_SOLID_PROPERTIES,
            backgroundColor: item.backgroundColor,
            opacity: item.opacity,
            borderRadius: item.borderRadius,
            borderWidth: item.border.width,
            borderColor: item.border.color,
            shadowEnabled: item.shadow.enabled,
            shadowColor: item.shadow.color,
            shadowOffsetX: item.shadow.offsetX ?? 0,
            shadowOffsetY: item.shadow.offsetY ?? 0,
            shadowBlur: item.shadow.blur,
          };
        }
      } else {
        state.selectedItemId = null;
        state.selectedItem = null;
      }
    },

    setTracks: (state, action: PayloadAction<Track[]>) => {
      state.tracks = action.payload;
    },

    setCompositionDuration: (state, action: PayloadAction<number>) => {
      state.compositionDurationInFrames = action.payload;
    },

    updateTextProperties: (
      state,
      action: PayloadAction<Partial<TextProperties>>,
    ) => {
      state.textProperties = { ...state.textProperties, ...action.payload };
    },

    updateTextProperty: (
      state,
      action: PayloadAction<{ key: keyof TextProperties; value: any }>,
    ) => {
      (state.textProperties as any)[action.payload.key] = action.payload.value;
    },

    // Video properties
    updateVideoProperties: (
      state,
      action: PayloadAction<Partial<VideoEditProperties>>,
    ) => {
      state.videoProperties = { ...state.videoProperties, ...action.payload };
    },

    updateVideoProperty: (
      state,
      action: PayloadAction<{ key: keyof VideoEditProperties; value: any }>,
    ) => {
      (state.videoProperties as any)[action.payload.key] = action.payload.value;
    },

    // Solid properties
    updateSolidProperties: (
      state,
      action: PayloadAction<Partial<SolidEditProperties>>,
    ) => {
      state.solidProperties = { ...state.solidProperties, ...action.payload };
    },

    updateSolidProperty: (
      state,
      action: PayloadAction<{ key: keyof SolidEditProperties; value: any }>,
    ) => {
      (state.solidProperties as any)[action.payload.key] = action.payload.value;
    },

    // Properties panel
    togglePropertiesPanel: (state) => {
      state.isPropertiesPanelOpen = !state.isPropertiesPanelOpen;
    },

    setPropertiesPanelOpen: (state, action: PayloadAction<boolean>) => {
      state.isPropertiesPanelOpen = action.payload;
    },

    // Drag and drop not used
    setDraggedItem: (state, action: PayloadAction<string | null>) => {
      state.draggedItemId = action.payload;
    },

    // Clipboard operations
    copyItem: (state, action: PayloadAction<Item>) => {
      state.clipboard = { ...action.payload };
    },

    clearClipboard: (state) => {
      state.clipboard = null;
    },

    // Undo/Redo
    addToUndoStack: (state, action: PayloadAction<Item>) => {
      state.undoStack.push({ ...action.payload });
      // Limit undo stack size
      if (state.undoStack.length > 50) {
        state.undoStack.shift();
      }
      // Clear redo stack when new action is performed
      state.redoStack = [];
    },

    undo: (state) => {
      if (state.undoStack.length > 0) {
        const lastState = state.undoStack.pop();

        if (lastState && state.selectedItem) {
          state.redoStack.push({ ...state.selectedItem });
          state.selectedItem = lastState;
        }
      }
    },

    redo: (state) => {
      if (state.redoStack.length > 0) {
        const nextState = state.redoStack.pop();

        if (nextState && state.selectedItem) {
          state.undoStack.push({ ...state.selectedItem });
          state.selectedItem = nextState;
        }
      }
    },

    // Reset all properties
    resetProperties: (state) => {
      state.textProperties = DEFAULT_TEXT_PROPERTIES;
      state.videoProperties = DEFAULT_VIDEO_PROPERTIES;
      state.solidProperties = DEFAULT_SOLID_PROPERTIES;
    },

    // Clear selection
    clearSelection: (state) => {
      state.selectedItemId = null;
      state.selectedItem = null;
    },

    // Add new text item
    addTextItem: (
      state,
      action: PayloadAction<{
        item: TextItem;
        trackName?: string;
      }>,
    ) => {
      const { item, trackName = "Text Layer" } = action.payload;

      // Find existing text track or create new one
      let textTrack = state.tracks.find(
        (track) =>
          track.name.startsWith("Text") && track.name.includes("Layer"),
      );

      if (!textTrack) {
        // Create new text track
        textTrack = {
          id: `track-${Date.now()}`,
          name: `Text Layer ${state.tracks.length + 1}`,
          zIndex: state.tracks.length + 1,
          items: [],
        };
        state.tracks.unshift(textTrack);
      }

      // Add item to track
      textTrack.items.unshift(item);

      // Select the new item
      state.selectedItemId = item.id;
      state.selectedItem = item;

      // Load text properties
      state.textProperties = {
        ...state.textProperties,
        color: item.color || state.textProperties.color,
        background: {
          ...state.textProperties.background,
          color:
            item.background?.color ||
            state.textProperties.background?.color ||
            "",
          enabled:
            item.background?.enabled !== undefined
              ? item.background.enabled
              : state.textProperties.background?.enabled || false,
        },
        fontSize: item.fontSize || state.textProperties.fontSize,
        fontFamily: item.fontFamily || state.textProperties.fontFamily,
        fontWeight: item.fontWeight || state.textProperties.fontWeight,
        textAlign: item.textAlign || state.textProperties.textAlign,
        fontStyle: item.fontStyle || state.textProperties.fontStyle,
        textDecoration:
          item.textDecoration || state.textProperties.textDecoration,
        lineHeight: item.lineHeight || state.textProperties.lineHeight,
        letterSpacing: item.letterSpacing || state.textProperties.letterSpacing,
        // opacity: item.opacity || state.textProperties.opacity,
      };
      // state.isTextEditing = true;
    },

    setIsTextEditing: (state, action: PayloadAction<boolean>) => {
      state.isTextEditing = action.payload;
    },

    setCurrentFrameRedux: (state, action: PayloadAction<number>) => {
      state.currentFrame = action.payload;
    },

    setIsSplitting: (state, action: PayloadAction<boolean>) => {
      state.isSplitting = action.payload;
    },

    splitItem: (
      state,
      action: PayloadAction<{
        itemId: string;
        splitFrame: number;
      }>,
    ) => {
      const { itemId, splitFrame } = action.payload;

      state.tracks.forEach((track) => {
        const itemIndex = track.items.findIndex((item) => item.id === itemId);

        if (itemIndex !== -1) {
          const originalItem = track.items[itemIndex];

          // Calculate split position relative to item start
          const relativeFrame = splitFrame - originalItem.from;

          // Don't split if too close to edges
          if (
            relativeFrame <= 5 ||
            relativeFrame >= originalItem.durationInFrames - 5
          ) {
            return;
          }

          // Create two new items
          const leftItem: Item = {
            ...originalItem,
            id: `${originalItem.id}-left-${Date.now()}`,
            durationInFrames: relativeFrame,
            // For video items, adjust video end frame
            ...(originalItem.type === "video" && {
              videoEndFrame:
                (originalItem.videoStartFrame || 0) + relativeFrame,
            }),
          };

          const rightItem: Item = {
            ...originalItem,
            id: `${originalItem.id}-right-${Date.now()}`,
            from: splitFrame,
            durationInFrames: originalItem.durationInFrames - relativeFrame,
            // For video items, adjust video start frame
            ...(originalItem.type === "video" && {
              videoStartFrame:
                (originalItem.videoStartFrame || 0) + relativeFrame,
            }),
          };

          // Replace original item with two split items
          track.items.splice(itemIndex, 1, leftItem, rightItem);

          // Update selected item to the right part
          state.selectedItem = rightItem;
          state.selectedItemId = rightItem.id;
        }
      });

      // Turn off splitting mode
      state.isSplitting = false;
    },

    // New reducers for deleting items
    deleteItem: (state, action: PayloadAction<string>) => {
      const itemId = action.payload;

      // Remove item from tracks and filter out empty tracks
      state.tracks = state.tracks
        .map((track) => ({
          ...track,
          items: track.items.filter((item) => item.id !== itemId),
        }))
        .filter((track) => track.items.length > 0); // Remove tracks with no items

      // Clear selection if deleted item was selected
      if (state.selectedItemId === itemId) {
        state.selectedItemId = null;
        state.selectedItem = null;
      }

      // Clear clipboard if deleted item was in clipboard
      if (state.clipboard?.id === itemId) {
        state.clipboard = null;
      }
    },

    deleteSelectedItem: (state) => {
      if (state.selectedItem) {
        const itemId = state.selectedItem.id;

        // Remove item from tracks and filter out empty tracks
        state.tracks = state.tracks
          .map((track) => ({
            ...track,
            items: track.items.filter((item) => item.id !== itemId),
          }))
          .filter((track) => track.items.length > 0); // Remove tracks with no items

        // Clear selection
        state.selectedItemId = null;
        state.selectedItem = null;

        // Clear clipboard if deleted item was in clipboard
        if (state.clipboard?.id === itemId) {
          state.clipboard = null;
        }
      }
    },

    // Delete a single track by ID
    deleteTrack: (state, action: PayloadAction<string>) => {
      const trackId = action.payload;

      // Remove the track
      state.tracks = state.tracks.filter((track) => track.id !== trackId);

      // Clear selection if selected item was in the deleted track
      if (state.selectedItem) {
        const itemStillExists = state.tracks.some((track) =>
          track.items.some((item) => item.id === state.selectedItem!.id),
        );

        if (!itemStillExists) {
          state.selectedItemId = null;
          state.selectedItem = null;
        }
      }

      // Clear clipboard if clipboard item was in the deleted track
      if (state.clipboard) {
        const clipboardItemStillExists = state.tracks.some((track) =>
          track.items.some((item) => item.id === state.clipboard!.id),
        );

        if (!clipboardItemStillExists) {
          state.clipboard = null;
        }
      }
    },

    // Delete all tracks
    deleteAllTracks: (state) => {
      state.tracks = [];
      state.selectedItemId = null;
      state.selectedItem = null;
      state.clipboard = null;
      state.compositionDurationInFrames = 500;
    },

    loadStoredData: (state, action: PayloadAction<string | undefined>) => {
      const projectId = action.payload;

      if (!projectId) {
        console.warn("Cannot load stored data: No project ID provided");
        state.isLoading = false;

        return;
      }

      if (typeof window !== "undefined") {
        try {
          state.isLoading = true;
          state.tracks = [];
          const { tracks, timestamp } = loadTracksFromStorage(projectId);

          // Check data freshness (7 days)
          const isDataFresh =
            timestamp && Date.now() - timestamp < 7 * 24 * 60 * 60 * 1000;

          if (tracks && tracks.length > 0 && isDataFresh) {
            state.tracks = tracks;

            // Update composition duration based on loaded tracks
            let maxEndFrame = 500;

            tracks.forEach((track) => {
              track.items.forEach((item) => {
                const endFrame = item.from + item.durationInFrames;

                if (endFrame > maxEndFrame) maxEndFrame = endFrame;
              });
            });
            state.compositionDurationInFrames = maxEndFrame;
          }
        } catch (error) {
          console.error(
            `Failed to load tracks from localStorage for project ${projectId}:`,
            error,
          );
        } finally {
          state.isLoading = false;
        }
      }
    },

    clearStoredDataForProject: (state, action: PayloadAction<string>) => {
      const projectId = action.payload;

      if (typeof window !== "undefined") {
        import("@/utils/storage").then(({ clearStoredTracks }) => {
          clearStoredTracks(projectId);
        });
      }

      state.tracks = initialTracks;
      state.selectedItemId = null;
      state.selectedItem = null;
      state.compositionDurationInFrames = 500;
    },

    // Add this new reducer to auto-update composition duration
    updateCompositionDuration: (state) => {
      let maxEndFrame = 0;

      state.tracks.forEach((track) => {
        track.items.forEach((item) => {
          const endFrame = item.from + item.durationInFrames;

          if (endFrame > maxEndFrame) {
            maxEndFrame = endFrame;
          }
        });
      });

      // Set minimum duration and update
      const newDuration = Math.max(maxEndFrame, 500);

      if (newDuration !== state.compositionDurationInFrames) {
        state.compositionDurationInFrames = newDuration;
      }
    },

    resetEditingState: (state) => {
      return {
        ...initialState,
        isLoading: false,
        tracks: [], // Make sure tracks are empty
        canvasProperties: DEFAULT_CANVAS_PROPERTIES,
        textProperties: DEFAULT_TEXT_PROPERTIES,
        videoProperties: DEFAULT_VIDEO_PROPERTIES,
        solidProperties: DEFAULT_SOLID_PROPERTIES,
        compositionDurationInFrames: 500,
      };
    },
  },
});

export const {
  setCurrentTool,
  setSelectedItem,
  setTracks,
  updateTextProperties,
  updateTextProperty,
  updateVideoProperties,
  updateVideoProperty,
  updateSolidProperties,
  updateSolidProperty,
  togglePropertiesPanel,
  setPropertiesPanelOpen,
  setDraggedItem,
  copyItem,
  clearClipboard,
  addToUndoStack,
  undo,
  redo,
  resetProperties,
  clearSelection,
  addTextItem,
  setIsTextEditing,
  setCurrentFrameRedux,
  setIsSplitting,
  splitItem,
  deleteItem,
  deleteSelectedItem,
  setIsCropping,
  setCompositionDuration,
  clearStoredDataForProject,
  loadStoredData,
  setIsLoading,
  updateCompositionDuration,
  deleteTrack,
  deleteAllTracks,
  resetEditingState,
} = editingSlice.actions;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export default editingSlice.reducer;
