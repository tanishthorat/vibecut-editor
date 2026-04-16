import {
  Item,
  TextItem,
  VideoItem,
  SolidItem,
  ImageItem,
  AudioItem,
  Track,
  CanvasProperties,
  TextItemConfig,
  VideoItemConfig,
  SolidItemConfig,
  ImageItemConfig,
  AudioItemConfig,
  ItemType,
  CreateItemConfig,
  DEFAULT_ITEM_DURATION,
  DEFAULT_TEXT_PROPERTIES,
  DragData,
} from "@/types/remotionType";

// Helper function to generate unique IDs
export function generateId(prefix: string = "item"): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get maximum zIndex from tracks
 */
export function getMaxZIndex(tracks: Track[]): number {
  return Math.max(
    ...tracks.flatMap((track) => track.items.map((item) => item.zIndex ?? 1)),
    0,
  );
}

/**
 * Parse duration string to frames
 */
export function parseDurationToFrames(duration: string, fps: number): number {
  const parts = duration.split(":");

  if (parts.length === 2) {
    const minutes = parseInt(parts[0]);
    const seconds = parseInt(parts[1]);

    return (minutes * 60 + seconds) * fps;
  }

  return DEFAULT_ITEM_DURATION;
}

/**
 * Create a text item
 */
export function createTextItem(
  config: TextItemConfig,
  canvasProperties: CanvasProperties,
  maxZIndex: number = 0,
): TextItem {
  const defaultWidth = 200;
  const fontSize = config.fontSize ?? DEFAULT_TEXT_PROPERTIES.fontSize;
  const defaultHeight = Math.max(40, fontSize * 1.5);

  return {
    ...DEFAULT_TEXT_PROPERTIES,
    ...config,
    id: generateId("text"),
    type: "text",
    text: config.text ?? "",
    from: config.from ?? 0,
    durationInFrames: config.durationInFrames ?? DEFAULT_ITEM_DURATION,
    left: config.left ?? (canvasProperties.width - defaultWidth) / 2,
    top: config.top ?? (canvasProperties.height - defaultHeight) / 2,
    width: config.width ?? defaultWidth,
    height: config.height ?? defaultHeight,
    zIndex: config.zIndex ?? maxZIndex + 1,
    isDragging: config.isDragging ?? false,
    rotation: config.rotation ?? 0,
    scale: config.scale ?? 1,
  };
}

/**
 * Create a video item
 */
export function createVideoItem(
  config: VideoItemConfig,
  canvasProperties: CanvasProperties,
  maxZIndex: number = 0,
): VideoItem {
  const durationInFrames = config.durationInFrames ?? DEFAULT_ITEM_DURATION;

  return {
    id: generateId("video"),
    type: "video",
    src: config.src!,
    title: config.title,
    from: config.from ?? 0,
    durationInFrames,
    originalDurationInFrames: config.durationInFrames ?? DEFAULT_ITEM_DURATION, // Store the original duration
    videoStartFrame: config.videoStartFrame ?? 0,
    videoEndFrame: config.videoEndFrame ?? durationInFrames,
    left: config.left ?? 0,
    top: config.top ?? 0,
    width: config.width ?? canvasProperties.width,
    height: config.height ?? canvasProperties.height,
    opacity: config.opacity ?? 1,
    zIndex: config.zIndex ?? maxZIndex + 1,
    volume: config.volume ?? 1,
    playbackRate: config.playbackRate ?? 1,
    brightness: config.brightness ?? 1,
    contrast: config.contrast ?? 1,
    saturation: config.saturation ?? 1,
    blur: config.blur ?? 0,
    rotation: config.rotation ?? 0,
    scale: config.scale ?? 1,
    flip: config.flip ?? { flipHorizontal: false, flipVertical: false },
    fadeInOut: {
      enabled: false,
      fadeInDuration: 30,
      fadeOutDuration: 30,
    },
    isDragging: config.isDragging ?? false,
  };
}

/**
 * Create a solid item
 */
export function createSolidItem(
  config: SolidItemConfig,
  canvasProperties: CanvasProperties,
  maxZIndex: number = 0,
): SolidItem {
  return {
    id: generateId("solid"),
    type: "solid",
    backgroundColor: config.backgroundColor ?? "#1f2937",
    borderRadius: config.borderRadius ?? 0,
    border: {
      width: 0,
      color: "#000000",
      radius: 0,
    },
    shadow: {
      enabled: false,
      color: "#000000",
      offsetX: 0,
      offsetY: 0,
      blur: 0,
    },
    from: config.from ?? 0,
    durationInFrames: config.durationInFrames ?? DEFAULT_ITEM_DURATION,
    left: config.left ?? 50,
    top: config.top ?? 50,
    width: config.width ?? 200,
    height: config.height ?? 100,
    opacity: config.opacity ?? 1,
    zIndex: config.zIndex ?? maxZIndex + 1,
    rotation: config.rotation ?? 0,
    scale: config.scale ?? 1,
    isDragging: config.isDragging ?? false,
  };
}

/**
 * Create an image item
 */
export function createImageItem(
  config: ImageItemConfig,
  canvasProperties: CanvasProperties,
  maxZIndex: number = 0,
): ImageItem {
  return {
    id: generateId("image"),
    type: "image",
    src: config.src!,
    title: config.title,
    from: config.from ?? 0,
    durationInFrames: config.durationInFrames ?? DEFAULT_ITEM_DURATION,
    left: config.left ?? 0,
    top: config.top ?? 0,
    width: config.width ?? canvasProperties.width,
    height: config.height ?? canvasProperties.height,
    opacity: config.opacity ?? 1,
    zIndex: config.zIndex ?? maxZIndex + 1,
    rotation: config.rotation ?? 0,
    scale: config.scale ?? 1,
    brightness: config.brightness ?? 1,
    contrast: config.contrast ?? 1,
    saturation: config.saturation ?? 1,
    blur: config.blur ?? 0,
    flip: config.flip ?? { flipHorizontal: false, flipVertical: false },
    isDragging: config.isDragging ?? false,
  };
}

/**
 * Create an audio item
 */
export function createAudioItem(
  config: AudioItemConfig,
  canvasProperties: CanvasProperties,
  maxZIndex: number = 0,
): AudioItem {
  return {
    id: generateId("audio"),
    type: "audio",
    src: config.src!,
    title: config.title,
    from: config.from ?? 0,
    durationInFrames: config.durationInFrames ?? DEFAULT_ITEM_DURATION,
    left: 0, // Audio items don't have visual positioning
    top: 0,
    width: 0,
    height: 0,
    opacity: config.opacity ?? 1,
    zIndex: config.zIndex ?? maxZIndex + 1,
    rotation: 0,
    scale: 1,
    volume: config.volume ?? 1,
    playbackRate: config.playbackRate ?? 1,
    fadeInOut: {
      enabled: false,
      fadeInDuration: 0,
      fadeOutDuration: 0,
    },
    isDragging: config.isDragging ?? false,
  };
}

/**
 * Factory function to create any type of item
 */
export function createItem<T extends ItemType>(
  type: T,
  config: CreateItemConfig<T>,
  canvasProperties: CanvasProperties,
  maxZIndex: number = 0,
): Extract<Item, { type: T }> {
  switch (type) {
    case "text":
      return createTextItem(
        config as TextItemConfig,
        canvasProperties,
        maxZIndex,
      ) as any;
    case "video":
      return createVideoItem(
        config as VideoItemConfig,
        canvasProperties,
        maxZIndex,
      ) as any;
    case "solid":
      return createSolidItem(
        config as SolidItemConfig,
        canvasProperties,
        maxZIndex,
      ) as any;
    case "image":
      return createImageItem(
        config as ImageItemConfig,
        canvasProperties,
        maxZIndex,
      ) as any;
    case "audio":
      return createAudioItem(
        config as AudioItemConfig,
        canvasProperties,
        maxZIndex,
      ) as any;
    default:
      throw new Error(`Unknown item type: ${type}`);
  }
}

/**
 * Create a video item from drag data
 */
export function createVideoItemFromDragData(
  dragData: DragData,
  framePosition: number,
  canvasProperties: CanvasProperties,
  tracks: Track[],
  fps: number,
): VideoItem {
  const maxZIndex = getMaxZIndex(tracks);
  const durationInFrames = dragData.duration;

  return createVideoItem(
    {
      src: dragData.src || "",
      title: dragData.title,
      from: Math.max(0, framePosition),
      durationInFrames,
      videoEndFrame: durationInFrames,
    },
    canvasProperties,
    maxZIndex,
  );
}

/**
 * Generic factory function that handles all item types including audio
 */
export function createItemFromDragData(
  dragData: DragData,
  framePosition: number,
  canvasProperties: CanvasProperties,
  tracks: Track[],
  fps: number,
): Item {
  const maxZIndex = getMaxZIndex(tracks);
  const durationInFrames = dragData.duration;

  const baseConfig = {
    from: Math.max(0, framePosition),
    durationInFrames,
  };

  switch (dragData.type) {
    case "video":
      return createVideoItem(
        {
          ...baseConfig,
          src: dragData.src || "",
          title: dragData.title,
          videoEndFrame: durationInFrames,
        },
        canvasProperties,
        maxZIndex,
      );

    case "image":
      return createImageItem(
        {
          ...baseConfig,
          src: dragData.src || "",
          title: dragData.title,
        },
        canvasProperties,
        maxZIndex,
      );

    case "audio":
      return createAudioItem(
        {
          ...baseConfig,
          src: dragData.src || "",
          title: dragData.title,
        },
        canvasProperties,
        maxZIndex,
      );

    case "text":
      return createTextItem(
        {
          ...baseConfig,
          text: dragData.title || "New Text",
        },
        canvasProperties,
        maxZIndex,
      );

    case "solid":
      return createSolidItem(
        {
          ...baseConfig,
        },
        canvasProperties,
        maxZIndex,
      );

    default:
      throw new Error(`Unsupported item type: ${dragData.type}`);
  }
}
