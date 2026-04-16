import React, { useState, useCallback, useMemo } from "react";
import { SquarePlus, Image, Music4, Type, Shapes } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useDispatch } from "react-redux";

import VideoIconSvg from "@/public/svg/video-layer-icon.svg";
import { useDrag } from "@/contexts/DragContext";
import { type Track } from "@/types/remotionType";
import { setCurrentTool } from "@/store/slices/editingSlice";

interface AdvancedDropZoneProps {
  tracks: Track[];
  trackIndex?: number;
  durationInFrames: number;
  timelineDurationInFrames: number;
  fps: number;
  onDrop: (e: React.DragEvent, trackIndex: number) => void;
  onDragOver: (e: React.DragEvent, trackIndex: number) => void;
  onDragLeave: (e: React.DragEvent) => void;
  className?: string;
  isNewTrack?: boolean;
  timelineWidth?: number;
}

const getItemIcon = (itemType: string, size = 16) => {
  const iconProps = { size, className: "text-white" };

  switch (itemType) {
    case "video":
      return <VideoIconSvg className="text-white" size={size} />;
    case "text":
      return (
        <div className="border border-white rounded-md p-0.5">
          <Type {...iconProps} size={size - 2} />
        </div>
      );
    case "audio":
      return (
        <div className="border border-white rounded-md p-0.5">
          <Music4 {...iconProps} size={size - 2} />
        </div>
      );
    case "image":
      return <Image {...iconProps} />;
    case "solid":
      return (
        <div className="border border-white rounded-md p-0.5">
          <Shapes {...iconProps} size={size - 2} />
        </div>
      );
    default:
      return <SquarePlus {...iconProps} />;
  }
};

const getItemColor = (itemType: string) => {
  switch (itemType) {
    case "video":
      return "bg-cyan-500";
    case "text":
      return "bg-rose-600";
    case "audio":
      return "bg-purple-500";
    case "solid":
      return "bg-rose-400";
    case "image":
      return "bg-amber-500";
    default:
      return "bg-gray-400";
  }
};

export const AdvancedDropZone: React.FC<AdvancedDropZoneProps> = ({
  tracks,
  trackIndex = 0,
  durationInFrames,
  timelineDurationInFrames,
  fps,
  onDrop,
  onDragOver,
  onDragLeave,
  className = "",
  isNewTrack = false,
  timelineWidth, // Accept timelineWidth prop
}) => {
  const { dragData, isDragging } = useDrag();
  const [dragPosition, setDragPosition] = useState<number | null>(null);
  const [isHovering, setIsHovering] = useState(false);
  const dispatch = useDispatch();

  // Calculate where existing items are positioned to show gaps
  const existingItems = useMemo(() => {
    if (isNewTrack || !tracks[trackIndex]) return [];

    return tracks[trackIndex].items
      .map((item) => ({
        start: item.from,
        end: item.from + item.durationInFrames,
        id: item.id,
        type: item.type,
      }))
      .sort((a, b) => a.start - b.start);
  }, [tracks, trackIndex, isNewTrack]);

  // Find the best position for the new item
  const findBestPosition = useCallback(
    (preferredPosition: number) => {
      if (!dragData || existingItems.length === 0 || isNewTrack)
        return preferredPosition;

      const itemDuration = dragData.duration || 150;

      // Check if preferred position conflicts with existing items
      const hasConflict = existingItems.some(
        (item) =>
          preferredPosition < item.end &&
          preferredPosition + itemDuration > item.start,
      );

      if (!hasConflict) return preferredPosition;

      // Find the best gap or position after existing items
      for (let i = 0; i < existingItems.length; i++) {
        const currentItem = existingItems[i];
        const nextItem = existingItems[i + 1];

        // Try to place after current item
        const afterCurrentPosition = currentItem.end;

        if (nextItem) {
          // Check if there's enough space between current and next item
          const availableSpace = nextItem.start - afterCurrentPosition;

          if (availableSpace >= itemDuration) {
            return afterCurrentPosition;
          }
        } else {
          // No next item, place after current item
          return afterCurrentPosition;
        }
      }

      // If no suitable gap found, place at the end
      return existingItems[existingItems.length - 1]?.end || 0;
    },
    [dragData, existingItems, isNewTrack],
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      if (!isDragging || !dragData) return;

      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";

      // Calculate position based on mouse position
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const timelineWidthForCalc = timelineWidth || rect.width; // Use timelineWidth if provided
      const rawPosition = Math.round(
        (x / timelineWidthForCalc) * timelineDurationInFrames,
      );

      // Find the best position considering existing items
      const adjustedPosition = findBestPosition(rawPosition);

      setDragPosition(adjustedPosition);
      setIsHovering(true);

      // Pass the appropriate trackIndex based on isNewTrack flag
      const targetTrackIndex = isNewTrack ? tracks.length : trackIndex;

      onDragOver(e, targetTrackIndex);
    },
    [
      isDragging,
      dragData,
      timelineDurationInFrames,
      findBestPosition,
      onDragOver,
      trackIndex,
      isNewTrack,
      tracks.length,
      timelineWidth,
    ],
  );

  const handleDragLeave = useCallback(
    (e: React.DragEvent) => {
      // Only reset if actually leaving the drop zone
      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
        setDragPosition(null);
        setIsHovering(false);
        onDragLeave(e);
      }
    },
    [onDragLeave],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      setDragPosition(null);
      setIsHovering(false);

      const targetTrackIndex = isNewTrack ? tracks.length : trackIndex;

      onDrop(e, targetTrackIndex);
    },
    [onDrop, trackIndex, isNewTrack, tracks.length],
  );

  // Calculate preview item properties
  const previewItem = useMemo(() => {
    if (!dragData || dragPosition === null) return null;

    const duration = dragData.duration || 150;
    const startPercentage = (dragPosition / timelineDurationInFrames) * 100;
    const widthPercentage = (duration / timelineDurationInFrames) * 100;

    return {
      startPercentage,
      widthPercentage,
      duration,
      type: dragData.type,
      title: dragData.title || dragData.type,
    };
  }, [dragData, dragPosition, timelineDurationInFrames]);

  // Format duration for display
  const formatDuration = useCallback(
    (frames: number) => {
      const seconds = Math.round((frames / fps) * 10) / 10;

      return `${seconds}s`;
    },
    [fps],
  );

  if (!isDragging && !isNewTrack) return null;

  // Apply timelineWidth style if provided
  const containerStyle = timelineWidth
    ? { width: `${timelineWidth}px`, minWidth: `${timelineWidth}px` }
    : {};

  return (
    <div
      className={`relative min-h-16 transition-all duration-300 select-none ${
        isNewTrack
          ? "border-2 border-dashed border-yellow-400/60 bg-yellow-400/5"
          : "border-2 border-dashed border-blue-400/60 bg-blue-400/5"
      } ${
        isHovering
          ? isNewTrack
            ? "bg-yellow-400/15 border-yellow-400/80"
            : "bg-blue-400/15 border-blue-400/80"
          : ""
      } ${className}`}
      role="button"
      style={containerStyle}
      onClick={() => dispatch(setCurrentTool("media"))}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Existing items visualization (for existing tracks only) */}
      {!isNewTrack &&
        existingItems.map((item) => {
          const startPercentage = (item.start / timelineDurationInFrames) * 100;
          const widthPercentage =
            ((item.end - item.start) / timelineDurationInFrames) * 100;

          return (
            <div
              key={item.id}
              className={`absolute h-12 top-2 opacity-30 rounded-lg border border-white/20 ${getItemColor(item.type)}`}
              style={{
                left: `${startPercentage}%`,
                width: `${widthPercentage}%`,
              }}
            >
              <div className="absolute inset-2 flex items-center text-white text-xs">
                {getItemIcon(item.type, 14)}
                <span className="ml-1 truncate">{item.type}</span>
              </div>
            </div>
          );
        })}

      {/* Preview item */}
      <AnimatePresence>
        {previewItem && isHovering && (
          <motion.div
            animate={{ opacity: 1, scale: 1 }}
            className={`absolute h-12 top-2 rounded-lg border-2 border-white shadow-lg z-10 ${getItemColor(previewItem.type)}`}
            exit={{ opacity: 0, scale: 0.9 }}
            initial={{ opacity: 0, scale: 0.9 }}
            style={{
              left: `${previewItem.startPercentage}%`,
              width: `${previewItem.widthPercentage}%`,
            }}
            transition={{ duration: 0.2 }}
          >
            {/* Pulse animation */}
            <div className="absolute inset-0 rounded-lg bg-white/20 animate-pulse" />

            {/* Content */}
            <div className="absolute inset-2 flex items-center justify-between text-white text-xs font-medium">
              <div className="flex items-center space-x-1">
                {getItemIcon(previewItem.type, 16)}
                <span className="truncate">
                  {previewItem.title.slice(0, 20)}
                </span>
              </div>
              <span className="text-xs opacity-80">
                {formatDuration(previewItem.duration)}
              </span>
            </div>

            {/* Position indicator */}
            <div className="absolute -top-2 left-0 right-0 flex justify-center">
              <div className="bg-white text-black text-xs px-2 py-0.5 rounded-full shadow-lg">
                {Math.round((dragPosition! / fps) * 10) / 10}s
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Central content area */}
      <div className="relative z-5 flex items-center justify-center h-16">
        <AnimatePresence mode="wait">
          {!isHovering ? (
            <motion.div
              key="default"
              animate={{ opacity: 1, y: 0 }}
              className={`flex flex-row items-center text-center gap-2 ${
                isNewTrack ? "text-yellow-300" : "text-blue-300"
              }`}
              exit={{ opacity: 0, y: -10 }}
              initial={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.3 }}
            >
              {/* Animated plus icon */}
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                  rotate: [0, 180, 360],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <SquarePlus size={24} />
              </motion.div>
              <div className="flex flex-col items-center ml-2 gap-1">
                <span className="text-sm font-medium mt-1">
                  {isNewTrack ? "Create New Track" : "Add to Track"}
                </span>
                <span className="text-xs opacity-70">
                  Drag & drop media here
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="hovering"
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className={`flex flex-col items-center font-medium text-center ${
                isNewTrack ? "text-yellow-200" : "text-blue-200"
              }`}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              initial={{ opacity: 0, scale: 0.9, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {/* Bouncing icon */}
              <motion.div
                animate={{ y: [-2, 2, -2] }}
                className="mb-2"
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                {dragData && getItemIcon(dragData.type, 28)}
              </motion.div>
              <span className="text-sm font-semibold">
                {isNewTrack
                  ? `Create Track with ${dragData?.type}`
                  : `Add ${dragData?.type} to Track`}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Position indicator line */}
      {dragPosition !== null && isHovering && (
        <motion.div
          animate={{ opacity: 1 }}
          className="absolute top-0 bottom-0 w-0.5 bg-yellow-400 z-20 shadow-lg"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          style={{
            left: `${(dragPosition / timelineDurationInFrames) * 100}%`,
          }}
        >
          <div className="absolute -top-1 -left-1 w-2 h-2 bg-yellow-400 rounded-full shadow-md" />
          <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-yellow-400 rounded-full shadow-md" />
        </motion.div>
      )}

      {/* Corner accent indicators */}
      <div
        className={`absolute top-1 left-1 w-3 h-3 border-l-2 border-t-2 ${
          isNewTrack ? "border-yellow-400" : "border-blue-400"
        }`}
      />
      <div
        className={`absolute top-1 right-1 w-3 h-3 border-r-2 border-t-2 ${
          isNewTrack ? "border-yellow-400" : "border-blue-400"
        }`}
      />
      <div
        className={`absolute bottom-1 left-1 w-3 h-3 border-l-2 border-b-2 ${
          isNewTrack ? "border-yellow-400" : "border-blue-400"
        }`}
      />
      <div
        className={`absolute bottom-1 right-1 w-3 h-3 border-r-2 border-b-2 ${
          isNewTrack ? "border-yellow-400" : "border-blue-400"
        }`}
      />
    </div>
  );
};
