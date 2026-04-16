import React from "react";
import type { Item } from "@/types/remotionType";

interface TrackItemProps {
  item: Item;
  itemIndex: number;
  trackIndex: number;
  durationInFrames: number;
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
  getItemColor: (itemType: string) => string;
  getItemIcon: (itemType: string) => string;
}

export const TrackItem: React.FC<TrackItemProps> = ({
  item,
  itemIndex,
  trackIndex,
  durationInFrames,
  onItemMouseDown,
  onItemDragStart,
  getItemColor,
  getItemIcon,
}) => {
  const startPercentage = (item.from / durationInFrames) * 100;
  const widthPercentage = (item.durationInFrames / durationInFrames) * 100;

  return (
    <div
      key={item.id}
      className={`absolute h-12 ${getItemColor(item.type)} overflow-hidden rounded-lg top-2 cursor-move hover:opacity-80 transition-opacity`}
      style={{
        left: `${startPercentage}%`,
        width: `${widthPercentage}%`,
        zIndex: item.zIndex || 1,
      }}
      draggable
      onDragStart={(e) => onItemDragStart(e, trackIndex, itemIndex)}
      onMouseDown={(e) => onItemMouseDown(e, trackIndex, itemIndex, "move")}
    >
      {/* Left resize handle */}
      <div
        className="absolute left-0 top-0 w-2 h-full cursor-ew-resize z-10 hover:opacity-100 opacity-20 transition-all"
        onMouseDown={(e) =>
          onItemMouseDown(e, trackIndex, itemIndex, "resize-left")
        }
        title="Resize start"
      >
        <div className="h-9 w-1.5 ml-2 mt-1.5 rounded-lg bg-white border border-black" />
      </div>

      {/* Item content */}
      <div className="absolute inset-4 flex items-center justify-between text-white text-xs font-medium pointer-events-none select-none">
        <div className="flex items-center space-x-1">
          <span>{getItemIcon(item.type)}</span>
          <span className="truncate">
            {item.type === "text"
              ? item.text
              : item.type === "video"
                ? "Video"
                : item.type === "solid"
                  ? "Solid"
                  : item.type}
          </span>
        </div>
        <div className="text-xs opacity-70">{item.durationInFrames}f</div>
      </div>

      {/* Right resize handle */}
      <div
        className="absolute right-0 top-0 w-2 h-full cursor-ew-resize z-10 mr-1 hover:opacity-100 opacity-20 transition-all"
        onMouseDown={(e) =>
          onItemMouseDown(e, trackIndex, itemIndex, "resize-right")
        }
        title="Resize end"
      >
        <div className="h-9 w-1.5 mt-1.5 rounded-lg bg-white border border-black" />
      </div>
    </div>
  );
};
