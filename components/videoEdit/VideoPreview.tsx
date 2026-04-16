import React, { useRef, useState, useCallback, useEffect } from "react";
import { SquarePlay } from "lucide-react";
import { Tooltip } from "@heroui/tooltip";
import { addToast, Spinner } from "@heroui/react";

import { useDrag } from "@/contexts/DragContext";
import { useAppDispatch, useAppSelector } from "@/store";
import { setTracks } from "@/store/slices/editingSlice";
import { createItemFromDragData } from "@/utils/itemFactory";
import { getNextLayerNumber } from "@/utils/trackUtils";

interface VideoPreviewProps {
  src: string;
  title: string;
  index: number;
  delay?: number;
  className?: string;
}

export const VideoPreview: React.FC<VideoPreviewProps> = ({
  src,
  title,
  index,
  delay = 0,
  className = "",
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [duration, setDuration] = useState<number>(0);
  const [isDragging, setIsDragging] = useState(false);
  const { setDragData, setIsDragging: setGlobalDragging } = useDrag();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isAnimated, setIsAnimated] = useState(false);
  const { currentFrame } = useAppSelector((state) => state.editing);
  const successToastShownRef = useRef(false);
  const errorToastShownRef = useRef(false);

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

  // Reset loading state when src changes
  useEffect(() => {
    setIsLoading(true);
    setHasError(false);
    setDuration(0);
  }, [src]);

  const handleLoadStart = useCallback(() => {
    setIsLoading(true);
    setHasError(false);
  }, []);

  const handleLoadedMetadata = useCallback(
    (e: React.SyntheticEvent<HTMLVideoElement>) => {
      const video = e.currentTarget;

      setDuration(video.duration);
      setIsLoading(false);
      setHasError(false);
    },
    [],
  );

  const handleLoadedData = useCallback(() => {
    setIsLoading(false);
    setHasError(false);
  }, []);

  const handleCanPlay = useCallback(() => {
    setIsLoading(false);
    setHasError(false);
  }, []);

  const handleError = useCallback(
    (e: React.SyntheticEvent<HTMLVideoElement>) => {
      console.error("Video loading error:", e);
      setIsLoading(false);
      setHasError(true);
    },
    [],
  );

  const addVideoToTimeline = useCallback(() => {
    if (!duration || isDragging || isLoading) return;

    try {
      const fps = 30;
      const durationInFrames = Math.round(duration * fps);

      const dragData = {
        type: "video" as const,
        src,
        title,
        duration: durationInFrames,
      };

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

      const newTrack = {
        id: `track-${Date.now()}`,
        name: `Video layer ${nextLayerNumber}`,
        items: [newItem],
        zIndex: tracks.length + 1,
        visible: true,
        locked: false,
      };

      newTracks.unshift(newTrack);

      dispatch(setTracks(newTracks));
      // Reset error toast flag on success
      errorToastShownRef.current = false;

      // Show success toast only once
      if (!successToastShownRef.current) {
        addToast({
          title: "Success",
          description: `Video added to timeline`,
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
      if (!errorToastShownRef.current) {
        addToast({
          title: "Error",
          description: "Failed to add video to timeline",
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
    duration,
    isDragging,
    isLoading,
    src,
    title,
    canvasProperties,
    tracks,
    dispatch,
    currentFrame,
  ]);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      if (isDragging || isLoading) return;
      e.stopPropagation();
      addVideoToTimeline();
    },
    [isDragging, isLoading, addVideoToTimeline],
  );

  const createDragImage = useCallback((title: string, duration: number) => {
    const dragImage = document.createElement("div");

    dragImage.className = "drag-preview";
    dragImage.style.cssText = `
      position: fixed;
      top: -1000px;
      left: -1000px;
      width: 250px;
      height: 60px;
      background: linear-gradient(135deg, #0891b2 0%, #0e7490 100%);
      border-radius: 8px;
      padding: 12px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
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
            <path d="M8 5v14l11-7z"/>
          </svg>
        </div>
        <div style="flex: 1; min-width: 0;">
          <div style="
            font-weight: 600;
            font-size: 14px;
            margin-bottom: 2px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          ">Video Track</div>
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
        ">${duration.toFixed(1)}s</div>
      </div>
    `;

    return dragImage;
  }, []);

  const handleDragStart = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      if (isLoading || hasError) {
        e.preventDefault();

        return;
      }

      e.stopPropagation();
      setIsDragging(true);

      const durationInFrames = Math.round(duration * 30);

      setDragData({
        type: "video",
        src,
        title,
        duration: durationInFrames,
      });
      setGlobalDragging(true);

      const dragImage = createDragImage(title, duration);

      document.body.appendChild(dragImage);

      e.dataTransfer.setDragImage(dragImage, 125, 30);
      e.dataTransfer.effectAllowed = "copy";

      requestAnimationFrame(() => {
        if (document.body.contains(dragImage)) {
          document.body.removeChild(dragImage);
        }
      });
    },
    [
      duration,
      src,
      title,
      setDragData,
      setGlobalDragging,
      createDragImage,
      isLoading,
      hasError,
    ],
  );

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
    setDragData(null);
    setGlobalDragging(false);
  }, [setDragData, setGlobalDragging]);

  const handleMouseEnter = useCallback(
    async (e: React.MouseEvent<HTMLVideoElement>) => {
      if (isDragging || isLoading) return;

      try {
        const video = e.currentTarget;

        if (video.readyState >= 2) {
          const randomStart = Math.random() * (video.duration || 10);

          video.currentTime = randomStart;
          await video.play();
        }
      } catch (error) {
        console.warn("Failed to play video on hover:", error);
      }
    },
    [isDragging, isLoading],
  );

  const handleMouseLeave = useCallback(
    (e: React.MouseEvent<HTMLVideoElement>) => {
      if (isLoading) return;
      const video = e.currentTarget;

      video.pause();
      video.currentTime = 0;
    },
    [isLoading],
  );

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
      isDisabled={isDragging || isLoading || hasError}
      showArrow={true}
    >
      <div
        ref={containerRef}
        aria-disabled={isLoading || hasError}
        aria-label={`Add video "${title}" to timeline`}
        className={`
          bg-neutral-800 rounded-lg overflow-hidden 
          ${isLoading || hasError ? "cursor-default" : "cursor-pointer hover:cursor-pointer active:cursor-grabbing"} 
          ${!isLoading && !hasError ? "hover:bg-neutral-700 hover:scale-105" : ""} 
          transition-all duration-200 
          ${isDragging ? "scale-105 shadow-lg cursor-grabbing" : ""} 
          ${className} group
        `}
        draggable={!isLoading && !hasError}
        role="button"
        style={{
          transform: isAnimated ? "scale(1)" : "scale(0.8)",
          opacity: isAnimated ? 1 : 0,
          transition: "transform 0.3s ease-out, opacity 0.3s ease-out",
        }}
        tabIndex={isLoading || hasError ? -1 : 0}
        onClick={handleClick}
        onDragEnd={handleDragEnd}
        onDragStart={handleDragStart}
      >
        <div className="aspect-video relative">
          <video
            ref={videoRef}
            loop
            muted
            playsInline
            className={`w-full h-full object-cover ${isLoading ? "opacity-0" : "opacity-100"} transition-opacity duration-300`}
            preload="metadata"
            src={src}
            onCanPlay={handleCanPlay}
            onError={handleError}
            onLoadStart={handleLoadStart}
            onLoadedData={handleLoadedData}
            onLoadedMetadata={handleLoadedMetadata}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          />

          {/* Loading overlay */}
          {isLoading && (
            <div className="absolute inset-0 bg-neutral-950 flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <Spinner color="primary" size="sm" />
                <span className="text-xs text-neutral-400">Loading...</span>
              </div>
            </div>
          )}

          {/* Error overlay */}
          {hasError && (
            <div className="absolute inset-0 bg-neutral-950 flex items-center justify-center">
              <div className="flex flex-col items-center gap-2 text-rose-500">
                <svg
                  fill="currentColor"
                  height="32"
                  viewBox="0 0 24 24"
                  width="32"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                </svg>
                <span className="text-xs text-center">
                  Failed to load video
                </span>
              </div>
            </div>
          )}

          {/* Duration overlay */}
          {!isLoading && !hasError && duration > 0 && (
            <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded backdrop-blur-sm pointer-events-none">
              {`${duration.toFixed(1)}s`}
            </div>
          )}

          {!isLoading && !hasError && duration > 0 && (
            <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded backdrop-blur-sm pointer-events-none">
              {`${index + 1}`}
            </div>
          )}

          {/* Play icon overlay */}
          {!isLoading && !hasError && (
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-100 group-hover:opacity-0 transition-opacity duration-300 pointer-events-none">
              <div className="bg-white/20 rounded-full p-3 backdrop-blur-sm">
                <SquarePlay className="text-white" size={18} />
              </div>
            </div>
          )}

          {/* Drag indicator */}
          {isDragging && (
            <div className="absolute inset-0 bg-cyan-500/20 border-2 border-cyan-400 rounded-lg animate-pulse" />
          )}
        </div>
      </div>
    </Tooltip>
  );
};
