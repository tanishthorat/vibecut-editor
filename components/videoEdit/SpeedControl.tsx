import React, { useState, useEffect, useCallback } from "react";
import { Slider, Tooltip } from "@heroui/react";
import { useDispatch } from "react-redux";

import { AccordionSection } from "./AccordionSection";

import {
  setSelectedItem,
  setTracks,
  useAppSelector,
  updateCompositionDuration,
} from "@/store/slices/editingSlice";
import SpeedIcon from "@/public/svg/playback-speed-icon.svg";
import { isAudioItem, isVideoItem } from "@/types/remotionType";

interface SpeedControlProps {}

export const SpeedControl: React.FC<SpeedControlProps> = ({}) => {
  const { selectedItem: selected, tracks } = useAppSelector(
    (state) => state.editing,
  );
  const dispatch = useDispatch();

  const [inputValue, setInputValue] = useState("1.00");
  const [isInputFocused, setIsInputFocused] = useState(false);

  // Predefined speed values and their positions
  const speedSteps = [0.1, 0.5, 1, 4, 16];
  const stepPositions = [0, 25, 50, 75, 100];
  const selectedItem =
    selected && (isVideoItem(selected) || isAudioItem(selected))
      ? selected
      : null;

  useEffect(() => {
    if (!isInputFocused) {
      const speed = selectedItem?.playbackRate ?? 1;

      setInputValue(speed.toFixed(2) + "x");
    }
  }, [selectedItem?.playbackRate, isInputFocused]);

  const handlePropertyChange = useCallback(
    (property: string, value: any) => {
      if (!selectedItem) return;

      let updatedItem = { ...selectedItem };

      // If changing playback rate, adjust duration to avoid freeze frames
      if (
        property === "playbackRate" &&
        (selectedItem.type === "video" || selectedItem.type === "audio")
      ) {
        const newPlaybackRate = value;

        // For videos, calculate based on actual video content being used
        if (
          selectedItem.type === "video" &&
          selectedItem.originalDurationInFrames
        ) {
          const videoStartFrame = selectedItem.videoStartFrame || 0;
          const videoEndFrame =
            selectedItem.videoEndFrame ||
            videoStartFrame +
              Math.floor(
                (selectedItem.originalDurationInFrames - videoStartFrame) *
                  (selectedItem.playbackRate || 1),
              );

          // Calculate how many video frames are currently being used
          const videoFramesUsed = videoEndFrame - videoStartFrame;

          // Calculate new timeline duration based on new playback rate
          const newTimelineDuration = Math.floor(
            videoFramesUsed / newPlaybackRate,
          );

          updatedItem = {
            ...selectedItem,
            [property]: value,
            durationInFrames: newTimelineDuration,
            // Keep the same video start/end frames - only timeline duration changes
            videoStartFrame: videoStartFrame,
            videoEndFrame: videoEndFrame,
          };
        } else {
          // For audio or items without originalDurationInFrames, use the original logic
          let originalDuration: number;

          if (
            selectedItem.type === "video" &&
            "originalDurationInFrames" in selectedItem &&
            typeof selectedItem.originalDurationInFrames === "number"
          ) {
            originalDuration = selectedItem.originalDurationInFrames;
          } else {
            originalDuration = selectedItem.durationInFrames;
          }
          const newDuration = Math.round(originalDuration / newPlaybackRate);

          updatedItem = {
            ...selectedItem,
            [property]: value,
            durationInFrames: newDuration,
          };
        }
      } else {
        updatedItem = { ...selectedItem, [property]: value };
      }

      const newTracks = tracks.map((track) => ({
        ...track,
        items: track.items.map((item) => {
          if (item.id === selectedItem.id) {
            return updatedItem;
          }

          return item;
        }),
      }));

      dispatch(setTracks(newTracks));
      dispatch(setSelectedItem({ item: updatedItem }));

      // Update composition duration after speed change
      dispatch(updateCompositionDuration());
    },
    [selectedItem, tracks, dispatch],
  );

  // Find the closest step position for a given speed
  const findClosestStepPosition = useCallback((speed: number) => {
    let closestIndex = 0;
    let minDiff = Math.abs(speedSteps[0] - speed);

    for (let i = 1; i < speedSteps.length; i++) {
      const diff = Math.abs(speedSteps[i] - speed);

      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = i;
      }
    }

    return stepPositions[closestIndex];
  }, []);

  // Get speed from step position
  const getSpeedFromPosition = useCallback((position: number) => {
    const index = stepPositions.indexOf(position);

    return index !== -1 ? speedSteps[index] : 1;
  }, []);

  // Snap to closest step position
  const snapToClosestStep = useCallback((position: number) => {
    let closestPosition = stepPositions[0];
    let minDistance = Math.abs(stepPositions[0] - position);

    for (let i = 1; i < stepPositions.length; i++) {
      const distance = Math.abs(stepPositions[i] - position);

      if (distance < minDistance) {
        minDistance = distance;
        closestPosition = stepPositions[i];
      }
    }

    return closestPosition;
  }, []);

  const handleSpeedChange = useCallback(
    (value: number | number[]) => {
      const position = Array.isArray(value) ? value[0] : value;
      const snappedPosition = snapToClosestStep(position);
      const speed = getSpeedFromPosition(snappedPosition);

      handlePropertyChange("playbackRate", speed);
    },
    [handlePropertyChange, snapToClosestStep, getSpeedFromPosition],
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = e.target.value.replace("x", ""); // Remove 'x' if user types it

      if (v === "" || /^\d*\.?\d*$/.test(v)) {
        setInputValue(v);
      }
    },
    [],
  );

  const handleInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        const numValue = Number(inputValue.replace("x", ""));

        if (!isNaN(numValue)) {
          const clampedSpeed = Math.max(0.1, Math.min(16, numValue));

          handlePropertyChange("playbackRate", clampedSpeed);
          setInputValue(clampedSpeed.toFixed(2) + "x");
        }
        e.currentTarget.blur();
      } else if (e.key === "Escape") {
        const currentSpeed = selectedItem?.playbackRate ?? 1;

        setInputValue(currentSpeed.toFixed(2) + "x");
        e.currentTarget.blur();
      }
    },
    [inputValue, handlePropertyChange, selectedItem?.playbackRate],
  );

  const handleInputFocus = useCallback(() => {
    setIsInputFocused(true);
    // Remove 'x' when focusing for easier editing
    const speed = selectedItem?.playbackRate ?? 1;

    setInputValue(speed.toFixed(2));
  }, [selectedItem?.playbackRate]);

  const handleInputBlur = useCallback(() => {
    setIsInputFocused(false);
    const numValue = Number(inputValue.replace("x", ""));

    if (!isNaN(numValue)) {
      const clampedSpeed = Math.max(0.1, Math.min(16, numValue));

      handlePropertyChange("playbackRate", clampedSpeed);
      setInputValue(clampedSpeed.toFixed(2) + "x");
    } else {
      const currentSpeed = selectedItem?.playbackRate ?? 1;

      setInputValue(currentSpeed.toFixed(2) + "x");
    }
  }, [inputValue, selectedItem?.playbackRate, handlePropertyChange]);

  const currentSpeed = selectedItem?.playbackRate ?? 1;
  const currentPosition = findClosestStepPosition(currentSpeed);

  // Calculate duration info for display
  const originalDuration = selectedItem?.durationInFrames ?? 0;
  const effectiveDuration = Math.round(originalDuration / currentSpeed);

  return (
    <AccordionSection
      isEnabled={true}
      showSwitch={false}
      startIcon={<SpeedIcon className="stroke-[1.5px] text-white scale-110" />}
      title="Speed"
    >
      <div className="space-y-4">
        <Slider
          classNames={{
            base: "max-w-full",
            label: "",
            track: "bg-neutral-700",
            filler: "bg-white",
            thumb:
              "bg-white border-2 border-neutral-400 shadow-lg hover:scale-110 transition-transform",
            mark: "text-xs text-neutral-400 pt-1",
          }}
          color="foreground"
          label="Speed"
          marks={[
            { value: 0, label: "0.1x" },
            { value: 25, label: "0.5x" },
            { value: 50, label: "1x" },
            { value: 75, label: "4x" },
            { value: 100, label: "16x" },
          ]}
          maxValue={100}
          minValue={0}
          renderValue={({ children, ...props }) => (
            <output {...props}>
              <Tooltip
                className="text-tiny text-default-500 rounded-md"
                content="Change speed - duration will auto-adjust"
                placement="left"
              >
                <input
                  aria-label="Speed value"
                  className="px-2 py-1 w-16 text-right text-small text-white font-medium bg-neutral-950 outline-none transition-colors rounded-small border-medium border-transparent hover:border-primary focus:border-primary"
                  type="text"
                  value={inputValue}
                  onBlur={handleInputBlur}
                  onChange={handleInputChange}
                  onFocus={handleInputFocus}
                  onKeyDown={handleInputKeyDown}
                />
              </Tooltip>
            </output>
          )}
          size="sm"
          step={25} // Snap to quarter positions
          value={currentPosition}
          onChange={handleSpeedChange}
        />
      </div>
    </AccordionSection>
  );
};
