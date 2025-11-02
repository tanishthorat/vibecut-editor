"use client";
import React, { useState, useEffect } from "react";
import { PlayerRef } from "@remotion/player";
import {
  FastForward,
  Pause,
  Play,
  Rewind,
  Scissors,
  Trash2,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Video,
} from "lucide-react";
import { Button } from "@heroui/button";
import { Spinner, Tooltip } from "@heroui/react";

import { RenderDialog } from "./RenderDialog";

import { useAppSelector, useAppDispatch } from "@/store";
import {
  setIsSplitting,
  splitItem,
  deleteSelectedItem,
} from "@/store/slices/editingSlice";

interface PlayerControlsProps {
  currentFrame: number;
  durationInFrames: number;
  fps: number;
  onFrameChange: (frame: number) => void;
  playerRef: React.RefObject<PlayerRef | null>;
}

export default function PlayerControls({
  currentFrame,
  durationInFrames,
  fps,
  onFrameChange,
  playerRef,
}: PlayerControlsProps) {
  const dispatch = useAppDispatch();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isRenderDialogOpen, setIsRenderDialogOpen] = useState(false);

  // Add tracks from Redux state
  const { isSplitting, selectedItem, tracks } = useAppSelector(
    (state) => state.editing,
  );

  // Add render state
  const renderState = useAppSelector((state) => state.render);

  // Check if there are any items in tracks
  const hasContent = tracks.some((track) => track.items.length > 0);

  const formatTime = (frame: number) => {
    const seconds = frame / fps;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    const frames = frame % fps;

    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}:${frames.toString().padStart(2, "0")}`;
  };

  const handlePlayPause = () => {
    if (playerRef.current) {
      if (isPlaying) {
        playerRef.current.pause();
      } else {
        playerRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleFullscreenToggle = async () => {
    if (!document.fullscreenElement) {
      // Enter fullscreen
      try {
        const playerElement = playerRef.current?.getContainerNode();

        if (playerElement) {
          await playerElement.requestFullscreen();
          setIsFullscreen(true);
        }
      } catch (error) {
        console.error("Failed to enter fullscreen:", error);
      }
    } else {
      try {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } catch (error) {
        console.error("Failed to exit fullscreen:", error);
      }
    }
  };

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  // Handle ESC key to exit fullscreen
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isFullscreen) {
        handleFullscreenToggle();
      }
      // Spacebar for play/pause in fullscreen
      if (event.key === " " || event.code === "Space") {
        if (isFullscreen) {
          event.preventDefault();
          handlePlayPause();
        }
      }
    };

    document.addEventListener("keydown", handleKeyPress);

    return () => {
      document.removeEventListener("keydown", handleKeyPress);
    };
  }, [isFullscreen, isPlaying]);

  useEffect(() => {
    if (playerRef.current) {
      // Check if we're at the last frame (durationInFrames - 1)
      if (currentFrame >= durationInFrames - 1 && isPlaying) {
        setIsPlaying(false);
      }
    }
  }, [currentFrame, durationInFrames, isPlaying, playerRef]);

  useEffect(() => {
    // If there's no content and player is currently playing, stop it
    if (!hasContent && isPlaying && playerRef.current) {
      playerRef.current.pause();
      setIsPlaying(false);
    }
  }, [hasContent, isPlaying, playerRef]);

  const handleScissorsClick = () => {
    if (selectedItem) {
      // If there's a selected item, split it at current frame
      const itemStartFrame = selectedItem.from;
      const itemEndFrame = selectedItem.from + selectedItem.durationInFrames;

      // Check if current frame is within the selected item
      if (currentFrame >= itemStartFrame && currentFrame < itemEndFrame) {
        dispatch(
          splitItem({
            itemId: selectedItem.id,
            splitFrame: currentFrame,
          }),
        );
      } else {
        dispatch(setIsSplitting(!isSplitting));
      }
    } else {
      dispatch(setIsSplitting(!isSplitting));
    }
  };

  const handleDeleteClick = () => {
    if (selectedItem) {
      // Add confirmation for important items or just delete directly
      dispatch(deleteSelectedItem());
    }
  };

  const handleCopyClick = () => {
    if (selectedItem) {
      navigator.clipboard.writeText(JSON.stringify(selectedItem));
      console.log(JSON.stringify(selectedItem));
    }
  };

  const handleMute = () => {
    if (playerRef.current?.isMuted()) {
      playerRef.current?.unmute();
      setIsMuted(false);
    } else {
      playerRef.current?.mute();
      setIsMuted(true);
    }
  };

  // Get render button props based on state - Updated to check for content
  const getRenderButtonProps = () => {
    // If no content, disable render
    if (!hasContent) {
      return {
        text: "Render",
        color: "default" as const,
        icon: <Video className="w-4 h-4" />,
        className: "ml-4 text-gray-400",
        disabled: false,
        tooltip: (
          <p className="text-center">
            Add content to timeline <br /> to enable rendering
          </p>
        ),
      };
    }

    if (renderState.isRendering) {
      return {
        text: "Rendering...",
        color: "warning" as const,
        icon: <Spinner className="w-4 h-4" size="sm" />,
        className: "ml-4 text-black animate-pulse",
        disabled: false,
        tooltip: (
          <p>
            Rendering in progress: {Math.round(renderState.progress)}% complete
          </p>
        ),
      };
    }

    if (renderState.status === "completed") {
      return {
        text: "View Render",
        color: "primary" as const,
        icon: <Video className="w-4 h-4" />,
        className: "ml-4 text-black",
        disabled: false,
        tooltip: <p>Render completed successfully</p>,
      };
    }

    if (renderState.status === "failed") {
      return {
        text: "Retry Render",
        color: "danger" as const,
        icon: <Video className="w-4 h-4" />,
        className: "ml-4 text-white",
        disabled: false,
        tooltip: <p>Previous render failed</p>,
      };
    }

    // Default state
    return {
      text: "Render Video",
      color: "primary" as const,
      icon: <Video className="w-4 h-4" />,
      className: "ml-4 text-black",
      disabled: false,
      tooltip: <p>Start rendering your video</p>,
    };
  };

  const renderButtonProps = getRenderButtonProps();

  // Calculate effective duration - show 0 if no content
  const effectiveDuration = hasContent ? durationInFrames : 0;
  const progressPercentage = hasContent
    ? (currentFrame / durationInFrames) * 100
    : 0;

  return (
    <div className="w-full bg-black border-t border-neutral-700/50 z-50">
      {/* Controls */}
      <div className="flex items-center justify-between px-4 py-2">
        {/* Left Side Controls */}
        <div className="flex gap-0.5">
          <Button
            className={`rounded bg-transparent transition-colors ${
              isSplitting
                ? "bg-orange-600 text-white"
                : "text-white hover:bg-neutral-700"
            }`}
            size="sm"
            title={
              selectedItem
                ? `Split "${selectedItem.type}" at current frame`
                : isSplitting
                  ? "Cancel splitting mode"
                  : "Enable splitting mode"
            }
            variant="flat"
            onPress={handleScissorsClick}
          >
            <Scissors className="-rotate-90 h-5 w-5" />
          </Button>

          {/* <Button
            className="rounded bg-transparent text-white hover:bg-neutral-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            isDisabled={true}
            size="sm"
            title={
              selectedItem
                ? `Copy "${selectedItem.type}" item`
                : "No item selected"
            }
            variant="flat"
            onPress={handleCopyClick}
          >
            <Copy className="h-5 w-5" />
          </Button> */}

          <Button
            className="rounded bg-transparent text-white hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            isDisabled={!selectedItem}
            size="sm"
            title={
              selectedItem
                ? `Delete "${selectedItem.type}" item`
                : "No item selected"
            }
            variant="flat"
            onPress={handleDeleteClick}
          >
            <Trash2 className="h-5 w-5" />
          </Button>

          <div className="my-1.5 border-l border-neutral-900" />

          <Button
            className="rounded bg-transparent text-white hover:bg-neutral-700 transition-colors"
            size="sm"
            title="Mute/Unmute audio"
            variant="flat"
            onPress={handleMute}
          >
            {isMuted ? (
              <VolumeX className="h-5 w-5" />
            ) : (
              <Volume2 className="h-5 w-5" />
            )}
          </Button>

          <Button
            className={`rounded bg-transparent transition-colors ${
              isFullscreen
                ? "bg-blue-600 text-white"
                : "text-white hover:bg-neutral-700"
            }`}
            size="sm"
            title={
              isFullscreen
                ? "Exit fullscreen (ESC)"
                : "Enter fullscreen preview"
            }
            variant="flat"
            onPress={handleFullscreenToggle}
          >
            {isFullscreen ? (
              <Minimize className="h-5 w-5" />
            ) : (
              <Maximize className="h-5 w-5" />
            )}
          </Button>
        </div>

        <div className="flex items-center space-x-4 select-none">
          <div className="text-white/50 font-rubik text-sm min-w-16 select-none">
            {formatTime(currentFrame)}
          </div>
          <div className="flex items-center space-x-7">
            <button
              className="flex items-center justify-center w-8 h-8 text-white rounded transition-colors hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!hasContent}
              title="Previous 10 frames"
              onClick={() => onFrameChange(Math.max(0, currentFrame - 10))}
            >
              <Rewind className="fill-white" />
            </button>

            <button
              className="flex items-center justify-center w-10 h-10 text-white rounded hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!hasContent}
              title={isPlaying ? "Pause" : "Play"}
              onClick={handlePlayPause}
            >
              {isPlaying ? <Pause /> : <Play className="fill-white" />}
            </button>

            <button
              className="flex items-center justify-center w-8 h-8 text-white rounded transition-colors hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!hasContent}
              title="Next 10 frames"
              onClick={() =>
                onFrameChange(
                  Math.min(effectiveDuration - 1, currentFrame + 10),
                )
              }
            >
              <FastForward className="fill-white" />
            </button>
          </div>
          <div className="text-white/50 font-rubik text-sm min-w-16">
            {formatTime(effectiveDuration)}
          </div>
        </div>

        <div className="flex items-center justify-end space-x-4">
          <Tooltip content={renderButtonProps.tooltip}>
            <Button
              className={renderButtonProps.className}
              color={renderButtonProps.color}
              isDisabled={renderButtonProps.disabled}
              startContent={renderButtonProps.icon}
              variant={renderState.isRendering ? "flat" : "solid"}
              onPress={() =>
                !renderButtonProps.disabled &&
                hasContent &&
                setIsRenderDialogOpen(true)
              }
            >
              {renderButtonProps.text}
            </Button>
          </Tooltip>

          <RenderDialog
            isOpen={isRenderDialogOpen}
            onClose={() => setIsRenderDialogOpen(false)}
          />
        </div>
      </div>
    </div>
  );
}
