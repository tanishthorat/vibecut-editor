import type { Item } from "@/types/remotionType";

import React, { useCallback, useEffect, useMemo } from "react";
import { useCurrentScale } from "remotion";

import { TextEditor } from "../components/videoEdit/TextEditor";

import { ResizeHandle } from "./ResizeHandle";
import { RotationHandle } from "./RotationHandle";
import { CropHandler } from "./CropHandler";

import { calculateItemDimensions } from "@/utils/textDimensions";
import { useAppDispatch, useAppSelector } from "@/store/slices/editingSlice";
import { isVideoItem } from "@/types/remotionType";

export const SelectionOutline: React.FC<{
  item: Item;
  changeItem: (itemId: string, updater: (item: Item) => Item) => void;
  setSelectedItem: React.Dispatch<React.SetStateAction<string | null>>;
  selectedItem: string | null;
  isDragging: boolean;
  isTextEditing?: boolean;
  setIsTextEditing?: (isTextEditing: boolean) => void;
}> = ({
  item,
  changeItem,
  setSelectedItem,
  selectedItem,
  isDragging,
  isTextEditing,
  setIsTextEditing,
}) => {
  const scale = useCurrentScale();
  const scaledBorder = Math.ceil(0.8 / scale);
  const dispatch = useAppDispatch();
  const { selectedItem: selectedItemData } = useAppSelector(
    (state) => state.editing,
  );
  const currentFrame = useAppSelector((state) => state.editing.currentFrame);
  const { isCropping } = useAppSelector((state) => state.editing);

  const [hovered, setHovered] = React.useState(false);

  const isSelected = item.id === selectedItem;
  const isCurrentlyEditing =
    isTextEditing && isSelected && item.type === "text";
  const isVisible =
    currentFrame >= item.from &&
    currentFrame < item.from + item.durationInFrames;

  const style: React.CSSProperties = useMemo(() => {
    // Calculate transform string with rotation and flips
    const rotation = item.rotation || 0;
    const flipHorizontal = item.flip?.flipHorizontal ? -1 : 1;
    const flipVertical = item.flip?.flipVertical ? -1 : 1;

    const transformString = `rotate(${rotation}deg) scaleX(${flipHorizontal}) scaleY(${flipVertical})`;

    return {
      width: item.width || 200,
      height: item.height || 100,
      left: item.left || 0,
      top: item.top || 0,
      position: "absolute",
      outline: isCropping
        ? undefined
        : (hovered && !isDragging) || (isSelected && !isCurrentlyEditing)
          ? `${scaledBorder}px solid #89FF14`
          : undefined,
      userSelect: "none",
      touchAction: "none",
      display: isVisible ? "block" : "none",
      transform: transformString,
      transformOrigin: "center center",
    };
  }, [
    item.width,
    item.height,
    item.left,
    item.top,
    item.rotation,
    item.flip?.flipHorizontal,
    item.flip?.flipVertical,
    hovered,
    isDragging,
    isSelected,
    scaledBorder,
    isCurrentlyEditing,
    isVisible,
  ]);

  const onMouseEnter = useCallback(() => {
    if (isVisible) {
      setHovered(true);
    }
  }, [isVisible]);

  const onMouseLeave = useCallback(() => {
    setHovered(false);
  }, []);

  const startDragging = useCallback(
    (e: PointerEvent | React.MouseEvent) => {
      if (isCurrentlyEditing) return;

      const initialX = e.clientX;
      const initialY = e.clientY;
      const initialLeft = item.left || 0;
      const initialTop = item.top || 0;

      const onPointerMove = (pointerMoveEvent: PointerEvent) => {
        const offsetX = (pointerMoveEvent.clientX - initialX) / scale;
        const offsetY = (pointerMoveEvent.clientY - initialY) / scale;

        changeItem(item.id, (i) => {
          // Ensure we're returning the correct type for each item
          const updatedItem = {
            ...i,
            left: Math.round(initialLeft + offsetX),
            top: Math.round(initialTop + offsetY),
            isDragging: true,
          } as Item;

          return updatedItem;
        });
      };

      const onPointerUp = (pointerMoveEvent: PointerEvent) => {
        const offsetX = (pointerMoveEvent.clientX - initialX) / scale;
        const offsetY = (pointerMoveEvent.clientY - initialY) / scale;

        changeItem(item.id, (i) => {
          const updatedItem = {
            ...i,
            left: Math.round(initialLeft + offsetX),
            top: Math.round(initialTop + offsetY),
            isDragging: false,
          } as Item;

          return updatedItem;
        });

        window.removeEventListener("pointermove", onPointerMove);
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerup", onPointerUp, { once: true });
    },
    [item, scale, changeItem, isCurrentlyEditing],
  );

  const onPointerDown = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (e.button !== 0) return;
      if (isCurrentlyEditing) return;

      setSelectedItem(item.id);
      startDragging(e);
    },
    [item.id, item.type, setSelectedItem, startDragging, isCurrentlyEditing],
  );

  const onDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (item.type === "text" && isSelected && setIsTextEditing) {
        setIsTextEditing(true);
      }
    },
    [item.type, isSelected, setIsTextEditing],
  );

  const handleTextSave = useCallback(
    (newText: string) => {
      // Only handle text items
      if (item.type !== "text") return;

      // Calculate new dimensions only when saving
      const updatedItem = { ...item, text: newText };
      const newDimensions = calculateItemDimensions(updatedItem);

      changeItem(item.id, (i) => {
        if (i.type === "text") {
          return {
            ...i,
            text: newText,
            width: newDimensions.width,
            height: newDimensions.height,
          };
        }

        return i;
      });

      if (setIsTextEditing) {
        setIsTextEditing(false);
      }
    },
    [item, changeItem, setIsTextEditing],
  );

  const handleTextCancel = useCallback(() => {
    if (setIsTextEditing) {
      setIsTextEditing(false);
    }
  }, [setIsTextEditing]);

  // Calculate text editor style to match the exact dimensions
  const textEditorStyle: React.CSSProperties = useMemo(() => {
    // Only calculate for text items
    if (item.type !== "text") return {};

    const fontSize = item.fontSize || 16;
    const backgroundPadding = item.background?.padding || 0;
    const paddingPx = (backgroundPadding / 100) * fontSize;

    // Calculate transform string with rotation and flips
    const rotation = item.rotation || 0;
    const flipHorizontal = item.flip?.flipHorizontal ? -1 : 1;
    const flipVertical = item.flip?.flipVertical ? -1 : 1;
    const scaleValue = item.scale || 1;

    const transformString = `scale(${scaleValue}) rotate(${rotation}deg) scaleX(${flipHorizontal}) scaleY(${flipVertical})`;

    return {
      left: item.left || 0,
      top: item.top || 0,
      width: item.width || 200,
      height: item.height || 100,
      fontSize: fontSize,
      fontWeight: item.fontWeight || "normal",
      fontFamily: item.fontFamily || "Arial, sans-serif",
      fontStyle: item.fontStyle || "normal",
      textDecoration: item.textDecoration || "none",
      color: item.color || "#ffffff",
      backgroundColor:
        item.background?.enabled && item.background?.color !== "transparent"
          ? item.background.color
          : "transparent",
      textShadow: item.textShadow || "none",
      padding: paddingPx > 0 ? `${paddingPx}px` : "0",
      borderRadius: item.background?.cornerRadius
        ? `${(item.background.cornerRadius / 100) * fontSize}px`
        : "0",
      lineHeight: "1.2",
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      whiteSpace: "pre-wrap",
      wordWrap: "break-word",
      textAlign: item.textAlign,
      transform: transformString,
      transformOrigin: "center center",
    };
  }, [item]);

  useEffect(() => {
    // If there's a selected text item with empty text, start editing it
    if (
      selectedItemData &&
      selectedItemData.type === "text" &&
      selectedItemData.text === "" &&
      setIsTextEditing
    ) {
      setIsTextEditing(true);
      setHovered(false);
    }
  }, [selectedItemData, setIsTextEditing]);

  // Conditional returns after all hooks are defined

  if (item.type === "audio") {
    return null;
  }
  if (!isVisible && !isSelected) {
    return null;
  }

  return (
    <>
      <div
        data-remotion-canvas
        style={style}
        onDoubleClick={onDoubleClick}
        onPointerDown={onPointerDown}
        onPointerEnter={onMouseEnter}
        onPointerLeave={onMouseLeave}
      >
        {isSelected && !isCurrentlyEditing ? (
          <>
            {/* Only show ResizeHandle if NOT cropping and NOT video */}
            {!isCropping && (
              <>
                <ResizeHandle
                  item={item}
                  setItem={changeItem}
                  type="top-left"
                />
                <ResizeHandle
                  item={item}
                  setItem={changeItem}
                  type="top-right"
                />
                <ResizeHandle
                  item={item}
                  setItem={changeItem}
                  type="bottom-left"
                />
                <ResizeHandle
                  item={item}
                  setItem={changeItem}
                  type="bottom-right"
                />
                <RotationHandle item={item} setItem={changeItem} />
              </>
            )}
            {/* Show CropHandler if cropping and video item */}
            {isCropping && isVideoItem(item) && <CropHandler item={item} />}
          </>
        ) : null}
      </div>

      {isCurrentlyEditing && item.type === "text" && (
        <TextEditor
          item={item}
          style={textEditorStyle}
          onCancel={handleTextCancel}
          onSave={handleTextSave}
        />
      )}
    </>
  );
};
