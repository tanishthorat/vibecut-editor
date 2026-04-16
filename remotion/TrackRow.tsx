import React from "react";
import { TrackItem } from "./TrackItem";
import type { Track } from "@/types/remotionType";

interface TrackRowProps {
  track: Track;
  trackIndex: number;
  durationInFrames: number;
  progressPercentage: number;
  onItemMouseDown: (
    e: React.MouseEvent,
    trackIndex: number,
    itemIndex: number,
    type: "move" | "resize-left" | "resize-right",
  ) => void;
  onItemDragStart: (
    e: React.DragEvent,
    trackIndex: number,
    itemIndex: number,
  ) => void;
  onTrackDragOver: (e: React.DragEvent, trackIndex: number) => void;
  onTrackDrop: (e: React.DragEvent, trackIndex: number) => void;
  getItemColor: (itemType: string) => string;
  getItemIcon: (itemType: string) => string;
  isDragOver?: boolean;
}

export const TrackRow: React.FC<TrackRowProps> = ({
  track,
  trackIndex,
  durationInFrames,
  progressPercentage,
  onItemMouseDown,
  onItemDragStart,
  onTrackDragOver,
  onTrackDrop,
  getItemColor,
  getItemIcon,
  isDragOver = false,
}) => {
  return (
    <div
      className={`h-16 relative border-b border-neutral-800/30 ${
        isDragOver ? "bg-blue-500/20" : ""
      }`}
      style={{ zIndex: track.zIndex || 1 }}
      onDragOver={(e) => onTrackDragOver(e, trackIndex)}
      onDrop={(e) => onTrackDrop(e, trackIndex)}
    >
      {/* Track items */}
      {track.items.map((item, itemIndex) => (
        <TrackItem
          key={item.id}
          item={item}
          itemIndex={itemIndex}
          trackIndex={trackIndex}
          durationInFrames={durationInFrames}
          onItemMouseDown={onItemMouseDown}
          onItemDragStart={onItemDragStart}
          getItemColor={getItemColor}
          getItemIcon={getItemIcon}
        />
      ))}

      {/* Playhead line in track */}
      <div
        className="absolute top-0 w-0.5 h-full bg-orange-500 pointer-events-none z-10"
        style={{
          left: `${progressPercentage}%`,
          transform: "translateX(-50%)",
        }}
      />
    </div>
  );
};
