import React, { useRef, useState, useCallback, useEffect } from "react";
import { ImageIcon } from "lucide-react";
import { Tooltip } from "@heroui/tooltip";
import { Skeleton, addToast } from "@heroui/react";
import Image from "next/image";

import { useDrag } from "@/contexts/DragContext";
import { useAppDispatch, useAppSelector } from "@/store";
import { setTracks } from "@/store/slices/editingSlice";
import { createItemFromDragData } from "@/utils/itemFactory";
import { getNextLayerNumber } from "@/utils/trackUtils";

interface ImagePreviewProps {
  src: string;
  title: string;
  index: number;
  delay?: number;
  className?: string;
}

export const ImagePreview: React.FC<ImagePreviewProps> = ({
  src,
  title,
  index,
  delay = 0,
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const successToastShownRef = useRef(false);
  const errorToastShownRef = useRef(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isAnimated, setIsAnimated] = useState(false);
  const { setDragData, setIsDragging: setGlobalDragging } = useDrag();
  const { currentFrame } = useAppSelector((state) => state.editing);

  // Redux hooks
  const dispatch = useAppDispatch();
  const tracks = useAppSelector((state) => state.editing.tracks);
  const canvasProperties = useAppSelector(
    (state) => state.editing.canvasProperties,
  );

  // Handle CSS animation on mount
  useEffect(() => {
    const timer = setTimeout(
      () => {
        setIsAnimated(true);
      },
      delay + index * 50,
    );

    return () => clearTimeout(timer);
  }, [delay, index]);

  const handleImageLoad = useCallback(() => {
    setIsLoaded(true);
    setImageError(false);
  }, []);

  const handleImageError = useCallback(() => {
    setImageError(true);
    setIsLoaded(false);
  }, []);

  const addImageToTimeline = useCallback(() => {
    if (!isLoaded || isDragging) return;

    try {
      const fps = 30;
      const durationInFrames = 150;

      // Create drag data for the image
      const dragData = {
        type: "image" as const,
        src,
        title,
        duration: durationInFrames,
      };

      // Create new item
      const newItem = createItemFromDragData(
        dragData,
        currentFrame,
        canvasProperties,
        tracks,
        fps,
      );
      const newTracks = tracks.map((track) => ({
        ...track,
        items: [...track.items],
      }));
      const nextLayerNumber = getNextLayerNumber(newTracks);

      // Create new track
      const newTrack = {
        id: `track-${Date.now()}`,
        name: `Image layer ${nextLayerNumber}`,
        items: [newItem],
        zIndex: tracks.length + 1,
        visible: true,
        locked: false,
      };

      // Add new track to tracks array
      newTracks.unshift(newTrack);

      dispatch(setTracks(newTracks));

      // Reset error toast flag on success
      errorToastShownRef.current = false;

      // Show success toast only once
      if (!successToastShownRef.current) {
        addToast({
          title: "Success",
          description: `Image ${title} added to timeline`,
          color: "success",
        });
        successToastShownRef.current = true;

        // Reset success toast flag after 3 seconds
        setTimeout(() => {
          successToastShownRef.current = false;
        }, 3000);
      }

      // Visual feedback
      if (containerRef.current) {
        containerRef.current.style.transform = "scale(0.95)";
        setTimeout(() => {
          if (containerRef.current) {
            containerRef.current.style.transform = "";
          }
        }, 150);
      }
    } catch (error) {
      console.error("Failed to add image to timeline:", error);

      // Show error toast only once
      if (!errorToastShownRef.current) {
        addToast({
          title: "Error",
          description: "Failed to add image to timeline",
          color: "danger",
        });
        errorToastShownRef.current = true;

        // Reset error toast flag after 5 seconds
        setTimeout(() => {
          errorToastShownRef.current = false;
        }, 5000);
      }
    }
  }, [
    isLoaded,
    isDragging,
    src,
    title,
    canvasProperties,
    tracks,
    dispatch,
    currentFrame,
  ]);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      if (isDragging) return;
      e.stopPropagation();
      addImageToTimeline();
    },
    [isDragging, addImageToTimeline],
  );

  const createDragImage = useCallback((title: string) => {
    const dragImage = document.createElement("div");

    dragImage.className = "drag-preview";
    dragImage.style.cssText = `
      position: fixed;
      top: -1000px;
      left: -1000px;
      width: 250px;
      height: 60px;
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      border-radius: 8px;
      padding: 12px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3), 0 4px 10px rgba(0, 0, 0, 0.2);
      border: 2px solid rgba(255, 255, 255, 0.2);
      opacity: 1;
      pointer-events: none;
      z-index: 10000;
      font-family: system-ui, -apple-system, sans-serif;
    `;

    dragImage.innerHTML = `
      <div style="
        display: flex;
        align-items: center;
        gap: 12px;
        height: 100%;
        color: white;
      ">
        <div style="
          background: rgba(255, 255, 255, 0.2);
          width: 36px;
          height: 36px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        ">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
          </svg>
        </div>
        <div style="
          flex: 1;
          min-width: 0;
        ">
          <div style="
            font-weight: 600;
            font-size: 14px;
            margin-bottom: 2px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          ">Image Track</div>
          <div style="
            font-size: 12px;
            color: rgba(255, 255, 255, 0.8);
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          ">${title}</div>
        </div>
        <div style="
          background: rgba(255, 255, 255, 0.2);
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 500;
          white-space: nowrap;
        ">5.0s</div>
      </div>
    `;

    return dragImage;
  }, []);

  const handleDragStart = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      if (!isLoaded || imageError) {
        e.preventDefault();

        return;
      }

      e.stopPropagation();
      setIsDragging(true);

      const durationInFrames = 150; // 5 seconds at 30fps

      setDragData({
        type: "image",
        src,
        title,
        duration: durationInFrames,
      });
      setGlobalDragging(true);

      // Create enhanced drag image
      const dragImage = createDragImage(title);

      document.body.appendChild(dragImage);

      // Set drag image with better positioning
      e.dataTransfer.setDragImage(dragImage, 125, 30);
      e.dataTransfer.effectAllowed = "copy";

      // Clean up drag image
      requestAnimationFrame(() => {
        if (document.body.contains(dragImage)) {
          document.body.removeChild(dragImage);
        }
      });
    },
    [
      isLoaded,
      imageError,
      src,
      title,
      setDragData,
      setGlobalDragging,
      createDragImage,
    ],
  );

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
    setDragData(null);
    setGlobalDragging(false);
  }, [setDragData, setGlobalDragging]);

  return (
    <Tooltip
      content={
        <p className="text-center text-xs">
          Click to add or
          <br />
          Drag & drop
          <br />
        </p>
      }
      isDisabled={isDragging}
      showArrow={true}
    >
      <div
        ref={containerRef}
        aria-label={`Add image "${title}" to timeline`}
        className={`
          bg-neutral-800 rounded-lg overflow-hidden cursor-pointer hover:cursor-pointer active:cursor-grabbing 
          hover:bg-neutral-700 transition-all duration-200 hover:scale-105 
          ${isDragging ? "scale-105 shadow-lg cursor-grabbing" : ""} 
          ${className} group
        `}
        draggable={isLoaded && !imageError}
        role="presentation"
        style={{
          transform: isAnimated ? "scale(1)" : "scale(0.8)",
          opacity: isAnimated ? 1 : 0,
          transition: "transform 0.3s ease-out, opacity 0.3s ease-out",
        }}
        onClick={handleClick}
        onDragEnd={handleDragEnd}
        onDragStart={handleDragStart}
      >
        <div className="aspect-auto relative">
          {/* Loading state */}
          {!isLoaded && !imageError && (
            <div className="absolute inset-0 bg-neutral-900 flex items-center justify-center">
              <Skeleton className="h-full w-full rounded-lg" />
            </div>
          )}

          {/* Error state */}
          {imageError && (
            <div className="absolute inset-0 bg-neutral-700 flex items-center justify-center">
              <div className="text-red-400 text-center">
                <ImageIcon className="mx-auto mb-2" size={32} />
                <span className="text-xs">Failed to load</span>
              </div>
            </div>
          )}

          {/* Image */}
          <Image
            alt={title}
            className={`w-full h-full object-contain ${!isLoaded ? "opacity-0" : "opacity-100"} transition-opacity duration-300`}
            draggable={false}
            height={400}
            src={src}
            width={400}
            onError={handleImageError}
            onLoad={handleImageLoad}
          />

          {/* Drag indicator */}
          {isDragging && (
            <div className="absolute inset-0 bg-orange-500/20 border-2 border-orange-400 rounded-lg animate-pulse" />
          )}
        </div>
      </div>
    </Tooltip>
  );
};
