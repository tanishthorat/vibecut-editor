import React, { useCallback } from "react";
import { AbsoluteFill, Composition, getInputProps } from "remotion";
import { useDispatch } from "react-redux";

import { Layer } from "./Layer";
import { SortedOutlines } from "./SortedOutlines";

import {
  addTextItem,
  setIsCropping,
  useAppSelector,
} from "@/store/slices/editingSlice";
import { createTextItem, getMaxZIndex } from "@/utils/itemFactory";
import { generateId } from "@/utils/generateId";
import { Item, Track } from "@/types/remotionType";

export type CompositionProps = {
  readonly tracks: Track[];
  readonly setSelectedItem?: React.Dispatch<
    React.SetStateAction<string | null>
  >;
  readonly selectedItem?: string | null;
  readonly changeItem?: (itemId: string, updater: (item: Item) => Item) => void;
  currentTool: string;
  isTextEditing?: boolean;
  setIsTextEditing?: (isTextEditing: boolean) => void;
};

const layerContainer: React.CSSProperties = {
  overflow: "hidden",
};

export const MyComposition: React.FC<CompositionProps> = ({
  tracks,
  setSelectedItem,
  selectedItem,
  changeItem,
  currentTool,
  isTextEditing,
  setIsTextEditing,
}) => {
  const {
    canvasProperties,
    isLoading,
    currentFrame,
    textProperties,
    selectedItem: selectedItemData,
  } = useAppSelector((state) => state.editing);
  const dispatch = useDispatch();

  const VIDEO_WIDTH = canvasProperties.width;
  const VIDEO_HEIGHT = canvasProperties.height;

  const outer: React.CSSProperties = {
    backgroundColor: canvasProperties.backgroundColor,
  };

  const handleCreateTextItem = useCallback(
    (x: number, y: number) => {
      const newItemId = generateId("text");

      const newTextItem = createTextItem(
        {
          ...textProperties,
          from: currentFrame,
          durationInFrames: 60,
          text: "",
          left: x,
          top: y,
        },
        canvasProperties,
        getMaxZIndex(tracks),
      );

      dispatch(addTextItem({ item: newTextItem }));
      setSelectedItem?.(newTextItem.id);
    },
    [currentFrame, canvasProperties, tracks],
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.button !== 0) {
        return;
      }

      // Get click coordinates relative to the canvas
      const rect = e.currentTarget.getBoundingClientRect();

      // Calculate scale factor (actual composition dimensions vs displayed dimensions)
      const scaleX = VIDEO_WIDTH / rect.width;
      const scaleY = VIDEO_HEIGHT / rect.height;

      // Apply scale to get the correct position in composition coordinates
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;

      // Check if there's already a text item selected
      const hasSelectedTextItem =
        selectedItem &&
        tracks.some((track) =>
          track.items.some((item) => item.id === selectedItem),
        );

      // If text tool is selected and no text item is selected
      if (currentTool === "text" && !hasSelectedTextItem) {
        // Check if there's already a text item at this position
        const hasTextAtPosition = tracks.some((track) =>
          track.items.some(
            (item) =>
              item.type === "text" &&
              x >= item.left &&
              x <= item.left + item.width &&
              y >= item.top &&
              y <= item.top + item.height,
          ),
        );

        if (!hasTextAtPosition) {
          handleCreateTextItem(x, y);

          return;
        }
      }

      // Default behavior: deselect
      if (setSelectedItem && !isTextEditing) {
        dispatch(
          setIsCropping({
            isCropping: false,
            itemId: selectedItemData?.id,
          }),
        );
        setSelectedItem(null);
      }
    },
    [
      setSelectedItem,
      currentTool,
      tracks,
      selectedItem,
      isTextEditing,
      currentFrame,
    ],
  );

  // Flatten all items from all tracks and sort by z-index
  const allItems = React.useMemo(() => {
    const items = tracks.flatMap((track) =>
      track.items.map((item) => ({
        ...item,
        _renderKey: item.id,
      })),
    );

    // Sort by z-index, but bring selected item to top
    const sortedItems = items.sort((a, b) => (a.zIndex || 1) - (b.zIndex || 1));

    // Find the selected item and move it to the end (top)
    if (selectedItem) {
      const selectedIndex = sortedItems.findIndex(
        (item) => item.id === selectedItem,
      );

      if (selectedIndex > -1) {
        const selectedItemObj = sortedItems.splice(selectedIndex, 1)[0];

        sortedItems.push(selectedItemObj);
      }
    }

    return sortedItems;
  }, [tracks, selectedItem]);

  return (
    <AbsoluteFill style={outer} onPointerDown={onPointerDown}>
      <AbsoluteFill style={layerContainer}>
        {allItems.map((item) => {
          return (
            <Layer
              key={item._renderKey}
              isTextEditing={isTextEditing}
              item={item}
              selectedItem={selectedItem}
            />
          );
        })}
      </AbsoluteFill>
      {setSelectedItem && selectedItem !== undefined && changeItem && (
        <SortedOutlines
          changeItem={changeItem}
          isTextEditing={isTextEditing}
          items={allItems}
          selectedItem={selectedItem}
          setIsTextEditing={setIsTextEditing}
          setSelectedItem={setSelectedItem}
        />
      )}
    </AbsoluteFill>
  );
};

// Main composition that renders all tracks
const VideoComposition: React.FC = () => {
  const inputProps = getInputProps();
  const { tracks, canvasProperties, targetResolution } = inputProps as {
    tracks: Track[];
    canvasProperties: {
      width: number;
      height: number;
      fps: number;
      durationInFrames: number;
      backgroundColor: string;
    };
    targetResolution?: { width: number; height: number };
  };

  // Calculate scale factor if target resolution is different
  const scaleX = targetResolution
    ? targetResolution.width / canvasProperties.width
    : 1;
  const scaleY = targetResolution
    ? targetResolution.height / canvasProperties.height
    : 1;

  // Use uniform scaling to maintain aspect ratio
  const scale = Math.min(scaleX, scaleY);

  // Flatten all items from all tracks and sort by z-index
  const allItems = React.useMemo(() => {
    const items = tracks.flatMap((track) =>
      track.items.map((item) => ({
        ...item,
        _renderKey: item.id,
      })),
    );

    return items.sort((a, b) => (a.zIndex || 1) - (b.zIndex || 1));
  }, [tracks]);

  const containerStyle: React.CSSProperties = {
    backgroundColor: canvasProperties.backgroundColor,
    width: targetResolution?.width || canvasProperties.width,
    height: targetResolution?.height || canvasProperties.height,
  };

  const contentStyle: React.CSSProperties = {
    width: canvasProperties.width,
    height: canvasProperties.height,
    transform: `scale(${scale})`,
    transformOrigin: "top left",
  };

  return (
    <AbsoluteFill style={containerStyle}>
      <div style={contentStyle}>
        <AbsoluteFill>
          {allItems.map((item) => (
            <Layer key={item.id} item={item} />
          ))}
        </AbsoluteFill>
      </div>
    </AbsoluteFill>
  );
};

// Export the main composition component
export const MainComposition: React.FC = () => {
  const inputProps = getInputProps();
  const { tracks, canvasProperties, targetResolution } = inputProps as {
    tracks: Track[];
    canvasProperties: {
      width: number;
      height: number;
      fps: number;
      durationInFrames: number;
      backgroundColor: string;
    };
    targetResolution?: { width: number; height: number };
  };

  // Calculate actual duration based on tracks if they exist
  const actualDuration = React.useMemo(() => {
    if (tracks.length === 0) return canvasProperties.durationInFrames || 300;

    let maxEndFrame = 0;

    tracks.forEach((track) => {
      track.items.forEach((item) => {
        const endFrame = item.from + item.durationInFrames;

        if (endFrame > maxEndFrame) {
          maxEndFrame = endFrame;
        }
      });
    });

    return Math.max(maxEndFrame, canvasProperties.durationInFrames || 300);
  }, [tracks, canvasProperties.durationInFrames]);

  // Use target resolution for output dimensions
  const outputWidth = targetResolution?.width || canvasProperties.width || 1920;
  const outputHeight =
    targetResolution?.height || canvasProperties.height || 1080;

  return (
    <Composition
      component={VideoComposition}
      defaultProps={{
        tracks,
        canvasProperties: {
          ...canvasProperties,
          durationInFrames: actualDuration,
        },
        targetResolution,
      }}
      durationInFrames={actualDuration}
      fps={canvasProperties.fps || 30}
      height={outputHeight}
      id="Main"
      width={outputWidth}
    />
  );
};
