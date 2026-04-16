import React, { useRef, useState, useCallback, useEffect } from "react";
import { Play, Pause } from "lucide-react";
import { Tooltip } from "@heroui/tooltip";
import { addToast } from "@heroui/react";

import { useDrag } from "@/contexts/DragContext";
import { useAppDispatch, useAppSelector } from "@/store";
import { setTracks } from "@/store/slices/editingSlice";
import { createItemFromDragData } from "@/utils/itemFactory";
import { audioManager } from "@/utils/audioManager";

interface AudioPreviewProps {
  src: string;
  title: string;
  index: number;
  delay?: number;
  className?: string;
}

export const AudioPreview: React.FC<AudioPreviewProps> = ({
  src,
  title,
  index,
  delay = 0,
  className = "",
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [duration, setDuration] = useState<number>(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAnimated, setIsAnimated] = useState(false);
  const { setDragData, setIsDragging: setGlobalDragging } = useDrag();

  const audioId = `audio-${src}-${index}`;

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

  // Add listener for audio manager state changes
  useEffect(() => {
    const handlePlayingStateChange = (playing: boolean) => {
      setIsPlaying(playing);
    };

    audioManager.addListener(audioId, handlePlayingStateChange);

    // Cleanup listener on unmount
    return () => {
      audioManager.removeListener(audioId);
    };
  }, [audioId]);

  const handleLoadedMetadata = useCallback(
    (e: React.SyntheticEvent<HTMLAudioElement>) => {
      setDuration(e.currentTarget.duration);
    },
    [],
  );

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const addAudioToTimeline = useCallback(() => {
    if (!duration || isDragging) return;

    try {
      const fps = 30;
      const durationInFrames = Math.round(duration * fps);

      // Create drag data for the audio
      const dragData = {
        type: "audio" as const,
        src,
        title,
        duration: durationInFrames,
      };

      // Create new item
      const newItem = createItemFromDragData(
        dragData,
        0, // Start at beginning
        canvasProperties,
        tracks,
        fps,
      );

      // Create new track
      const newTrack = {
        id: `track-${Date.now()}`,
        name: `Audio Track ${tracks.length + 1}`,
        items: [newItem],
        zIndex: tracks.length + 1,
        visible: true,
        locked: false,
      };

      // Add new track to tracks array
      const newTracks = [newTrack, ...tracks];

      dispatch(setTracks(newTracks));

      // Success feedback
      if (containerRef.current) {
        containerRef.current.style.transform = "scale(0.95)";
        setTimeout(() => {
          if (containerRef.current) {
            containerRef.current.style.transform = "";
          }
        }, 150);
      }
    } catch (error) {
      // console.error("Failed to add audio to timeline:", error);
      addToast({
        title: "Error",
        description: "Failed to add audio to timeline",
        color: "danger",
      });
    }
  }, [duration, isDragging, src, title, canvasProperties, tracks, dispatch]);

  const handlePlayPause = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isDragging) return;

      const audio = audioRef.current;

      if (!audio) return;

      if (isPlaying) {
        audioManager.pause(audioId);
        setIsPlaying(false);
      } else {
        audioManager.play(audio, audioId);
        setIsPlaying(true);
      }
    },
    [isDragging, isPlaying, audioId],
  );

  const handleMainClick = useCallback(
    (e: React.MouseEvent) => {
      if (isDragging) return;

      const target = e.target as HTMLElement;
      const playButton = target.closest("button");

      if (playButton) return;

      e.stopPropagation();
      addAudioToTimeline();
    },
    [isDragging, addAudioToTimeline],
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
      background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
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
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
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
          ">Audio Track</div>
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
        ">${duration.toFixed(1)}s</div>
      </div>
    `;

    return dragImage;
  }, []);

  const handleDragStart = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      if (!duration) {
        e.preventDefault();

        return;
      }

      e.stopPropagation();
      setIsDragging(true);

      const durationInFrames = Math.round(duration * 30);

      setDragData({
        type: "audio",
        src,
        title,
        duration: durationInFrames,
      });
      setGlobalDragging(true);

      // Create enhanced drag image
      const dragImage = createDragImage(title, duration);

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
    [duration, src, title, setDragData, setGlobalDragging, createDragImage],
  );

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
    setDragData(null);
    setGlobalDragging(false);
  }, [setDragData, setGlobalDragging]);

  const handleAudioEnded = useCallback(() => {
    setIsPlaying(false);
    audioManager.pause(audioId);
  }, [audioId]);

  const handleAudioPause = useCallback(() => {
    // The audioManager listener will handle updating the state
    // so we don't need to manually set isPlaying here
  }, []);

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
        aria-label={`Add audio "${title}" to timeline`}
        className={`
          bg-neutral-950 rounded-lg overflow-hidden cursor-pointer hover:cursor-pointer active:cursor-grabbing 
          hover:bg-neutral-900 transition-all duration-200 hover:scale-105 
          ${isDragging ? "scale-105 shadow-lg cursor-grabbing" : ""} 
          ${className} group
        `}
        draggable={duration > 0}
        role="button"
        style={{
          transform: isAnimated ? "scale(1)" : "scale(0.8)",
          opacity: isAnimated ? 1 : 0,
          transition: "transform 0.3s ease-out, opacity 0.3s ease-out",
          transitionDelay: `${delay + index * 50}ms`,
        }}
        onClick={handleMainClick}
        onDragEnd={handleDragEnd}
        onDragStart={handleDragStart}
      >
        {/* Hidden audio element */}
        <audio
          ref={audioRef}
          preload="metadata"
          src={src}
          onEnded={handleAudioEnded}
          onLoadedMetadata={handleLoadedMetadata}
          onPause={handleAudioPause}
        >
          <track
            default
            kind="captions"
            label="No captions available"
            srcLang="en"
          />
        </audio>

        {/* Audio player layout matching the image */}
        <div className="p-4 min-h-[80px] flex items-center gap-3 relative">
          {/* Play/Pause Button */}
          <button
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 flex-shrink-0 z-10 relative ${
              isPlaying
                ? "bg-primary-500/20 hover:bg-primary-500/30 border border-primary-500/50"
                : "bg-[#1C1D20] hover:bg-white/20 group-hover:bg-white/15"
            }`}
            onClick={handlePlayPause}
          >
            {isPlaying ? (
              <Pause className="text-white fill-white" size={20} />
            ) : (
              <Play className="text-white ml-1 fill-white" size={20} />
            )}
          </button>

          {/* Audio Info */}
          <div className="flex-1 min-w-0 items-start flex flex-col">
            <div className="text-white font-medium text-sm truncate mb-1">
              {title}
            </div>
            <div className="text-gray-400 text-xs">
              {src ? src.slice(-5) : "Loading..."}
            </div>
          </div>

          {/* Duration display */}
          <div className="text-gray-400 text-sm font-mono flex-shrink-0">
            {duration ? formatTime(duration) : "--:--"}
          </div>

          {/* Drag indicator */}
          {isDragging && (
            <div className="absolute inset-0 bg-purple-500/20 border-2 border-purple-400 rounded-lg animate-pulse" />
          )}

          {/* Playing indicator */}
          {isPlaying && (
            <div className="absolute inset-0 bg-primary-500/20 border border-primary rounded-lg pointer-events-none" />
          )}
        </div>
      </div>
    </Tooltip>
  );
};
