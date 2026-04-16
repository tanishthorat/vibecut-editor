"use client";
import React, { useRef, useState, useEffect } from "react";

interface TextElement {
  id: string;
  text: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  isDragging: boolean;
  isSelected: boolean;
}

interface HandleType {
  type: "move" | "rotate" | "scale-nw" | "scale-ne" | "scale-sw" | "scale-se";
  x: number;
  y: number;
}

export default function PreviewCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [textElements, setTextElements] = useState<TextElement[]>([
    {
      id: "text1",
      text: "Drag me around!",
      x: 100,
      y: 100,
      rotation: 0,
      scale: 1,
      isDragging: false,
      isSelected: false,
    },
    {
      id: "text2",
      text: "Another text",
      x: 200,
      y: 200,
      rotation: 0,
      scale: 1,
      isDragging: false,
      isSelected: false,
    },
  ]);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [dragType, setDragType] = useState<"move" | "rotate" | "scale" | null>(
    null,
  );
  const [initialMousePos, setInitialMousePos] = useState({ x: 0, y: 0 });
  const [initialRotation, setInitialRotation] = useState(0);
  const [initialScale, setInitialScale] = useState(1);

  // Get text dimensions
  const getTextDimensions = (element: TextElement) => {
    const canvas = canvasRef.current;
    if (!canvas) return { width: 0, height: 0 };

    const ctx = canvas.getContext("2d");
    if (!ctx) return { width: 0, height: 0 };

    ctx.font = `${20 * element.scale}px Arial`;
    const metrics = ctx.measureText(element.text);
    return {
      width: metrics.width,
      height: 20 * element.scale,
    };
  };

  // Draw canvas content
  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Set background
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw text elements
    textElements.forEach((element) => {
      ctx.save();

      const dimensions = getTextDimensions(element);

      // Apply transformations - translate to center point
      ctx.translate(
        element.x + dimensions.width / 2,
        element.y - dimensions.height / 2,
      );
      ctx.rotate((element.rotation * Math.PI) / 180);
      ctx.scale(element.scale, element.scale);

      // Draw text from center point
      ctx.fillStyle = element.isDragging ? "#3b82f6" : "#ffffff";
      ctx.font = "20px Arial";
      ctx.fillText(element.text, -dimensions.width / 2, dimensions.height / 2);

      ctx.restore();

      // Draw selection handles if selected
      if (element.isSelected) {
        drawSelectionHandles(ctx, element);
      }
    });
  };

  // Draw selection handles
  const drawSelectionHandles = (
    ctx: CanvasRenderingContext2D,
    element: TextElement,
  ) => {
    const dimensions = getTextDimensions(element);
    const padding = 10;

    ctx.save();
    ctx.translate(
      element.x + dimensions.width / 2,
      element.y - dimensions.height / 2,
    );
    ctx.rotate((element.rotation * Math.PI) / 180);

    // Selection box
    ctx.strokeStyle = "#89FF14";
    ctx.lineWidth = 2;
    ctx.strokeRect(
      -dimensions.width / 2 - padding,
      -dimensions.height / 2 - padding,
      dimensions.width + padding * 2,
      dimensions.height + padding * 2,
    );

    // Corner handles (scale)
    ctx.fillStyle = "#89FF14";
    ctx.setLineDash([]);
    const handleSize = 8;
    const corners = [
      {
        x: -dimensions.width / 2 - padding - handleSize / 2,
        y: -dimensions.height / 2 - padding - handleSize / 2,
      }, // NW
      {
        x: dimensions.width / 2 + padding - handleSize / 2,
        y: -dimensions.height / 2 - padding - handleSize / 2,
      }, // NE
      {
        x: -dimensions.width / 2 - padding - handleSize / 2,
        y: dimensions.height / 2 + padding - handleSize / 2,
      }, // SW
      {
        x: dimensions.width / 2 + padding - handleSize / 2,
        y: dimensions.height / 2 + padding - handleSize / 2,
      }, // SE
    ];

    corners.forEach((corner) => {
      ctx.fillRect(corner.x, corner.y, handleSize, handleSize);
    });

    // Rotation handle
    ctx.fillStyle = "#89FF14";
    ctx.beginPath();
    ctx.arc(0, -dimensions.height / 2 - padding - 20, 6, 0, 2 * Math.PI);
    ctx.fill();

    ctx.restore();
  };

  // Get mouse position relative to canvas
  const getMousePos = (e: MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  // Check if mouse is over text element
  const getTextElementAtPosition = (
    x: number,
    y: number,
  ): TextElement | null => {
    for (let i = textElements.length - 1; i >= 0; i--) {
      const element = textElements[i];
      const dimensions = getTextDimensions(element);

      // Transform mouse position to element's local coordinate system (centered)
      const dx = x - (element.x + dimensions.width / 2);
      const dy = y - (element.y - dimensions.height / 2);
      const cos = Math.cos((-element.rotation * Math.PI) / 180);
      const sin = Math.sin((-element.rotation * Math.PI) / 180);
      const localX = dx * cos - dy * sin;
      const localY = dx * sin + dy * cos;

      if (
        localX >= -dimensions.width / 2 &&
        localX <= dimensions.width / 2 &&
        localY >= -dimensions.height / 2 &&
        localY <= dimensions.height / 2
      ) {
        return element;
      }
    }
    return null;
  };

  // Check if mouse is over handle
  const getHandleAtPosition = (
    x: number,
    y: number,
    element: TextElement,
  ): HandleType | null => {
    if (!element.isSelected) return null;

    const dimensions = getTextDimensions(element);
    const padding = 10;
    const handleSize = 8;

    // Transform mouse position to element's local coordinate system (centered)
    const dx = x - (element.x + dimensions.width / 2);
    const dy = y - (element.y - dimensions.height / 2);
    const cos = Math.cos((-element.rotation * Math.PI) / 180);
    const sin = Math.sin((-element.rotation * Math.PI) / 180);
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    // Check rotation handle
    const rotateHandleX = 0;
    const rotateHandleY = -dimensions.height / 2 - padding - 20;
    if (
      Math.abs(localX - rotateHandleX) < 10 &&
      Math.abs(localY - rotateHandleY) < 10
    ) {
      return { type: "rotate", x: localX, y: localY };
    }

    // Check scale handles
    const corners = [
      {
        type: "scale-nw" as const,
        x: -dimensions.width / 2 - padding,
        y: -dimensions.height / 2 - padding,
      },
      {
        type: "scale-ne" as const,
        x: dimensions.width / 2 + padding,
        y: -dimensions.height / 2 - padding,
      },
      {
        type: "scale-sw" as const,
        x: -dimensions.width / 2 - padding,
        y: dimensions.height / 2 + padding,
      },
      {
        type: "scale-se" as const,
        x: dimensions.width / 2 + padding,
        y: dimensions.height / 2 + padding,
      },
    ];

    for (const corner of corners) {
      if (
        Math.abs(localX - corner.x) < handleSize &&
        Math.abs(localY - corner.y) < handleSize
      ) {
        return { type: corner.type, x: localX, y: localY };
      }
    }

    return null;
  };

  // Mouse event handlers
  const handleMouseDown = (e: MouseEvent) => {
    const mousePos = getMousePos(e);
    const selectedElement = textElements.find((el) => el.isSelected);

    // Check for handle interaction first
    if (selectedElement) {
      const handle = getHandleAtPosition(
        mousePos.x,
        mousePos.y,
        selectedElement,
      );
      if (handle) {
        if (
          handle.type === "move" ||
          handle.type === "rotate" ||
          handle.type.startsWith("scale")
        ) {
          setDragType(
            handle.type.startsWith("scale")
              ? "scale"
              : (handle.type as "move" | "rotate"),
          );
        }
        setInitialMousePos(mousePos);
        setInitialRotation(selectedElement.rotation);
        setInitialScale(selectedElement.scale);
        return;
      }
    }

    // Check for text element click
    const clickedElement = getTextElementAtPosition(mousePos.x, mousePos.y);

    if (clickedElement) {
      setDragType("move");
      setDragOffset({
        x: mousePos.x - clickedElement.x,
        y: mousePos.y - clickedElement.y,
      });

      setTextElements((prev) =>
        prev.map((element) => ({
          ...element,
          isDragging: element.id === clickedElement.id,
          isSelected: element.id === clickedElement.id,
        })),
      );
    } else {
      // Deselect all if clicking empty space
      setTextElements((prev) =>
        prev.map((element) => ({
          ...element,
          isSelected: false,
          isDragging: false,
        })),
      );
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    const mousePos = getMousePos(e);
    const selectedElement = textElements.find((el) => el.isSelected);

    if (!selectedElement || !dragType) return;

    if (dragType === "move") {
      setTextElements((prev) =>
        prev.map((element) =>
          element.isDragging
            ? {
                ...element,
                x: mousePos.x - dragOffset.x,
                y: mousePos.y - dragOffset.y,
              }
            : element,
        ),
      );
    } else if (dragType === "rotate") {
      const dimensions = getTextDimensions(selectedElement);
      const centerX = selectedElement.x + dimensions.width / 2;
      const centerY = selectedElement.y - dimensions.height / 2;
      const angle =
        (Math.atan2(mousePos.y - centerY, mousePos.x - centerX) * 180) /
        Math.PI;

      setTextElements((prev) =>
        prev.map((element) =>
          element.isSelected ? { ...element, rotation: angle } : element,
        ),
      );
    } else if (dragType === "scale") {
      const dimensions = getTextDimensions(selectedElement);
      const centerX = selectedElement.x + dimensions.width / 2;
      const centerY = selectedElement.y - dimensions.height / 2;
      const distance = Math.sqrt(
        Math.pow(mousePos.x - centerX, 2) + Math.pow(mousePos.y - centerY, 2),
      );
      const initialCenterX = selectedElement.x + dimensions.width / 2;
      const initialCenterY = selectedElement.y - dimensions.height / 2;
      const initialDistance = Math.sqrt(
        Math.pow(initialMousePos.x - initialCenterX, 2) +
          Math.pow(initialMousePos.y - initialCenterY, 2),
      );

      const scaleFactor = distance / initialDistance;
      const newScale = Math.max(0.1, initialScale * scaleFactor);

      setTextElements((prev) =>
        prev.map((element) =>
          element.isSelected ? { ...element, scale: newScale } : element,
        ),
      );
    }
  };

  const handleMouseUp = () => {
    setTextElements((prev) =>
      prev.map((element) => ({
        ...element,
        isDragging: false,
      })),
    );
    setDragType(null);
  };

  // Set up event listeners
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.addEventListener("mousedown", handleMouseDown);
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseup", handleMouseUp);

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      canvas.removeEventListener("mousedown", handleMouseDown);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [
    textElements,
    dragOffset,
    dragType,
    initialMousePos,
    initialRotation,
    initialScale,
  ]);

  // Redraw canvas when text elements change
  useEffect(() => {
    drawCanvas();
  }, [textElements]);

  // Initial draw
  useEffect(() => {
    drawCanvas();
  }, []);

  return (
    <div className="flex-1 bg-black flex items-center justify-center p-4">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          className="border border-gray-600 cursor-pointer"
          style={{ maxWidth: "100%", height: "auto" }}
        />
      </div>
    </div>
  );
}
