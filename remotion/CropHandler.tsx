import React, { useCallback, useState, useMemo } from "react";
import { useCurrentScale } from "remotion";

import { useAppDispatch, useAppSelector } from "@/store/slices/editingSlice";
import { setTracks } from "@/store/slices/editingSlice";
import { isVideoItem, VideoItem } from "@/types/remotionType";

type Side = "top" | "right" | "bottom" | "left";
type Corner = "top-left" | "top-right" | "bottom-left" | "bottom-right";
type HandleType = Side | Corner;

export const CropHandler: React.FC<{
  item: VideoItem;
}> = ({ item }) => {
  const { tracks } = useAppSelector((state) => state.editing);
  const dispatch = useAppDispatch();
  const scale = useCurrentScale();

  const [isDragging, setIsDragging] = useState(false);
  const [draggedHandle, setDraggedHandle] = useState<HandleType | null>(null);

  const handleCrop = useCallback(
    (side: Side, value: number) => {
      if (!isVideoItem(item)) return;
      const newTracks = tracks.map((track) => ({
        ...track,
        items: track.items.map((trackItem) =>
          trackItem.id === item.id && isVideoItem(trackItem)
            ? {
                ...trackItem,
                cropSettings: {
                  left: trackItem.cropSettings?.left ?? 0,
                  right: trackItem.cropSettings?.right ?? 0,
                  top: trackItem.cropSettings?.top ?? 0,
                  bottom: trackItem.cropSettings?.bottom ?? 0,
                  [side]: value,
                },
              }
            : trackItem,
        ),
      }));

      dispatch(setTracks(newTracks));
    },
    [item, tracks, dispatch],
  );

  const handleCornerCrop = useCallback(
    (
      newCropSettings: Partial<{
        top: number;
        right: number;
        bottom: number;
        left: number;
      }>,
    ) => {
      if (!isVideoItem(item)) return;
      const newTracks = tracks.map((track) => ({
        ...track,
        items: track.items.map((trackItem) =>
          trackItem.id === item.id && isVideoItem(trackItem)
            ? {
                ...trackItem,
                cropSettings: {
                  left: trackItem.cropSettings?.left ?? 0,
                  right: trackItem.cropSettings?.right ?? 0,
                  top: trackItem.cropSettings?.top ?? 0,
                  bottom: trackItem.cropSettings?.bottom ?? 0,
                  ...newCropSettings,
                },
              }
            : trackItem,
        ),
      }));

      dispatch(setTracks(newTracks));
    },
    [item, tracks, dispatch],
  );

  // Get current crop values (default to 0)
  const crop = item.cropSettings;
  const topCrop = crop?.top ?? 0;
  const rightCrop = crop?.right ?? 0;
  const bottomCrop = crop?.bottom ?? 0;
  const leftCrop = crop?.left ?? 0;

  // Use item dimensions for positioning
  const width = item.width || 200;
  const height = item.height || 100;

  // Side handles style
  const baseSideHandleStyle: React.CSSProperties = useMemo(() => {
    const handleSize = Math.max(8, 12 / scale);

    return {
      position: "absolute",
      zIndex: 1001,
      backgroundColor: "white",
      border: "2px solid #89ff14",
      borderRadius: "10px",
      width: handleSize,
      height: handleSize,
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.3)",
      transition: isDragging ? "none" : "all 0.15s ease-out",
      transform: "translate(-50%, -50%)",
    };
  }, [scale, isDragging]);

  // Corner handles style
  const baseCornerHandleStyle: React.CSSProperties = useMemo(() => {
    const handleSize = Math.max(8, 12 / scale);

    return {
      position: "absolute",
      zIndex: 1002,
      backgroundColor: "white",
      border: "2px solid #89ff14",
      borderRadius: "10px",
      width: handleSize,
      height: handleSize,
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.3)",
      transition: isDragging ? "none" : "all 0.15s ease-out",
      transform: "translate(-50%, -50%)",
    };
  }, [scale, isDragging]);

  // Enhanced drag logic with corner handles
  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, handleType: HandleType) => {
      e.stopPropagation();
      e.preventDefault();

      setIsDragging(true);
      setDraggedHandle(handleType);

      const startX = e.clientX;
      const startY = e.clientY;
      const startTopCrop = topCrop;
      const startRightCrop = rightCrop;
      const startBottomCrop = bottomCrop;
      const startLeftCrop = leftCrop;

      const handlePointerMove = (ev: PointerEvent) => {
        const deltaX = (ev.clientX - startX) / scale;
        const deltaY = (ev.clientY - startY) / scale;

        // Handle different drag types
        switch (handleType) {
          case "top": {
            const newValue = Math.max(
              0,
              Math.min(height - bottomCrop - 20, startTopCrop + deltaY),
            );

            handleCrop("top", newValue);
            break;
          }
          case "bottom": {
            const newValue = Math.max(
              0,
              Math.min(height - topCrop - 20, startBottomCrop - deltaY),
            );

            handleCrop("bottom", newValue);
            break;
          }
          case "left": {
            const newValue = Math.max(
              0,
              Math.min(width - rightCrop - 20, startLeftCrop + deltaX),
            );

            handleCrop("left", newValue);
            break;
          }
          case "right": {
            const newValue = Math.max(
              0,
              Math.min(width - leftCrop - 20, startRightCrop - deltaX),
            );

            handleCrop("right", newValue);
            break;
          }
          case "top-left": {
            const newTop = Math.max(
              0,
              Math.min(height - bottomCrop - 20, startTopCrop + deltaY),
            );
            const newLeft = Math.max(
              0,
              Math.min(width - rightCrop - 20, startLeftCrop + deltaX),
            );

            handleCornerCrop({ top: newTop, left: newLeft });
            break;
          }
          case "top-right": {
            const newTop = Math.max(
              0,
              Math.min(height - bottomCrop - 20, startTopCrop + deltaY),
            );
            const newRight = Math.max(
              0,
              Math.min(width - leftCrop - 20, startRightCrop - deltaX),
            );

            handleCornerCrop({ top: newTop, right: newRight });
            break;
          }
          case "bottom-left": {
            const newBottom = Math.max(
              0,
              Math.min(height - topCrop - 20, startBottomCrop - deltaY),
            );
            const newLeft = Math.max(
              0,
              Math.min(width - rightCrop - 20, startLeftCrop + deltaX),
            );

            handleCornerCrop({ bottom: newBottom, left: newLeft });
            break;
          }
          case "bottom-right": {
            const newBottom = Math.max(
              0,
              Math.min(height - topCrop - 20, startBottomCrop - deltaY),
            );
            const newRight = Math.max(
              0,
              Math.min(width - leftCrop - 20, startRightCrop - deltaX),
            );

            handleCornerCrop({ bottom: newBottom, right: newRight });
            break;
          }
        }
      };

      const handlePointerUp = () => {
        setIsDragging(false);
        setDraggedHandle(null);
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
      };

      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
    },
    [
      scale,
      topCrop,
      rightCrop,
      bottomCrop,
      leftCrop,
      width,
      height,
      handleCrop,
      handleCornerCrop,
    ],
  );

  // Enhanced handle configuration with corners
  const handles = useMemo(
    () => [
      // Side handles
      {
        type: "top" as HandleType,
        cursor: "ns-resize",
        isCorner: false,
        style: {
          left: `${((leftCrop + (width - leftCrop - rightCrop) / 2) / width) * 100}%`,
          top: `${(topCrop / height) * 100}%`,
        },
      },
      {
        type: "bottom" as HandleType,
        cursor: "ns-resize",
        isCorner: false,
        style: {
          left: `${((leftCrop + (width - leftCrop - rightCrop) / 2) / width) * 100}%`,
          top: `${((height - bottomCrop) / height) * 100}%`,
        },
      },
      {
        type: "left" as HandleType,
        cursor: "ew-resize",
        isCorner: false,
        style: {
          left: `${(leftCrop / width) * 100}%`,
          top: `${((topCrop + (height - topCrop - bottomCrop) / 2) / height) * 100}%`,
        },
      },
      {
        type: "right" as HandleType,
        cursor: "ew-resize",
        isCorner: false,
        style: {
          left: `${((width - rightCrop) / width) * 100}%`,
          top: `${((topCrop + (height - topCrop - bottomCrop) / 2) / height) * 100}%`,
        },
      },
      // Corner handles
      {
        type: "top-left" as HandleType,
        cursor: "nw-resize",
        isCorner: true,
        style: {
          left: `${(leftCrop / width) * 100}%`,
          top: `${(topCrop / height) * 100}%`,
        },
      },
      {
        type: "top-right" as HandleType,
        cursor: "ne-resize",
        isCorner: true,
        style: {
          left: `${((width - rightCrop) / width) * 100}%`,
          top: `${(topCrop / height) * 100}%`,
        },
      },
      {
        type: "bottom-left" as HandleType,
        cursor: "sw-resize",
        isCorner: true,
        style: {
          left: `${(leftCrop / width) * 100}%`,
          top: `${((height - bottomCrop) / height) * 100}%`,
        },
      },
      {
        type: "bottom-right" as HandleType,
        cursor: "se-resize",
        isCorner: true,
        style: {
          left: `${((width - rightCrop) / width) * 100}%`,
          top: `${((height - bottomCrop) / height) * 100}%`,
        },
      },
    ],
    [leftCrop, rightCrop, topCrop, bottomCrop, width, height],
  );

  return (
    <>
      {/* Enhanced Crop Boundary */}
      <div
        style={{
          position: "absolute",
          top: `${(topCrop / height) * 100}%`,
          left: `${(leftCrop / width) * 100}%`,
          right: `${(rightCrop / width) * 100}%`,
          bottom: `${(bottomCrop / height) * 100}%`,
          border: "2px solid #89ff14",
          borderRadius: "2px",
          boxShadow:
            "0 0 0 1px rgba(255, 255, 255, 0.8), 0 2px 12px rgba(0, 0, 0, 0.3)",
          pointerEvents: "none",
          zIndex: 999,
          transition: isDragging ? "none" : "all 0.1s ease-out",
        }}
      />

      {/* Crop Handles */}
      {handles.map(({ type, cursor, style, isCorner }) => {
        const baseStyle = isCorner
          ? baseCornerHandleStyle
          : baseSideHandleStyle;

        return (
          <div
            key={type}
            style={{
              ...baseStyle,
              cursor: cursor,
              ...style,
              transform: `translate(-50%, -50%) ${draggedHandle === type ? "scale(1.2)" : "scale(1)"}`,
            }}
            onMouseEnter={(e) => {
              if (!isDragging) {
                e.currentTarget.style.transform =
                  "translate(-50%, -50%) scale(1.1)";
              }
            }}
            onMouseLeave={(e) => {
              if (!isDragging) {
                e.currentTarget.style.transform =
                  "translate(-50%, -50%) scale(1)";
              }
            }}
            onPointerDown={(e) => handlePointerDown(e, type)}
          />
        );
      })}
    </>
  );
};
