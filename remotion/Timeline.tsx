"use client";
import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  memo,
  useTransition,
} from "react";
import {
  Image,
  Music4,
  Shapes,
  Trash2,
  Type,
  ZoomInIcon,
  ZoomOutIcon,
} from "lucide-react";
import { Button, ScrollShadow, Skeleton, Tooltip } from "@heroui/react";

import { TimelineWaveform } from "./TimelineWaveform";

import TimelineFitIcon from "@/public/svg/Timelin-fit.svg";
import { useDrag } from "@/contexts/DragContext";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  setSelectedItem,
  splitItem,
  deleteItem,
  setTracks,
  setIsCropping,
  deleteTrack,
} from "@/store/slices/editingSlice";
import { type Track, type Item, isVideoItem } from "@/types/remotionType";
import { cn } from "@/utils/cn";
import VideoIconSvg from "@/public/svg/video-layer-icon.svg";
import { createItemFromDragData, generateId } from "@/utils/itemFactory";
import { TimelineContextMenu } from "@/components/TimelineContextMenu";
import { useTimelineContextMenu } from "@/hooks/useTimelineContextMenu";
import { formatTimeForMarker } from "@/utils/formatTime";
import { findNextAvailablePosition } from "@/utils/timelineDragUtils";
import { AdvancedDropZone } from "@/components/timeline/AdvancedDropZone";
import { FloatingScrollbar } from "@/components/ui/FloatingScrollbar";
import { getNextLayerNumber } from "@/utils/trackUtils";

interface TimelineProps {
  durationInFrames: number;
  fps: number;
  currentFrame: number;
  onFrameChange: (frame: number) => void;
  tracks: Track[];
  onTracksChange: (tracks: Track[]) => void;
}

const getItemColor = (itemType: string) => {
  switch (itemType) {
    case "video":
      return "bg-cyan-500";
    case "text":
      return "bg-rose-600";
    case "audio":
      return "bg-[#8b5cf6]";
    case "solid":
      return "bg-rose-400";
    case "image":
      return "bg-amber-500";
    default:
      return "bg-gray-400";
  }
};

const getItemIcon = (itemType: string) => {
  switch (itemType) {
    case "video":
      return <VideoIconSvg className="text-white " size={16} />;
    case "text":
      return (
        <div className="border border-white rounded-md p-0.5">
          <Type className="text-white" size={14} />
        </div>
      );
    case "audio":
      return (
        <div className="border border-white rounded-md p-0.5">
          <Music4 className="text-white" size={14} />
        </div>
      );
    case "image":
      return <Image className="text-white" size={18} />;
    case "solid":
      return (
        <div className="border border-white rounded-md p-0.5">
          <Shapes className="text-white" size={14} />
        </div>
      );
    default:
      return "📄";
  }
};

// Memoized TimelineItem component to prevent unnecessary re-renders
const TimelineItem = memo(
  ({
    item,
    trackIndex,
    itemIndex,
    durationInFrames,
    currentFrame,
    selectedItemId,
    isSplitting,
    onMouseDown,
    onClick,
    isDragging,
    dragPreview,
  }: {
    item: Item;
    trackIndex: number;
    itemIndex: number;
    durationInFrames: number;
    currentFrame: number;
    selectedItemId: string | null;
    isSplitting: boolean;
    onMouseDown: (
      e: React.MouseEvent,
      trackIndex: number,
      itemIndex: number,
      type: "move" | "resize-left" | "resize-right",
    ) => void;
    onClick: (item: Item, e: React.MouseEvent) => void;
    isDragging: boolean;
    dragPreview?: { from: number; durationInFrames: number } | null;
  }) => {
    const dispatch = useAppDispatch();
    const contextMenu = useTimelineContextMenu();
    const { tracks } = useAppSelector((state) => state.editing);

    const handleDelete = useCallback(
      (item: Item) => {
        dispatch(deleteItem(item.id));
      },
      [dispatch],
    );

    const handleDuplicate = useCallback(
      (item: Item) => {
        if (!item) return;

        // Find which track contains this item
        const trackIndex = tracks.findIndex((track) =>
          track.items.some((trackItem) => trackItem.id === item.id),
        );

        if (trackIndex === -1) return;

        // Create a new item with a unique ID
        const preferredPosition = item.from + item.durationInFrames;
        const duplicatedItem: Item = {
          ...item,
          id: generateId(item.type), // Ensure unique ID
          from: preferredPosition, // Place it right after the original
        };
        const updatedPreferredPosition = findNextAvailablePosition(
          duplicatedItem,
          preferredPosition,
          tracks,
          trackIndex,
        );

        duplicatedItem.from = updatedPreferredPosition;

        // Create new tracks array with the duplicated item inserted
        const newTracks = tracks.map((track, tIndex) => {
          if (tIndex === trackIndex) {
            const itemIndex = track.items.findIndex(
              (trackItem) => trackItem.id === item.id,
            );
            const newItems = [...track.items];

            // Insert the duplicated item right after the original
            newItems.splice(itemIndex + 1, 0, duplicatedItem);

            return {
              ...track,
              items: newItems,
            };
          }

          return track;
        });

        // Update tracks and select the duplicated item
        dispatch(setTracks(newTracks));
        dispatch(setSelectedItem({ item: duplicatedItem }));
      },
      [tracks, setTracks, dispatch],
    );

    // Use drag preview if available, otherwise use item properties
    const displayItem = dragPreview ? { ...item, ...dragPreview } : item;
    const startPercentage = (displayItem.from / durationInFrames) * 100;
    const widthPercentage =
      (displayItem.durationInFrames / durationInFrames) * 100;

    const isSelected = item.id === selectedItemId;
    const isCurrentlyDragging = isDragging && dragPreview;

    // Calculate duration limits for video items considering playback rate
    const getVideoLimits = () => {
      if (!isVideoItem(item) || !item.originalDurationInFrames) {
        return {
          canExtendLeft: true,
          canExtendRight: true,
          canReduceLeft: true,
          canReduceRight: true,
          isAtMaxDuration: false,
        };
      }

      const videoStartFrame = item.videoStartFrame || 0;
      const videoEndFrame =
        item.videoEndFrame || videoStartFrame + item.durationInFrames;
      const originalDuration = item.originalDurationInFrames;
      const playbackRate = item.playbackRate || 1;

      // Can extend left if video start frame > 0
      const canExtendLeft = videoStartFrame > 0;

      // Can extend right if there's more video content available
      const remainingVideoFrames = originalDuration - videoEndFrame;
      const canExtendRight = remainingVideoFrames > 0;

      // Can always reduce duration (trimming is always allowed)
      const canReduceLeft = true;
      const canReduceRight = true;

      // At max duration if using all available video content at current speed
      const maxPossibleTimelineDuration = Math.floor(
        (originalDuration - videoStartFrame) / playbackRate,
      );
      const isAtMaxDuration =
        item.durationInFrames >= maxPossibleTimelineDuration;

      return {
        canExtendLeft,
        canExtendRight,
        canReduceLeft,
        canReduceRight,
        isAtMaxDuration,
      };
    };

    const { canExtendLeft, canExtendRight, isAtMaxDuration } = getVideoLimits();

    return (
      <TimelineContextMenu
        isOpen={contextMenu.isOpen}
        item={contextMenu.selectedItem}
        position={contextMenu.position}
        onDelete={handleDelete}
        onDuplicate={handleDuplicate}
        onOpenChange={contextMenu.handleClose}
      >
        <button
          className={cn(
            `absolute h-12 ${getItemColor(item.type)} overflow-hidden rounded-lg top-2 border-2 border-transparent`,
            isSelected && "border-primary",
            isSplitting
              ? "cursor-crosshair hover:brightness-110"
              : "cursor-move hover:opacity-80",
            isCurrentlyDragging && "opacity-90 shadow-xl z-20 scale-[1.02]",
          )}
          style={{
            left: `${startPercentage}%`,
            width: `${widthPercentage}%`,
            transition: isCurrentlyDragging ? "none" : "all 0.15s ease-out",
            transform: isCurrentlyDragging ? "translateZ(0)" : "none",
            willChange: isCurrentlyDragging ? "left, width" : "auto",
          }}
          onClick={(e) => onClick(item, e)}
          onContextMenu={(e) => contextMenu.handleContextMenu(item, e)}
          onMouseDown={(e) => onMouseDown(e, trackIndex, itemIndex, "move")}
        >
          {/* Red line indicators for video limits - only show when at actual limits */}
          {isVideoItem(item) && item.originalDurationInFrames && (
            <>
              {/* Left limit indicator - only show if can't extend left */}
              {!canExtendLeft && (
                <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-red-500 z-30" />
              )}

              {/* Right limit indicator - only show if can't extend right */}
              {!canExtendRight && (
                <div className="absolute right-0 top-0 bottom-0 w-0.5 bg-red-500 z-30" />
              )}
            </>
          )}

          {/* Split indicator line */}
          {isSplitting &&
            currentFrame >= item.from &&
            currentFrame < item.from + item.durationInFrames && (
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-orange-400 opacity-0 hover:opacity-100 pointer-events-none z-20"
                style={{
                  left: `${((currentFrame - item.from) / item.durationInFrames) * 100}%`,
                }}
              />
            )}

          {/* Left resize handle - always allow resizing (extending or reducing) */}
          {!isSplitting && (
            <div
              className="absolute left-0 top-0 w-2 h-full cursor-ew-resize z-10 hover:opacity-100 opacity-20 transition-opacity"
              role="presentation"
              title="Resize start"
              onMouseDown={(e) => {
                onMouseDown(e, trackIndex, itemIndex, "resize-left");
              }}
            >
              <div
                className={cn(
                  "h-9 w-1.5 ml-2 mt-1.5 rounded-lg border border-black",
                  "bg-white", // Always white since resizing is always allowed
                )}
              />
            </div>
          )}

          {/* Item content */}
          <div className="absolute inset-4 flex items-center justify-between text-white text-xs font-medium pointer-events-none select-none ">
            <div className="flex items-center space-x-1 ml-2 z-40">
              <span>{getItemIcon(item.type)}</span>
              <span className="truncate">
                {item.type === "text"
                  ? item.text
                  : item.type === "video"
                    ? item.title?.slice(0, 20)
                    : item.type === "solid"
                      ? "Solid"
                      : item.type}
              </span>

              {isSplitting && <span className="text-orange-400 ml-1">✂️</span>}
            </div>

            {/* Duration and limit info */}
            <div className="text-xs opacity-70 z-40 flex flex-col items-end">
              <span>{displayItem.durationInFrames}f</span>
              {/* {isVideoItem(item) &&
                item.originalDurationInFrames &&
                isAtMaxDuration && (
                  <span className="text-black text-[10px]">Max duration</span>
                )} */}
            </div>

            {item.type === "audio" && (
              <div className="absolute w-full flex items-center opacity-100">
                <TimelineWaveform src={item.src} />
              </div>
            )}
          </div>

          {/* Right resize handle - always allow resizing (extending or reducing) */}
          {!isSplitting && (
            <div
              className="absolute right-0 top-0 w-2 h-full z-10 mr-1 hover:opacity-100 opacity-20 transition-opacity cursor-ew-resize"
              role="presentation"
              title="Resize end"
              onMouseDown={(e) => {
                onMouseDown(e, trackIndex, itemIndex, "resize-right");
              }}
            >
              <div
                className={cn(
                  "h-9 w-1.5 mt-1.5 rounded-lg border border-black",
                  "bg-white", // Always white since resizing is always allowed
                )}
              />
            </div>
          )}
        </button>
      </TimelineContextMenu>
    );
  },
);

TimelineItem.displayName = "TimelineItem";

// Memoized Track component
const Track = memo(
  ({
    track,
    trackIndex,
    durationInFrames,
    currentFrame,
    selectedItemId,
    isSplitting,
    onItemMouseDown,
    onItemClick,
    dragState,
    onDragOver,
    onDragLeave,
    onDrop,
    dragOverTrack,
    dragOverPosition,
    showDropIndicator,
  }: {
    track: Track;
    trackIndex: number;
    durationInFrames: number;
    currentFrame: number;
    selectedItemId: string | null;
    isSplitting: boolean;
    onItemMouseDown: (
      e: React.MouseEvent,
      trackIndex: number,
      itemIndex: number,
      type: "move" | "resize-left" | "resize-right",
    ) => void;
    onItemClick: (item: Item, e: React.MouseEvent) => void;
    dragState: any;
    onDragOver: (e: React.DragEvent, trackIndex: number) => void;
    onDragLeave: (e: React.DragEvent) => void;
    onDrop: (e: React.DragEvent, trackIndex: number) => void;
    dragOverTrack: number | null;
    dragOverPosition: number | null;
    showDropIndicator: boolean;
  }) => {
    return (
      <div
        className={`h-16 border-b border-neutral-800/30 ${
          dragOverTrack === trackIndex ? "bg-neutral-600/30" : ""
        }`}
        onDragLeave={onDragLeave}
        onDragOver={(e) => onDragOver(e, trackIndex)}
        onDrop={(e) => onDrop(e, trackIndex)}
      >
        {track.items.map((item, itemIndex) => {
          const isDraggingThisItem =
            dragState?.trackIndex === trackIndex &&
            dragState?.itemIndex === itemIndex;
          const dragPreview = isDraggingThisItem ? dragState.preview : null;

          return (
            <TimelineItem
              key={item.id}
              currentFrame={currentFrame}
              dragPreview={dragPreview}
              durationInFrames={durationInFrames}
              isDragging={isDraggingThisItem}
              isSplitting={isSplitting}
              item={item}
              itemIndex={itemIndex}
              selectedItemId={selectedItemId}
              trackIndex={trackIndex}
              onClick={onItemClick}
              onMouseDown={onItemMouseDown}
            />
          );
        })}

        {/* Drop indicator */}
        {showDropIndicator &&
          dragOverTrack === trackIndex &&
          dragOverPosition !== null && (
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-yellow-400 z-10"
              style={{
                left: `${(dragOverPosition / durationInFrames) * 100}%`,
              }}
            >
              <div className="absolute -top-1 -left-1 w-2 h-2 bg-yellow-400 rounded-full" />
            </div>
          )}
      </div>
    );
  },
);

Track.displayName = "Track";

export default function Timeline({
  durationInFrames,
  fps,
  currentFrame,
  onFrameChange,
  tracks,
  onTracksChange,
}: TimelineProps) {
  // Calculate timeline duration with padding (only for UI)
  const TIMELINE_PADDING_SECONDS = 5;
  const paddingFrames = TIMELINE_PADDING_SECONDS * fps;
  const timelineDurationInFrames = durationInFrames + paddingFrames;

  const dispatch = useAppDispatch();
  const { dragData, isDragging } = useDrag();
  const timelineRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const timelineContainerRef = useRef<HTMLDivElement>(null); // Add container ref for scrolling
  const rulerContainerRef = useRef<HTMLDivElement>(null); // Add this ref
  const [isDraggingPlayhead, setIsDraggingPlayhead] = useState(false);
  const selectedItem = useAppSelector((state) => state.editing.selectedItem);
  const { isSplitting, canvasProperties, isLoading } = useAppSelector(
    (state) => state.editing,
  );
  const [isPending, startTransition] = useTransition();
  const [dragOverTrack, setDragOverTrack] = useState<number | null>(null);
  const [dragOverPosition, setDragOverPosition] = useState<number | null>(null);
  const [showDropIndicator, setShowDropIndicator] = useState(false);

  const [isDraggingLayer, setIsDraggingLayer] = useState(false);
  const [draggedLayerIndex, setDraggedLayerIndex] = useState<number | null>(
    null,
  );
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);

  const hasContent = tracks.some((track) => track.items.length > 0);

  // Enhanced drag state with preview
  const [dragState, setDragState] = useState<{
    type: "move" | "resize-left" | "resize-right";
    trackIndex: number;
    itemIndex: number;
    startX: number;
    originalItem: Item;
    preview: { from: number; durationInFrames: number } | null;
  } | null>(null);

  const formatTime = useCallback(
    (frame: number) => {
      const seconds = frame / fps;
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = Math.floor(seconds % 60);
      const frames = frame % fps;

      return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
        .toString()
        .padStart(2, "0")}:${frames.toString().padStart(2, "0")}`;
    },
    [fps],
  );

  // Zoom configuration - now affects timeline width instead of visible duration
  const [zoomLevel, setZoomLevel] = useState(1); // 1 = normal, 2 = 2x zoom, 0.5 = 0.5x zoom
  const [zoomLevels] = useState([
    1, 1.5, 2, 3, 4, 6, 8, 12, 16, 18, 20, 22, 24, 26, 28, 30,
  ]);

  // Calculate timeline width based on zoom level
  const baseTimelineWidth = 1500; // Base width in pixels
  const timelineWidth = useMemo(() => {
    return Math.round(baseTimelineWidth * zoomLevel);
  }, [zoomLevel]);

  // Time markers - now uses full duration and timeline width
  const timeMarkers = useMemo(() => {
    const minMarkerSpacingPx = 80;
    const totalSeconds = timelineDurationInFrames / fps;

    // Calculate how many markers can fit with minimum spacing based on timeline width
    const maxPossibleMarkers = Math.floor(timelineWidth / minMarkerSpacingPx);

    // Adjust interval options based on zoom level
    let intervalOptions = [
      0.1,
      0.2,
      0.5,
      1,
      2,
      5,
      10,
      15,
      30, // seconds
      60,
      120,
      300,
      600, // 1min, 2min, 5min, 10min
      900,
      1800,
      3600, // 15min, 30min, 1hour
      7200,
      10800,
      21600, // 2hour, 3hour, 6hour
    ];

    // Filter intervals based on zoom level
    if (zoomLevel > 4) {
      intervalOptions = intervalOptions.filter((interval) => interval <= 30);
    } else if (zoomLevel > 2) {
      intervalOptions = intervalOptions.filter((interval) => interval <= 300);
    }

    // Find the best interval
    let bestInterval = intervalOptions[0];

    for (const interval of intervalOptions) {
      const markerCount = Math.ceil(totalSeconds / interval);

      if (markerCount <= maxPossibleMarkers) {
        bestInterval = interval;
        break;
      }
    }

    // Convert interval to frames
    const frameInterval = bestInterval * fps;
    const markers = [];

    // Generate markers using full duration
    for (
      let frame = 0;
      frame <= timelineDurationInFrames;
      frame += frameInterval
    ) {
      if (frame > timelineDurationInFrames) break;

      const markerPosition = (frame / timelineDurationInFrames) * 100;
      const seconds = frame / fps;

      let displayText = formatTimeForMarker(seconds, totalSeconds);

      markers.push(
        <div
          key={frame}
          className="absolute top-0 flex flex-col items-center select-none font-rubik font-normal"
          style={{
            left: `${markerPosition}%`,
            transform: "translateX(-50%)",
            minWidth: "1px",
          }}
        >
          <span className="text-xs text-white/70 whitespace-nowrap font-medium">
            {displayText}
          </span>
          <div className="w-px h-3 bg-white/50 mt-1" />
        </div>,
      );

      // Add minor tick marks for better granularity
      if (
        bestInterval >= 1 &&
        frame + frameInterval <= timelineDurationInFrames &&
        zoomLevel > 1
      ) {
        const minorInterval = frameInterval / (bestInterval >= 60 ? 4 : 2);

        for (let i = 1; i < (bestInterval >= 60 ? 4 : 2); i++) {
          const minorFrame = frame + minorInterval * i;

          if (minorFrame > timelineDurationInFrames) break;

          const minorPosition = (minorFrame / timelineDurationInFrames) * 100;

          markers.push(
            <div
              key={`minor-${minorFrame}`}
              className="absolute top-0 flex flex-col items-center select-none"
              style={{
                left: `${minorPosition}%`,
                transform: "translateX(-50%)",
              }}
            >
              <div className="w-px h-1.5 bg-white/25 mt-5" />
            </div>,
          );
        }
      }
    }

    return markers;
  }, [timelineDurationInFrames, fps, formatTime, timelineWidth, zoomLevel]);

  // Update progress calculation to use full duration
  const progressPercentage = useMemo(
    () => (currentFrame / timelineDurationInFrames) * 100,
    [currentFrame, timelineDurationInFrames],
  );

  // Update calculateDragPreview function to use consistent duration
  const calculateDragPreview = useCallback(
    (
      originalItem: Item,
      deltaFrames: number,
      dragType: "move" | "resize-left" | "resize-right",
    ) => {
      // Get the current track
      const currentTrack = tracks[dragState?.trackIndex || 0];

      if (!currentTrack) return null;

      // Helper function to check for collisions with other items
      const checkCollision = (newFrom: number, newDuration: number) => {
        return currentTrack.items.some((item, index) => {
          // Skip the item being dragged
          if (index === dragState?.itemIndex) return false;

          const itemEnd = item.from + item.durationInFrames;
          const newEnd = newFrom + newDuration;

          // Check if ranges overlap
          return newFrom < itemEnd && newEnd > item.from;
        });
      };

      // Helper function to find the nearest valid position
      const findNearestValidPosition = (
        preferredFrom: number,
        duration: number,
      ) => {
        // Sort other items by start time
        const otherItems = currentTrack.items
          .map((item, index) => ({ ...item, originalIndex: index }))
          .filter((item) => item.originalIndex !== dragState?.itemIndex)
          .sort((a, b) => a.from - b.from);

        // Try the preferred position first
        if (!checkCollision(preferredFrom, duration)) {
          return preferredFrom;
        }

        // Find all gaps between items and check if our item can fit
        const gaps = [];

        // Gap before first item
        if (otherItems.length > 0 && otherItems[0].from > 0) {
          gaps.push({
            start: 0,
            end: otherItems[0].from,
            size: otherItems[0].from,
          });
        }

        // Gaps between items
        for (let i = 0; i < otherItems.length - 1; i++) {
          const currentItem = otherItems[i];
          const nextItem = otherItems[i + 1];
          const gapStart = currentItem.from + currentItem.durationInFrames;
          const gapEnd = nextItem.from;
          const gapSize = gapEnd - gapStart;

          if (gapSize > 0) {
            gaps.push({
              start: gapStart,
              end: gapEnd,
              size: gapSize,
            });
          }
        }

        // Gap after last item
        if (otherItems.length > 0) {
          const lastItem = otherItems[otherItems.length - 1];
          const gapStart = lastItem.from + lastItem.durationInFrames;
          const maxEnd = timelineDurationInFrames; // Use original timeline duration for limits

          if (maxEnd > gapStart) {
            gaps.push({
              start: gapStart,
              end: maxEnd,
              size: maxEnd - gapStart,
            });
          }
        }

        // Find the best gap that can fit our item
        let bestPosition = preferredFrom;
        let minDistance = Infinity;

        for (const gap of gaps) {
          if (gap.size >= duration) {
            // Try different positions within this gap
            const positions = [
              gap.start, // Start of gap
              Math.min(gap.end - duration, Math.max(gap.start, preferredFrom)), // Preferred position if it fits
              gap.end - duration, // End of gap
            ].filter((pos) => pos >= gap.start && pos + duration <= gap.end);

            for (const position of positions) {
              if (
                position >= 0 &&
                position + duration <= timelineDurationInFrames // Use original timeline duration
              ) {
                const distance = Math.abs(position - preferredFrom);

                if (distance < minDistance) {
                  minDistance = distance;
                  bestPosition = position;
                }
              }
            }
          }
        }

        // If no gap found, try to place at the end of timeline
        if (minDistance === Infinity && otherItems.length > 0) {
          const lastItem = otherItems[otherItems.length - 1];
          const endPosition = lastItem.from + lastItem.durationInFrames;

          if (endPosition + duration <= timelineDurationInFrames) {
            bestPosition = endPosition;
          }
        }

        // If still no valid position, try placing at the beginning
        if (minDistance === Infinity && duration <= timelineDurationInFrames) {
          if (otherItems.length === 0 || otherItems[0].from >= duration) {
            bestPosition = 0;
          }
        }

        return Math.max(
          0,
          Math.min(bestPosition, timelineDurationInFrames - duration), // Use original timeline duration
        );
      };

      if (dragType === "move") {
        const preferredFrom = Math.max(
          0,
          Math.min(
            originalItem.from + deltaFrames,
            timelineDurationInFrames - originalItem.durationInFrames,
          ),
        );

        const validFrom = findNearestValidPosition(
          preferredFrom,
          originalItem.durationInFrames,
        );

        return {
          from: validFrom,
          durationInFrames: originalItem.durationInFrames,
        };
      } else if (dragType === "resize-left") {
        let newFrom = originalItem.from + deltaFrames;

        // For video items, check video start frame limits ONLY when extending (deltaFrames < 0)
        if (
          isVideoItem(originalItem) &&
          originalItem.originalDurationInFrames &&
          deltaFrames < 0 // Only check limits when extending left (negative delta)
        ) {
          const currentVideoStart = originalItem.videoStartFrame || 0;
          const maxLeftExtension = currentVideoStart;
          const requestedExtension = -deltaFrames; // positive value for extension

          if (requestedExtension > maxLeftExtension) {
            // Limit the extension to available video content
            newFrom = originalItem.from - maxLeftExtension;
          }
        }

        // Apply general constraints
        newFrom = Math.max(
          0,
          Math.min(
            newFrom,
            originalItem.from + originalItem.durationInFrames - 10,
          ),
        );

        const framesChanged = newFrom - originalItem.from;
        const newDuration = originalItem.durationInFrames - framesChanged;

        // Check for collision when resizing left
        if (checkCollision(newFrom, newDuration)) {
          // Find the rightmost item that would conflict
          const conflictingItems = currentTrack.items.filter((item, index) => {
            if (index === dragState?.itemIndex) return false;

            return (
              item.from + item.durationInFrames > newFrom &&
              item.from < originalItem.from
            );
          });

          if (conflictingItems.length > 0) {
            const rightmostConflict = conflictingItems.reduce((max, item) =>
              item.from + item.durationInFrames >
              max.from + max.durationInFrames
                ? item
                : max,
            );

            // Adjust newFrom to not overlap
            const adjustedFrom =
              rightmostConflict.from + rightmostConflict.durationInFrames;
            const adjustedFramesChanged = adjustedFrom - originalItem.from;
            const adjustedDuration =
              originalItem.durationInFrames - adjustedFramesChanged;

            if (adjustedDuration >= 10) {
              return { from: adjustedFrom, durationInFrames: adjustedDuration };
            }
          }

          // If can't resize without collision, return original
          return {
            from: originalItem.from,
            durationInFrames: originalItem.durationInFrames,
          };
        }

        return { from: newFrom, durationInFrames: newDuration };
      } else if (dragType === "resize-right") {
        // For video items, calculate limits based on available video content and playback rate
        let maxDuration = timelineDurationInFrames - originalItem.from; // Use original timeline duration

        if (
          isVideoItem(originalItem) &&
          originalItem.originalDurationInFrames &&
          deltaFrames > 0 // Only check limits when extending right (positive delta)
        ) {
          const currentVideoStart = originalItem.videoStartFrame || 0;
          const playbackRate = originalItem.playbackRate || 1;

          // Calculate how much video content is available from the current start point
          const availableVideoFrames =
            originalItem.originalDurationInFrames - currentVideoStart;

          // Calculate the maximum timeline duration based on available video content and speed
          const maxTimelineDuration = Math.floor(
            availableVideoFrames / playbackRate,
          );

          maxDuration = Math.min(maxDuration, maxTimelineDuration);
        }

        const requestedDuration = originalItem.durationInFrames + deltaFrames;
        let newDuration = Math.max(
          10,
          Math.min(requestedDuration, maxDuration),
        );

        // Check for collision when resizing right
        if (checkCollision(originalItem.from, newDuration)) {
          // Find the leftmost item that would conflict
          const conflictingItems = currentTrack.items.filter((item, index) => {
            if (index === dragState?.itemIndex) return false;

            return (
              item.from < originalItem.from + newDuration &&
              item.from >= originalItem.from + originalItem.durationInFrames
            );
          });

          if (conflictingItems.length > 0) {
            const leftmostConflict = conflictingItems.reduce((min, item) =>
              item.from < min.from ? item : min,
            );

            // Adjust duration to not overlap
            const maxAllowedDuration =
              leftmostConflict.from - originalItem.from;

            newDuration = Math.max(
              10,
              Math.min(newDuration, maxAllowedDuration),
            );
          }
        }

        return { from: originalItem.from, durationInFrames: newDuration };
      }

      return null;
    },
    [timelineDurationInFrames, tracks, dragState],
  );

  const handleTimelineClick = useCallback(
    (e: React.MouseEvent, ref: React.RefObject<HTMLDivElement | null>) => {
      if (!ref.current || isDraggingPlayhead || dragState) return;

      const rect = ref.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percentage = x / rect.width;
      const newFrame = Math.round(percentage * timelineDurationInFrames);
      const clampedFrame = Math.max(
        0,
        Math.min(newFrame, timelineDurationInFrames - 1),
      );

      onFrameChange(clampedFrame);
    },
    [isDraggingPlayhead, dragState, timelineDurationInFrames, onFrameChange],
  );

  const handleRulerMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!dragState && !isDraggingPlayhead) {
        handleTimelineClick(e, rulerRef);
      }
    },
    [dragState, isDraggingPlayhead, handleTimelineClick],
  );

  const handlePlayheadMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDraggingPlayhead(true);
  }, []);

  const handleItemMouseDown = useCallback(
    (
      e: React.MouseEvent,
      trackIndex: number,
      itemIndex: number,
      type: "move" | "resize-left" | "resize-right",
    ) => {
      e.stopPropagation();

      if (isSplitting) {
        const item = tracks[trackIndex].items[itemIndex];

        if (timelineRef.current) {
          const rect = timelineRef.current.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const percentage = x / rect.width;
          const clickFrame = Math.round(percentage * timelineDurationInFrames);

          const itemStartFrame = item.from;
          const itemEndFrame = item.from + item.durationInFrames;

          if (clickFrame >= itemStartFrame && clickFrame < itemEndFrame) {
            dispatch(
              splitItem({
                itemId: item.id,
                splitFrame: clickFrame,
              }),
            );
          }
        }

        return;
      }

      const originalItem = tracks[trackIndex].items[itemIndex];

      // Always allow resize operations to start - restrictions will be applied during drag
      setDragState({
        type,
        trackIndex,
        itemIndex,
        startX: e.clientX,
        originalItem: { ...originalItem },
        preview: null,
      });
    },
    [isSplitting, tracks, timelineDurationInFrames, dispatch],
  );

  const handleItemClick = useCallback(
    (item: Item, e: React.MouseEvent) => {
      e.stopPropagation();

      if (isSplitting) {
        if (timelineRef.current) {
          const rect = timelineRef.current.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const percentage = x / rect.width;
          const clickFrame = Math.round(percentage * timelineDurationInFrames);

          const itemStartFrame = item.from;
          const itemEndFrame = item.from + item.durationInFrames;

          if (clickFrame >= itemStartFrame && clickFrame < itemEndFrame) {
            dispatch(
              splitItem({
                itemId: item.id,
                splitFrame: clickFrame,
              }),
            );
          }
        }
      } else {
        dispatch(setSelectedItem({ item }));
      }
    },
    [isSplitting, timelineDurationInFrames, dispatch],
  );

  // Optimized mouse move handler
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (isDraggingPlayhead && rulerRef.current) {
        const rect = rulerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percentage = Math.max(0, Math.min(x / rect.width, 1));
        const newFrame = Math.round(percentage * timelineDurationInFrames);
        const clampedFrame = Math.max(
          0,
          Math.min(newFrame, timelineDurationInFrames - 1),
        );

        onFrameChange(clampedFrame);
      } else if (dragState && timelineRef.current) {
        const rect = timelineRef.current.getBoundingClientRect();
        const deltaX = e.clientX - dragState.startX;
        const deltaFrames = Math.round(
          (deltaX / rect.width) * timelineDurationInFrames,
        );

        // Calculate preview with constraints
        const preview = calculateDragPreview(
          dragState.originalItem,
          deltaFrames,
          dragState.type,
        );

        // Only update if preview is different (prevents unnecessary updates)
        if (
          preview &&
          (!dragState.preview ||
            preview.from !== dragState.preview.from ||
            preview.durationInFrames !== dragState.preview.durationInFrames)
        ) {
          setDragState((prev) => (prev ? { ...prev, preview } : null));

          // Update tracks with validated changes
          const newTracks = tracks.map((track, tIndex) => ({
            ...track,
            items: track.items.map((item, iIndex) => {
              if (
                tIndex === dragState.trackIndex &&
                iIndex === dragState.itemIndex
              ) {
                const newItem = { ...item };

                if (dragState.type === "move") {
                  newItem.from = preview.from;
                } else if (dragState.type === "resize-left") {
                  const framesChanged =
                    preview.from - dragState.originalItem.from;

                  newItem.from = preview.from;
                  newItem.durationInFrames = preview.durationInFrames;

                  if (
                    isVideoItem(item) &&
                    isVideoItem(dragState.originalItem)
                  ) {
                    const originalVideoStart =
                      dragState.originalItem.videoStartFrame || 0;
                    const originalVideoEnd =
                      dragState.originalItem.videoEndFrame ||
                      originalVideoStart +
                        dragState.originalItem.durationInFrames;

                    newItem.videoStartFrame =
                      originalVideoStart + framesChanged;
                    newItem.videoEndFrame = originalVideoEnd;
                  }
                } else if (dragState.type === "resize-right") {
                  newItem.durationInFrames = preview.durationInFrames;

                  if (
                    isVideoItem(item) &&
                    isVideoItem(dragState.originalItem)
                  ) {
                    const originalVideoStart =
                      dragState.originalItem.videoStartFrame || 0;
                    const playbackRate =
                      dragState.originalItem.playbackRate || 1;

                    // Calculate the video end frame based on the new timeline duration
                    // For slow speeds (< 1), more timeline frames = more video frames used
                    // For fast speeds (> 1), fewer timeline frames = fewer video frames used
                    const videoFramesNeeded = Math.round(
                      preview.durationInFrames * playbackRate,
                    );
                    const newVideoEndFrame =
                      originalVideoStart + videoFramesNeeded;

                    // Ensure we don't exceed original video duration
                    const maxVideoEndFrame =
                      dragState.originalItem.originalDurationInFrames ||
                      newVideoEndFrame;
                    const clampedVideoEndFrame = Math.min(
                      newVideoEndFrame,
                      maxVideoEndFrame,
                    );

                    newItem.videoStartFrame = originalVideoStart;
                    newItem.videoEndFrame = clampedVideoEndFrame;

                    // If video end frame was clamped, recalculate timeline duration
                    if (clampedVideoEndFrame < newVideoEndFrame) {
                      const actualVideoFramesUsed =
                        clampedVideoEndFrame - originalVideoStart;

                      newItem.durationInFrames = Math.floor(
                        actualVideoFramesUsed / playbackRate,
                      );
                    }
                  }
                }

                return newItem;
              }

              return item;
            }),
          }));

          // Use transition for non-critical updates
          startTransition(() => {
            onTracksChange(newTracks);
          });
        }
      }
    };

    const handleGlobalMouseUp = () => {
      setIsDraggingPlayhead(false);
      setDragState(null);
    };

    // Use passive listeners for better performance
    document.addEventListener("mouseup", handleGlobalMouseUp);
    document.addEventListener("mousemove", handleGlobalMouseMove, {
      passive: true,
    });

    return () => {
      document.removeEventListener("mouseup", handleGlobalMouseUp);
      document.removeEventListener("mousemove", handleGlobalMouseMove);
    };
  }, [
    isDraggingPlayhead,
    dragState,
    timelineDurationInFrames,
    onFrameChange,
    tracks,
    onTracksChange,
    calculateDragPreview,
  ]);

  // Update drag handlers to use timelineDurationInFrames
  const handleDragOver = useCallback(
    (e: React.DragEvent, trackIndex: number) => {
      if (!isDragging || !dragData) return;

      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";

      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const timelineWidth = rect.width;
      const framePosition = Math.round(
        (x / timelineWidth) * timelineDurationInFrames,
      );

      setDragOverTrack(trackIndex);
      setDragOverPosition(framePosition);
      setShowDropIndicator(true);
    },
    [isDragging, dragData, timelineDurationInFrames],
  );

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    // Only hide indicator if leaving the timeline completely
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setShowDropIndicator(false);
      setDragOverTrack(null);
      setDragOverPosition(null);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent, trackIndex: number) => {
      e.preventDefault();

      if (!dragData || !isDragging) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const timelineWidth = rect.width;
      const framePosition = Math.round(
        (x / timelineWidth) * timelineDurationInFrames,
      );

      // Warn if dropping in padding area
      if (framePosition >= durationInFrames) {
        console.warn(
          "Dropping in buffer area - this will extend the content duration",
        );
      }

      // Create new item based on drag data
      let newItem: Item;

      newItem = createItemFromDragData(
        dragData,
        framePosition,
        canvasProperties,
        tracks,
        fps,
      );

      // Create a deep copy of tracks to avoid mutating immutable state
      const newTracks = tracks.map((track) => ({
        ...track,
        items: [...track.items], // Create new array for items
      }));

      if (trackIndex >= newTracks.length) {
        const nextLayerNumber = getNextLayerNumber(newTracks);

        const newTrack = {
          id: `track-${Math.random().toString(36).substr(2, 9)}`,
          name: `${newItem.type.charAt(0).toUpperCase() + newItem.type.slice(1)} layer ${nextLayerNumber}`,
          items: [newItem], // New array
          zIndex: newTracks.length + 1,
        };

        newTracks.unshift(newTrack);
      } else {
        // Add to existing track
        const track = newTracks[trackIndex];

        // Check for conflicts and adjust position if needed
        const conflictingItem = track.items.find(
          (item) =>
            framePosition < item.from + item.durationInFrames &&
            framePosition + newItem.durationInFrames > item.from,
        );

        if (conflictingItem) {
          newItem.from =
            conflictingItem.from + conflictingItem.durationInFrames;
        }

        // Push to the new array (not the original immutable one)
        track.items.unshift(newItem);
      }

      onTracksChange(newTracks);

      // Reset drag state
      setShowDropIndicator(false);
      setDragOverTrack(null);
      setDragOverPosition(null);
    },
    [
      dragData,
      isDragging,
      timelineDurationInFrames,
      durationInFrames,
      fps,
      tracks,
      onTracksChange,
    ],
  );

  // Add visual boundary indicator
  const actualDurationPercentage =
    (durationInFrames / timelineDurationInFrames) * 100;

  const renderCompositionBoundary = useMemo(
    () => (
      <>
        {/* Actual composition area */}
        <div
          className="absolute top-0 bottom-0 pointer-events-none border-r-2 border-blue-400/50"
          style={{
            left: 0,
            width: `${Math.min(actualDurationPercentage, 100)}%`,
          }}
        />

        {/* Padding area - only show if visible */}
        {actualDurationPercentage < 100 && (
          <div
            className="absolute top-0 bottom-0 bg-yellow-500/5 pointer-events-none"
            style={{
              left: `${actualDurationPercentage}%`,
              right: 0,
            }}
          />
        )}
      </>
    ),
    [actualDurationPercentage],
  );

  // Add this helper function to handle layer reordering
  const reorderTracks = useCallback(
    (fromIndex: number, toIndex: number) => {
      const newTracks = [...tracks];
      const [movedTrack] = newTracks.splice(fromIndex, 1);

      newTracks.splice(toIndex, 0, movedTrack);

      // Update z-index for all tracks based on their new positions
      const updatedTracks = newTracks.map((track, index) => {
        const newTrackZIndex = newTracks.length - index; // Higher index = higher z-index (top layer)

        return {
          ...track,
          zIndex: newTrackZIndex,
          // Update all items in this track to have the same z-index as the track
          items: track.items.map((item) => ({
            ...item,
            zIndex: newTrackZIndex,
          })),
        };
      });

      onTracksChange(updatedTracks);
    },
    [tracks, onTracksChange],
  );

  // Add layer drag handlers
  const handleLayerDragStart = useCallback(
    (e: React.DragEvent, trackIndex: number) => {
      setIsDraggingLayer(true);
      setDraggedLayerIndex(trackIndex);
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", trackIndex.toString());

      // Create a custom drag image
      const dragImage = e.currentTarget.cloneNode(true) as HTMLElement;

      dragImage.style.opacity = "0.8";
      e.dataTransfer.setDragImage(dragImage, 0, 0);
    },
    [],
  );

  const handleLayerDragOver = useCallback(
    (e: React.DragEvent, targetIndex: number) => {
      if (!isDraggingLayer || draggedLayerIndex === null) return;

      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      setDropTargetIndex(targetIndex);
    },
    [isDraggingLayer, draggedLayerIndex],
  );

  const handleLayerDragLeave = useCallback((e: React.DragEvent) => {
    // Only clear if actually leaving the drop zone
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDropTargetIndex(null);
    }
  }, []);

  const handleLayerDrop = useCallback(
    (e: React.DragEvent, targetIndex: number) => {
      e.preventDefault();

      if (draggedLayerIndex === null || draggedLayerIndex === targetIndex) {
        setIsDraggingLayer(false);
        setDraggedLayerIndex(null);
        setDropTargetIndex(null);

        return;
      }

      reorderTracks(draggedLayerIndex, targetIndex);

      // Reset drag state
      setIsDraggingLayer(false);
      setDraggedLayerIndex(null);
      setDropTargetIndex(null);
    },
    [draggedLayerIndex, reorderTracks],
  );

  const handleLayerDragEnd = useCallback(() => {
    setIsDraggingLayer(false);
    setDraggedLayerIndex(null);
    setDropTargetIndex(null);
  }, []);

  // Zoom controls
  const handleZoomIn = useCallback(() => {
    setZoomLevel((prev) => {
      const nextIndex = Math.min(
        zoomLevels.length - 1,
        zoomLevels.findIndex((level) => level === prev) + 1,
      );

      return zoomLevels[nextIndex];
    });
  }, [zoomLevels]);

  const handleZoomOut = useCallback(() => {
    setZoomLevel((prev) => {
      const prevIndex = Math.max(
        0,
        zoomLevels.findIndex((level) => level === prev) - 1,
      );

      return zoomLevels[prevIndex];
    });
  }, [zoomLevels]);

  const handleZoomReset = useCallback(() => {
    setZoomLevel(1);
  }, []);

  const handleZoomToFit = useCallback(() => {
    if (tracks.length === 0) return;

    // Fit the zoom to the visible range of the timeline
    const newZoomLevel = Math.max(
      0.1,
      Math.max(1, window.innerWidth / (durationInFrames * (1000 / fps))),
    );

    setZoomLevel(newZoomLevel);
  }, [tracks, fps]);

  const handleDeleteTrack = useCallback(
    (trackId: string | undefined) => {
      if (!trackId) return;
      dispatch(deleteTrack(trackId));
    },
    [dispatch],
  );

  return (
    <>
      {/* Time ruler with zoom controls */}
      <div className="flex w-[calc(100vw-65px)] border-r border-neutral-700 select-none z-50">
        <div className="p-2 text-white text-sm font-semibold bg-[#1C1D20] text-center min-w-[355px]">
          <h5 className="font-rubik font-normal">Layers</h5>
        </div>
        <div
          ref={rulerContainerRef}
          className="flex-1 overflow-x-auto overflow-y-visible w-[calc(100vw-80px)]" // Changed overflow-hidden to overflow-x-auto overflow-y-visible
          style={{
            scrollbarWidth: "none" /* Firefox */,
            msOverflowStyle: "none" /* IE and Edge */,
          }}
        >
          {/* Hide scrollbar for WebKit browsers */}
          <style jsx>{`
            div::-webkit-scrollbar {
              display: none;
            }
          `}</style>

          <div
            ref={rulerRef}
            className="h-9 bg-[#1C1D20] relative cursor-pointer border-l border-neutral-700 overflow-y-hidden select-none"
            role="none"
            style={{ width: `${timelineWidth}px`, scrollbarWidth: "none" }}
            onMouseDown={handleRulerMouseDown}
          >
            {timeMarkers}
            {renderCompositionBoundary}

            {/* Playhead */}
            <div
              className="absolute top-0 z-50 flex flex-col items-center"
              role="presentation"
              style={{
                left: `${progressPercentage}%`,
                transform: "translateX(-50%)",
              }}
              onMouseDown={handlePlayheadMouseDown}
            >
              <div
                className="cursor-grab active:cursor-grabbing"
                title="Drag to scrub timeline"
              >
                <svg
                  className=" text-orange-500"
                  fill="currentColor"
                  height="20"
                  viewBox="0 0 18 20"
                  width="18"
                >
                  <path d="M0 6C0 2.68629 2.68629 0 6 0H12C15.3137 0 18 2.68629 18 6V9.95748C18 11.5005 17.4055 12.9842 16.3401 14.1003L11.8934 18.7588C10.3177 20.4096 7.68234 20.4096 6.10658 18.7588L1.65987 14.1003C0.594455 12.9842 0 11.5005 0 9.95748V6Z" />
                </svg>
              </div>
              {/* Playhead line with higher z-index and proper positioning */}
              <div className="fixed z-[60] h-screen top-0 w-0.5 bg-orange-500 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Update timeline container to allow playhead line to show through */}
      {false ? (
        <div className="w-full bg-black flex flex-col  min-h-[17.3rem] max-h-72">
          <Skeleton className="h-full w-full" />
        </div>
      ) : (
        <ScrollShadow
          hideScrollBar
          className="bg-black flex flex-col min-h-72 max-h-72 flex-1 overflow-y-scroll  w-[calc(100vw-65px)]"
          visibility="none"
        >
          {/* Zoom Controls */}
          <div className="z-50 absolute right-5 bottom-5 bg-[#1C1D20] px-4 py-2 rounded-md flex items-center gap-1">
            <Button
              isIconOnly
              className="text-white hover:bg-white/10 min-w-6 h-6"
              isDisabled={zoomLevel <= zoomLevels[0]}
              size="sm"
              title="Zoom Out - See more of the timeline at once"
              variant="light"
              onPress={handleZoomOut}
            >
              <ZoomOutIcon size={20} />
            </Button>

            <Button
              className="text-white hover:bg-white/10 text-xs px-2 h-6 min-w-0"
              size="sm"
              title="Reset Zoom (100%)"
              variant="light"
              onPress={handleZoomReset}
            >
              {Math.round(zoomLevel * 100)}%
            </Button>

            <Button
              isIconOnly
              className="text-white hover:bg-white/10 min-w-6 h-6"
              isDisabled={zoomLevel >= zoomLevels[zoomLevels.length - 1]}
              size="sm"
              title="Zoom In - See timeline details more closely"
              variant="light"
              onPress={handleZoomIn}
            >
              <ZoomInIcon size={20} />
            </Button>

            <Button
              isIconOnly
              className="text-white hover:bg-white/10 min-w-6 h-6 ml-1"
              size="sm"
              title="Fit timeline to window width"
              variant="light"
              onPress={handleZoomToFit}
            >
              <TimelineFitIcon className="text-white" size={20} />
            </Button>
          </div>

          <div className="flex-1 flex">
            {/* Layers Panel - Fixed width */}
            <div className="w-[356px] border-r border-neutral-700/50 select-none flex-shrink-0">
              {isDragging && (
                <div className="h-16 w-full flex flex-col items-center justify-center bg-yellow-400/5 border-b border-b-yellow-400/50  ">
                  <span className="text-white text-sm truncate">
                    Drop to create new layer
                  </span>
                </div>
              )}
              <div className="bg-black">
                {tracks.map((track, trackIndex) => {
                  const isDragging = draggedLayerIndex === trackIndex;
                  const isDropTarget = dropTargetIndex === trackIndex;
                  const shouldShowDropIndicator =
                    isDraggingLayer &&
                    isDropTarget &&
                    draggedLayerIndex !== trackIndex;

                  return (
                    <div key={track.id} className="relative bg-black">
                      {/* Drop indicator above */}
                      {shouldShowDropIndicator && (
                        <div className="absolute -top-0.5 left-0 right-0 h-1 bg-blue-400 z-50" />
                      )}

                      <div
                        draggable
                        className={cn(
                          "flex items-center py-2 px-2 justify-between border-b border-b-neutral-800/50 h-16 transition-all duration-150 cursor-move",
                          isDragging && "opacity-50 scale-95 bg-neutral-800/50",
                          isDropTarget &&
                            !isDragging &&
                            "bg-blue-500/10 border-blue-400/50",
                          "hover:bg-neutral-800/30",
                        )}
                        role="presentation"
                        onDragEnd={handleLayerDragEnd}
                        onDragLeave={handleLayerDragLeave}
                        onDragOver={(e) => handleLayerDragOver(e, trackIndex)}
                        onDragStart={(e) => handleLayerDragStart(e, trackIndex)}
                        onDrop={(e) => handleLayerDrop(e, trackIndex)}
                      >
                        <div className="flex items-center space-x-2">
                          {/* Drag handle */}
                          <div className="text-neutral-500 hover:text-neutral-300 transition-colors">
                            <svg
                              fill="currentColor"
                              height="12"
                              viewBox="0 0 12 12"
                              width="12"
                            >
                              <circle cx="2" cy="2" r="1" />
                              <circle cx="6" cy="2" r="1" />
                              <circle cx="10" cy="2" r="1" />
                              <circle cx="2" cy="6" r="1" />
                              <circle cx="6" cy="6" r="1" />
                              <circle cx="10" cy="6" r="1" />
                              <circle cx="2" cy="10" r="1" />
                              <circle cx="6" cy="10" r="1" />
                              <circle cx="10" cy="10" r="1" />
                            </svg>
                          </div>

                          <span className="px-2">
                            {getItemIcon(track.items[0]?.type)}
                          </span>

                          <div className="flex flex-col">
                            <span className="text-white text-sm truncate">
                              {track.name}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Tooltip
                            color="foreground"
                            content="Delete Track"
                            placement="top"
                          >
                            <Button
                              className="h-auto w-auto p-1 opacity-80"
                              color="danger"
                              variant="light"
                              onPress={() => handleDeleteTrack(track.id)}
                            >
                              <Trash2 className="h-5 w-5" />
                            </Button>
                          </Tooltip>

                          {/* Layer visibility toggle (optional) */}
                          {/* <button
                            className="text-neutral-400 hover:text-white transition-colors p-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              // TODO: Implement layer visibility toggle
                            }}
                          >
                            <svg
                              fill="currentColor"
                              height="16"
                              viewBox="0 0 24 24"
                              width="16"
                            >
                              <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
                            </svg>
                          </button> */}
                        </div>
                      </div>

                      {/* Drop indicator below for last item */}
                      {trackIndex === tracks.length - 1 &&
                        shouldShowDropIndicator && (
                          <div className="absolute -bottom-0.5 left-0 right-0 h-1 bg-blue-400 z-50" />
                        )}
                    </div>
                  );
                })}

                {/* Empty state when no tracks */}
                {tracks.length === 0 && (
                  <div className="h-16 flex items-center justify-center text-gray-500 text-sm">
                    No layers yet
                  </div>
                )}
              </div>
            </div>

            {/* Timeline Area - Now with horizontal scrolling */}
            <div
              ref={timelineContainerRef}
              className="flex-1 flex flex-col overflow-x-hidden overflow-y-hidden" // Changed to overflow-x-auto
              style={{
                maxWidth: "calc(100vw - 356px)", // Limit width to remaining screen space
                scrollbarWidth: "thin" /* Firefox */,
              }}
            >
              <FloatingScrollbar
                alwaysVisible={true}
                className="bg-black/30"
                orientation="horizontal"
                position={{ bottom: 0 }}
                siblingRef={rulerContainerRef}
                size="md"
                targetRef={timelineContainerRef}
                timelineWidth={timelineWidth}
                zoomLevel={zoomLevel}
              />

              <div
                className="flex flex-col flex-1"
                style={{
                  width: `${timelineWidth}px`,
                  minWidth: `${timelineWidth}px`,
                  maxWidth: `${timelineWidth}px`,
                }}
              >
                {/* Advanced drop zone for new track */}
                {(isDragging || !hasContent) && (
                  <AdvancedDropZone
                    durationInFrames={durationInFrames}
                    fps={fps}
                    isNewTrack={true}
                    timelineDurationInFrames={timelineDurationInFrames}
                    timelineWidth={timelineWidth}
                    tracks={tracks}
                    onDragLeave={handleDragLeave}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  />
                )}

                <div
                  ref={timelineRef}
                  className="flex-1 bg-black pb-10 relative" // Added relative positioning
                  role="presentation"
                  style={{
                    width: `${timelineWidth}px`,
                    minWidth: `${timelineWidth}px`,
                    maxWidth: `${timelineWidth}px`,
                    minHeight: "200px",
                  }}
                  onClick={() => {
                    dispatch(
                      setIsCropping({
                        isCropping: false,
                        itemId: selectedItem?.id,
                      }),
                    );
                    dispatch(setSelectedItem({ item: null }));
                  }}
                >
                  {/* Timeline playhead line overlay */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-orange-500 pointer-events-none z-50"
                    style={{
                      left: `${progressPercentage}%`,
                      transform: "translateX(-50%)",
                    }}
                  />

                  {tracks.map((track, trackIndex) => (
                    <div
                      key={track.id}
                      className="relative"
                      style={{
                        width: `${timelineWidth}px`,
                        minWidth: `${timelineWidth}px`,
                        maxWidth: `${timelineWidth}px`,
                      }}
                    >
                      <Track
                        currentFrame={currentFrame}
                        dragOverPosition={dragOverPosition}
                        dragOverTrack={dragOverTrack}
                        dragState={dragState}
                        durationInFrames={timelineDurationInFrames}
                        isSplitting={isSplitting}
                        selectedItemId={selectedItem?.id || null}
                        showDropIndicator={showDropIndicator}
                        track={track}
                        trackIndex={trackIndex}
                        onDragLeave={handleDragLeave}
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        onItemClick={handleItemClick}
                        onItemMouseDown={handleItemMouseDown}
                      />
                    </div>
                  ))}
                  <div className="h-10" />
                </div>
              </div>
            </div>
          </div>
        </ScrollShadow>
      )}
    </>
  );
}
