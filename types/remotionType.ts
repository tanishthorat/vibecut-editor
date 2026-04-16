// =============================================================================
// UTILITY TYPES
// =============================================================================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

// =============================================================================
// ENUMS AND UNION TYPES
// =============================================================================

export type ItemType = "video" | "text" | "solid" | "image" | "audio";

export type ToolType =
  | "default"
  | "media"
  | "text"
  | "select"
  | "crop"
  | "controls";

export type FontWeight =
  | "normal"
  | "bold"
  | "100"
  | "200"
  | "300"
  | "400"
  | "500"
  | "600"
  | "700"
  | "800"
  | "900";

export type FontStyle = "normal" | "italic";

export type TextDecoration = "none" | "underline" | "line-through";

export type TextAlign = "left" | "center" | "right" | "justify";

export type FitMode = "contain" | "cover" | "fill";

// =============================================================================
// BASE INTERFACES
// =============================================================================

export interface BaseProperties {
  opacity?: number;
  rotation: number;
  scale: number;
  zIndex?: number;
  isDragging: boolean;
  flip?: FlipProperties;
}

export interface PositionProperties {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface TimelineProperties {
  from: number;
  durationInFrames: number;
  videoStartFrame?: number;
  videoEndFrame?: number;
}

export interface ShadowProperties {
  enabled: boolean;
  color: string;
  offsetX?: number;
  offsetY?: number;
  blur: number;
  distance?: number;
  angle?: number;
}

export interface BorderProperties {
  width: number;
  color: string;
  radius: number;
}

export interface FadeProperties {
  enabled: boolean;
  fadeInDuration: number;
  fadeOutDuration: number;
}

export interface BackgroundProperties {
  enabled: boolean;
  color?: string;
  padding?: number;
  cornerRadius?: number;
}

export interface StrokeProperties {
  enabled: boolean;
  color: string;
  width: number;
}

// =============================================================================
// VISUAL EFFECTS
// =============================================================================

export interface VisualEffects {
  blur: number;
  brightness: number;
  contrast: number;
  saturation: number;
}

export interface FlipProperties {
  flipHorizontal?: boolean;
  flipVertical?: boolean;
}

// =============================================================================
// TYPOGRAPHY
// =============================================================================

export interface TypographyProperties {
  fontFamily: string;
  fontSize: number;
  fontWeight: FontWeight;
  fontStyle: FontStyle;
  textDecoration: TextDecoration;
  textAlign: TextAlign;
  letterSpacing: number;
  lineHeight: number | string;
  color: string;
  shadow?: ShadowProperties;
}

export interface TextStyleProperties extends TypographyProperties {
  textShadow?: string;
  background?: BackgroundProperties;
  stroke?: StrokeProperties;
}

// =============================================================================
// MEDIA PROPERTIES
// =============================================================================

export interface VideoProperties extends VisualEffects {
  src: string;
  volume: number;
  playbackRate: number;
  fadeInOut: FadeProperties;
  title?: string;
  originalDurationInFrames?: number;
  cropSettings?: {
    left: number;
    right: number;
    top: number;
    bottom: number;
  };
}

export interface AudioProperties {
  src: string;
  volume: number;
  fadeInOut?: FadeProperties;
  playbackRate: number;
  title?: string;
}

export interface ImageProperties extends VisualEffects {
  src: string;

  title?: string;
}

export interface SolidProperties {
  backgroundColor: string;
  borderRadius: number;
  border: BorderProperties;
  shadow: ShadowProperties;
}

// =============================================================================
// ITEM DEFINITIONS
// =============================================================================

export interface BaseItem
  extends BaseProperties,
    PositionProperties,
    TimelineProperties {
  id: string;
  type: ItemType;
}

export interface TextItem extends BaseItem, TextStyleProperties {
  type: "text";
  text: string;
  // Deprecated properties for backward compatibility
  // textColor?: string;
  // backgroundColor?: string;
  // backgroundPadding?: number;
  // backgroundCornerRadius?: number;
}

export interface VideoItem extends BaseItem, VideoProperties {
  type: "video";
}

export interface ImageItem extends BaseItem, ImageProperties {
  type: "image";
}

export interface AudioItem extends BaseItem, AudioProperties {
  type: "audio";
  // Audio items don't need visual positioning in canvas
  left: 0;
  top: 0;
  width: 0;
  height: 0;
}

export interface SolidItem extends BaseItem, SolidProperties {
  type: "solid";
}

// Union type for all items
export type Item = TextItem | VideoItem | ImageItem | AudioItem | SolidItem;

// =============================================================================
// TRACK AND TIMELINE
// =============================================================================

export interface Track {
  id?: string;
  name: string;
  items: Item[];
  zIndex: number;
  visible?: boolean;
  locked?: boolean;
  muted?: boolean;
}

export interface CanvasProperties {
  width: number;
  height: number;
  backgroundColor: string;
  fitMode: FitMode;
  fps: number;
  durationInFrames: number;
}

// =============================================================================
// UI STATE AND PROPERTY PANELS
// =============================================================================

export interface TextProperties extends TextStyleProperties {
  // Additional UI-specific properties if needed
}

export interface VideoEditProperties
  extends Pick<
      VideoProperties,
      | "volume"
      | "playbackRate"
      | "brightness"
      | "contrast"
      | "saturation"
      | "blur"
    >,
    Pick<BaseProperties, "opacity" | "rotation" | "scale"> {}

export interface SolidEditProperties
  extends Pick<SolidProperties, "backgroundColor" | "borderRadius">,
    Pick<BaseProperties, "opacity"> {
  borderWidth: number;
  borderColor: string;
  shadowEnabled: boolean;
  shadowColor: string;
  shadowOffsetX: number;
  shadowOffsetY: number;
  shadowBlur: number;
}

export interface EditingState {
  // UI State
  isCropping: boolean;
  currentTool: ToolType;
  selectedItemId: string | null;
  selectedItem: Item | null;
  isPropertiesPanelOpen: boolean;
  isTextEditing: boolean;
  isSplitting: boolean;
  draggedItemId: string | null;
  clipboard: Item | null;
  currentFrame: number;
  compositionDurationInFrames: number;

  // Canvas and Properties
  canvasProperties: CanvasProperties;
  textProperties: TextProperties;
  videoProperties: VideoEditProperties;
  solidProperties: SolidEditProperties;

  // History and Tracks
  undoStack: Item[];
  redoStack: Item[];
  tracks: Track[];
  isLoading: boolean;
}

// =============================================================================
// DRAG AND DROP
// =============================================================================

export interface DragData {
  type: ItemType;
  src?: string;
  title?: string;
  duration?: number;
  data?: any;
}

export interface DragState {
  dragData: DragData | null;
  isDragging: boolean;
}

// =============================================================================
// FACTORY CONFIGURATION TYPES
// =============================================================================

export interface BaseItemConfig
  extends Partial<BaseProperties>,
    Partial<PositionProperties>,
    Partial<TimelineProperties> {}

export interface VideoItemConfig
  extends BaseItemConfig,
    DeepPartial<VideoProperties> {
  src: string;
}

export interface TextItemConfig
  extends BaseItemConfig,
    DeepPartial<TextStyleProperties> {
  text?: string;
}

export interface SolidItemConfig
  extends BaseItemConfig,
    DeepPartial<SolidProperties> {}

export interface ImageItemConfig
  extends BaseItemConfig,
    DeepPartial<ImageProperties> {
  src: string;
}

export interface AudioItemConfig
  extends BaseItemConfig,
    DeepPartial<AudioProperties> {
  src: string;
}

export type CreateItemConfig<T extends ItemType> = T extends "text"
  ? TextItemConfig
  : T extends "video"
    ? VideoItemConfig
    : T extends "image"
      ? ImageItemConfig
      : T extends "audio"
        ? AudioItemConfig
        : T extends "solid"
          ? SolidItemConfig
          : never;

// =============================================================================
// TYPE GUARDS
// =============================================================================

export function isTextItem(item: Item): item is TextItem {
  return item.type === "text";
}

export function isVideoItem(item: Item): item is VideoItem {
  return item.type === "video";
}

export function isImageItem(item: Item): item is ImageItem {
  return item.type === "image";
}

export function isAudioItem(item: Item): item is AudioItem {
  return item.type === "audio";
}

export function isSolidItem(item: Item): item is SolidItem {
  return item.type === "solid";
}

export function isMediaItem(
  item: Item,
): item is VideoItem | ImageItem | AudioItem {
  return isVideoItem(item) || isImageItem(item) || isAudioItem(item);
}

export function hasVisualEffects(item: Item): item is VideoItem | ImageItem {
  return isVideoItem(item) || isImageItem(item);
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

export function getItemTitle(item: Item): string {
  switch (item.type) {
    case "text":
      return item.text || "Text Layer";
    case "video":
    case "image":
    case "audio":
      return item.title || `${item.type} Layer`;
    case "solid":
      return "Solid Layer";
    default:
      return "Layer";
  }
}

export function getItemDuration(item: Item): number {
  return item.durationInFrames;
}

export function getItemEndFrame(item: Item): number {
  return item.from + item.durationInFrames;
}

export function isItemVisibleAtFrame(item: Item, frame: number): boolean {
  return frame >= item.from && frame < getItemEndFrame(item);
}

// =============================================================================
// CONSTANTS
// =============================================================================

export const DEFAULT_CANVAS_PROPERTIES: CanvasProperties = {
  width: 1920,
  height: 1080,
  backgroundColor: "#000000",
  fitMode: "cover",
  fps: 30,
  durationInFrames: 900, // 30 seconds at 30fps
} as const;

export const DEFAULT_ITEM_DURATION = 150; // 5 seconds at 30fps
export const MIN_ITEM_DURATION = 30; // 1 second at 30fps
export const MAX_UNDO_STACK_SIZE = 50;

export const DEFAULT_TEXT_PROPERTIES: TextProperties = {
  fontFamily: "Inter",
  fontSize: 32,
  fontWeight: "normal",
  fontStyle: "normal",
  textDecoration: "none",
  textAlign: "left",
  color: "#ffffff",
  letterSpacing: 0,
  lineHeight: 1.2,
  textShadow: "",
  background: {
    enabled: false,
    color: "#000000",
    padding: 0,
    cornerRadius: 0,
  },
  stroke: {
    enabled: false,
    color: "#000000",
    width: 1,
  },
} as const;

export const DEFAULT_VIDEO_PROPERTIES: VideoEditProperties = {
  volume: 1,
  playbackRate: 1,
  brightness: 1,
  contrast: 1,
  saturation: 1,
  blur: 0,
  opacity: 1,
  scale: 1,
  rotation: 0,
} as const;

export const DEFAULT_SOLID_PROPERTIES: SolidEditProperties = {
  backgroundColor: "#1f2937",
  opacity: 1,
  borderRadius: 0,
  borderWidth: 0,
  borderColor: "#000000",
  shadowEnabled: false,
  shadowColor: "#000000",
  shadowOffsetX: 0,
  shadowOffsetY: 0,
  shadowBlur: 0,
} as const;

export const DEFAULT_AUDIO_PROPERTIES: AudioProperties = {
  src: "/music/violin.mp3",
  volume: 1,
  playbackRate: 1,
  title: "Audio Layer",
};

// =============================================================================
// MIGRATION HELPERS (for backward compatibility)
// =============================================================================

// export function migrateTextItem(oldItem: any): TextItem {
//   return {
//     ...oldItem,
//     color: oldItem.textColor || oldItem.color || DEFAULT_TEXT_PROPERTIES.color,
//     background: {
//       enabled: !!oldItem.backgroundColor,
//       color:
//         oldItem.backgroundColor || DEFAULT_TEXT_PROPERTIES.background.color,
//       padding:
//         oldItem.backgroundPadding || DEFAULT_TEXT_PROPERTIES.background.padding,
//       cornerRadius:
//         oldItem.backgroundCornerRadius ||
//         DEFAULT_TEXT_PROPERTIES.background.cornerRadius,
//     },
//     stroke: oldItem.stroke || DEFAULT_TEXT_PROPERTIES.stroke,
//   };
// }

export function migrateVideoItem(oldItem: any): VideoItem {
  return {
    ...oldItem,
    flip: {
      horizontal: oldItem.flipHorizontal || false,
      vertical: oldItem.flipVertical || false,
    },
  };
}

export function migrateSolidItem(oldItem: any): SolidItem {
  return {
    ...oldItem,
    border: {
      width: oldItem.borderWidth || 0,
      color: oldItem.borderColor || "#000000",
      radius: oldItem.borderRadius || 0,
    },
    shadow: {
      enabled: oldItem.shadowEnabled || false,
      color: oldItem.shadowColor || "#000000",
      offsetX: oldItem.shadowOffsetX || 0,
      offsetY: oldItem.shadowOffsetY || 0,
      blur: oldItem.shadowBlur || 0,
    },
  };
}
