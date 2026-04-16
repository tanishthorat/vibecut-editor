import React, { useCallback, useMemo, useRef } from "react";
import { useCurrentScale } from "remotion";
import type { Item } from "@/types/remotionType";
import { RotateCw } from "lucide-react";

const HANDLE_SIZE = 16;
const HANDLE_DISTANCE = 25; // Distance from the top edge

export const RotationHandle: React.FC<{
  setItem: (itemId: string, updater: (item: Item) => Item) => void;
  item: Item;
}> = ({ setItem, item }) => {
  const scale = useCurrentScale();
  const size = Math.round(HANDLE_SIZE / scale);
  const borderSize = 1 / scale;
  const distance = HANDLE_DISTANCE / scale;

  // Store the final rotation value to preserve it
  const finalRotationRef = useRef<number>(item.rotation || 0);

  const sizeStyle: React.CSSProperties = useMemo(
    () => ({
      position: "absolute",
      height: size,
      width: size,
      backgroundColor: "#89FF14",
      border: `${borderSize}px solid white`,
      borderRadius: "50%",
      cursor: "grab",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "black",
      fontSize: size * 0.6 + "px",
    }),
    [borderSize, size],
  );

  const getHandleStyle = (): React.CSSProperties => {
    return {
      ...sizeStyle,
      top: -distance - size / 2,
      left: "50%",
      marginLeft: -size / 2,
    };
  };

  const calculateRotationAngle = (
    centerX: number,
    centerY: number,
    mouseX: number,
    mouseY: number,
  ): number => {
    const deltaX = mouseX - centerX;
    const deltaY = mouseY - centerY;
    // Convert to degrees and adjust for our coordinate system
    let angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
    // Adjust so 0° is pointing up (north)
    angle = angle + 90;
    // Normalize to 0-360 range
    if (angle < 0) angle += 360;
    return angle;
  };

  const onPointerDown = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (e.button !== 0) return;

      // Calculate the center point of the item
      const itemCenterX = (item.left || 0) + (item.width || 200) / 2;
      const itemCenterY = (item.top || 0) + (item.height || 100) / 2;

      const initialRotation = item.rotation || 0;
      finalRotationRef.current = initialRotation; // Store initial rotation

      // Calculate initial angle to determine offset
      const initialMouseX = e.clientX;
      const initialMouseY = e.clientY;

      // Convert screen coordinates to composition coordinates
      const compositionRect = e.currentTarget
        .closest("[data-remotion-canvas]")
        ?.getBoundingClientRect();
      if (!compositionRect) {
        console.warn("Could not find composition canvas element");
        return;
      }

      const scaleX = 1280 / compositionRect.width; // VIDEO_WIDTH
      const scaleY = 720 / compositionRect.height; // VIDEO_HEIGHT

      const initialCompX = (initialMouseX - compositionRect.left) * scaleX;
      const initialCompY = (initialMouseY - compositionRect.top) * scaleY;

      const initialAngle = calculateRotationAngle(
        itemCenterX,
        itemCenterY,
        initialCompX,
        initialCompY,
      );
      const angleOffset = initialRotation - initialAngle;

      const onPointerMove = (pointerMoveEvent: PointerEvent) => {
        // Convert current mouse position to composition coordinates
        const currentCompX =
          (pointerMoveEvent.clientX - compositionRect.left) * scaleX;
        const currentCompY =
          (pointerMoveEvent.clientY - compositionRect.top) * scaleY;

        // Calculate new angle
        const currentAngle = calculateRotationAngle(
          itemCenterX,
          itemCenterY,
          currentCompX,
          currentCompY,
        );
        let newRotation = currentAngle + angleOffset;

        // Normalize angle to 0-360 range
        while (newRotation < 0) newRotation += 360;
        while (newRotation >= 360) newRotation -= 360;

        // Snap to 15-degree increments when Shift is held
        if (pointerMoveEvent.shiftKey) {
          newRotation = Math.round(newRotation / 15) * 15;
        }

        // Round to 1 decimal place and store the final rotation
        const finalRotation = Math.round(newRotation * 10) / 10;
        finalRotationRef.current = finalRotation;

        setItem(item.id, (i) => ({
          ...i,
          rotation: finalRotation,
          isDragging: true,
        }));
      };

      const onPointerUp = () => {
        // Preserve the final rotation value explicitly
        const finalRotation = finalRotationRef.current;

        setItem(item.id, (i) => ({
          ...i,
          rotation: finalRotation, // Explicitly set the final rotation
          isDragging: false,
        }));

        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        document.body.style.cursor = "";
      };

      // Set cursor for rotation
      document.body.style.cursor = "grabbing";

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerup", onPointerUp, { once: true });
    },
    [item, setItem],
  );

  // Update the ref when item rotation changes externally
  React.useEffect(() => {
    if (item.rotation !== undefined) {
      finalRotationRef.current = item.rotation;
    }
  }, [item.rotation]);

  return (
    <div onPointerDown={onPointerDown} style={getHandleStyle()}>
      <RotateCw size={size * 0.8} />
    </div>
  );
};
