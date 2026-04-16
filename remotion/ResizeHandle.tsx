import React, { useCallback, useMemo, useRef } from "react";
import { useCurrentScale } from "remotion";
import { isTextItem, type Item, type TextItem } from "@/types/remotionType";
import { calculateItemDimensions } from "@/utils/textDimensions";
import {
  useAppDispatch,
  updateTextProperty,
  setSelectedItem,
} from "@/store/slices/editingSlice";

const HANDLE_SIZE = 8;

export const ResizeHandle: React.FC<{
  type: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  setItem: (itemId: string, updater: (item: Item) => Item) => void;
  item: Item;
}> = ({ type, setItem, item }) => {
  const scale = useCurrentScale();
  const size = Math.round(HANDLE_SIZE / scale);
  const borderSize = 1 / scale;
  const dispatch = useAppDispatch();

  // Move useRef to the top level of the component
  const updatedItemRef = useRef<Item | null>(null);

  if (item.type === "audio") return null;

  const sizeStyle: React.CSSProperties = useMemo(
    () => ({
      position: "absolute",
      height: size,
      width: size,
      backgroundColor: "white",
      border: `${borderSize}px solid #89FF14`,
      borderRadius: "30%",
    }),
    [borderSize, size],
  );

  const margin = -size / 2 - borderSize;

  const getHandleStyle = (): React.CSSProperties => {
    const baseStyle = { ...sizeStyle };

    switch (type) {
      case "top-left":
        return {
          ...baseStyle,
          marginLeft: margin,
          marginTop: margin,
          cursor: "nwse-resize",
        };
      case "top-right":
        return {
          ...baseStyle,
          marginTop: margin,
          marginRight: margin,
          right: 0,
          cursor: "nesw-resize",
        };
      case "bottom-left":
        return {
          ...baseStyle,
          marginBottom: margin,
          marginLeft: margin,
          bottom: 0,
          cursor: "nesw-resize",
        };
      case "bottom-right":
        return {
          ...baseStyle,
          marginBottom: margin,
          marginRight: margin,
          right: 0,
          bottom: 0,
          cursor: "nwse-resize",
        };
      default:
        throw new Error("Unknown handle type: " + type);
    }
  };

  const calculateNewDimensions = (
    offsetX: number,
    offsetY: number,
    initialWidth: number,
    initialHeight: number,
    initialLeft: number,
    initialTop: number,
  ) => {
    const isLeft = type.includes("left");
    const isTop = type.includes("top");

    let newWidth = isLeft ? initialWidth - offsetX : initialWidth + offsetX;
    let newHeight = isTop ? initialHeight - offsetY : initialHeight + offsetY;
    let newLeft = isLeft ? initialLeft + offsetX : initialLeft;
    let newTop = isTop ? initialTop + offsetY : initialTop;

    // Apply minimum constraints
    newWidth = Math.max(50, newWidth);
    newHeight = Math.max(30, newHeight);

    // Adjust position if we hit minimum constraints
    if (newWidth === 50 && isLeft) {
      newLeft = initialLeft + (initialWidth - 50);
    }
    if (newHeight === 30 && isTop) {
      newTop = initialTop + (initialHeight - 30);
    }

    return { newWidth, newHeight, newLeft, newTop };
  };

  const calculateFontSizeScale = (
    offsetX: number,
    offsetY: number,
    initialWidth: number,
    initialHeight: number,
  ) => {
    const isLeft = type.includes("left");
    const isTop = type.includes("top");

    // Calculate the effective resize direction based on handle type
    let effectiveX = offsetX;
    let effectiveY = offsetY;

    // Normalize movement direction based on handle position
    if (isLeft) effectiveX = -offsetX;
    if (isTop) effectiveY = -offsetY;

    // Calculate scale based on the average of both dimensions
    const widthScale = 1 + effectiveX / initialWidth;
    const heightScale = 1 + effectiveY / initialHeight;

    // Use the average scale for proportional scaling
    return (widthScale + heightScale) / 2;
  };

  const onPointerDown = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (e.button !== 0) return;

      const initialX = e.clientX;
      const initialY = e.clientY;
      const initialWidth = item.width || 200;
      const initialHeight = item.height || 100;
      const initialLeft = item.left || 0;
      const initialTop = item.top || 0;
      const initialFontSize = (isTextItem(item) && item.fontSize) || 16;

      // Store last known font size to ensure we always have the latest
      let lastKnownFontSize = initialFontSize;

      const onPointerMove = (pointerMoveEvent: PointerEvent) => {
        const offsetX = (pointerMoveEvent.clientX - initialX) / scale;
        const offsetY = (pointerMoveEvent.clientY - initialY) / scale;

        const { newWidth, newHeight, newLeft, newTop } = calculateNewDimensions(
          offsetX,
          offsetY,
          initialWidth,
          initialHeight,
          initialLeft,
          initialTop,
        );

        setItem(item.id, (i) => {
          let updatedItem = {
            ...i,
            width: Math.round(newWidth),
            height: Math.round(newHeight),
            left: Math.round(newLeft),
            top: Math.round(newTop),
            isDragging: true,
          } as Item;

          // Scale font size for text items
          if (item.type === "text") {
            const scaleFactor = calculateFontSizeScale(
              offsetX,
              offsetY,
              initialWidth,
              initialHeight,
            );
            const clampedScale = Math.max(0.2, Math.min(3, scaleFactor));
            const newFontSize = Math.max(
              8,
              Math.min(200, Math.round(initialFontSize * clampedScale)),
            );

            // Only set fontSize on text items to avoid type errors
            updatedItem = {
              ...updatedItem,
              fontSize: newFontSize,
            } as TextItem;

            // Store last known font size
            lastKnownFontSize = newFontSize;

            // Update Redux state with the new font size
            dispatch(
              updateTextProperty({ key: "fontSize", value: newFontSize }),
            );

            // Optional: Blend user-dragged dimensions with calculated text dimensions
            const recalculatedDimensions = calculateItemDimensions(updatedItem);
            const blendFactor = 0.3; // 30% calculated, 70% user-controlled

            updatedItem = {
              ...updatedItem,
              width: Math.round(
                newWidth * (1 - blendFactor) +
                  recalculatedDimensions.width * blendFactor,
              ),
              height: Math.round(
                newHeight * (1 - blendFactor) +
                  recalculatedDimensions.height * blendFactor,
              ),
            };
          }

          // Store the latest updated item for use in onPointerUp
          updatedItemRef.current = updatedItem;

          return updatedItem;
        });
      };

      const onPointerUp = () => {
        // Get the most recently updated item
        const latestItem = updatedItemRef.current as TextItem;

        if (!latestItem) {
          // No resize happened or updatedItemRef wasn't set
          setItem(item.id, (i) => ({ ...i, isDragging: false }));
          window.removeEventListener("pointermove", onPointerMove);
          return;
        }

        // Set isDragging to false and preserve all other changes
        setItem(item.id, (i) => ({
          ...latestItem,
          isDragging: false,
        }));

        // If it's a text item, make sure to update Redux with all the changes
        if (item.type === "text") {
          // Update the font size in text properties
          dispatch(
            updateTextProperty({
              key: "fontSize",
              value: latestItem.fontSize || item.fontSize || 16,
            }),
          );

          // Make sure the selected item is properly updated with all changes
          dispatch(
            setSelectedItem({
              item: {
                ...latestItem,
                isDragging: false,
              },
            }),
          );
        }

        // Remove event listeners
        window.removeEventListener("pointermove", onPointerMove);
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerup", onPointerUp, { once: true });
    },
    [item, scale, setItem, type, dispatch, updatedItemRef], // Add updatedItemRef to dependencies
  );

  return <div onPointerDown={onPointerDown} style={getHandleStyle()} />;
};
