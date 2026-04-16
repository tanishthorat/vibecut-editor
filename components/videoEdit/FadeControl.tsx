import React, { useState, useEffect, useCallback } from "react";
import { Slider } from "@heroui/react";
import { useDispatch } from "react-redux";

import { AccordionSection } from "./AccordionSection";

import {
  setSelectedItem,
  setTracks,
  useAppSelector,
} from "@/store/slices/editingSlice";
import FadeInOutCurvSVG from "@/public/svg/fadeinout-curve-icon.svg";
import { isAudioItem, isVideoItem } from "@/types/remotionType";

interface FadeControlProps {}

export const FadeControl: React.FC<FadeControlProps> = ({}) => {
  const { selectedItem: selected, tracks } = useAppSelector(
    (state) => state.editing,
  );
  const dispatch = useDispatch();

  const [fadeEnabled, setFadeEnabled] = useState(false);
  const [fadeInDuration, setFadeInDuration] = useState(30);
  const [fadeOutDuration, setFadeOutDuration] = useState(30);

  const selectedItem =
    selected && (isVideoItem(selected) || isAudioItem(selected))
      ? selected
      : null;

  // Sync with selected item
  useEffect(() => {
    if (selectedItem?.fadeInOut) {
      setFadeEnabled(selectedItem.fadeInOut.enabled);
      setFadeInDuration(selectedItem.fadeInOut.fadeInDuration);
      setFadeOutDuration(selectedItem.fadeInOut.fadeOutDuration);
    } else {
      setFadeEnabled(false);
      setFadeInDuration(30);
      setFadeOutDuration(30);
    }
  }, [selectedItem]);

  const handlePropertyChange = useCallback(
    (property: string, value: any) => {
      if (!selectedItem) return;

      const updatedItem = { ...selectedItem, [property]: value };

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
    },
    [selectedItem, tracks, dispatch],
  );

  const handleFadeToggle = useCallback(
    (enabled: boolean) => {
      setFadeEnabled(enabled);
      handlePropertyChange("fadeInOut", {
        enabled,
        fadeInDuration,
        fadeOutDuration,
      });
    },
    [fadeInDuration, fadeOutDuration, handlePropertyChange],
  );

  const handleFadeInDurationChange = useCallback(
    (value: number | number[]) => {
      const duration = Array.isArray(value) ? value[0] : value;

      setFadeInDuration(duration);
      handlePropertyChange("fadeInOut", {
        enabled: fadeEnabled,
        fadeInDuration: duration,
        fadeOutDuration,
      });
    },
    [fadeEnabled, fadeOutDuration, handlePropertyChange],
  );

  const handleFadeOutDurationChange = useCallback(
    (value: number | number[]) => {
      const duration = Array.isArray(value) ? value[0] : value;

      setFadeOutDuration(duration);
      handlePropertyChange("fadeInOut", {
        enabled: fadeEnabled,
        fadeInDuration,
        fadeOutDuration: duration,
      });
    },
    [fadeEnabled, fadeInDuration, handlePropertyChange],
  );

  const maxDuration = selectedItem?.durationInFrames || 120;
  const maxFadeDuration = Math.floor(maxDuration / 2); // Max half of total duration

  return (
    <AccordionSection
      isEnabled={fadeEnabled}
      startIcon={<FadeInOutCurvSVG className="text-white stroke-[1.5px]" />}
      title="Fade In/Out"
      onToggle={handleFadeToggle}
    >
      <div className="space-y-6">
        {/* Fade In Control */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-white font-medium">Fade In</span>
            <span className="text-xs text-gray-400">
              {Math.round((fadeInDuration / 30) * 100) / 100}s
            </span>
          </div>

          {fadeEnabled && (
            <Slider
              classNames={{
                base: "max-w-full",
                track: "bg-neutral-700",
                filler: "bg-gradient-to-r from-transparent to-white",
                thumb: "bg-white border-2 border-neutral-400 shadow-lg",
              }}
              color="foreground"
              maxValue={maxFadeDuration}
              minValue={0}
              size="sm"
              step={1}
              value={fadeInDuration}
              onChange={handleFadeInDurationChange}
            />
          )}
        </div>

        {/* Fade Out Control */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-white font-medium">Fade Out</span>
            <span className="text-xs text-gray-400">
              {Math.round((fadeOutDuration / 30) * 100) / 100}s
            </span>
          </div>

          {fadeEnabled && (
            <Slider
              classNames={{
                base: "max-w-full",
                track: "bg-neutral-700",
                filler: "bg-gradient-to-r from-white to-transparent",
                thumb: "bg-white border-2 border-neutral-400 shadow-lg",
              }}
              color="foreground"
              maxValue={maxFadeDuration}
              minValue={0}
              size="sm"
              step={1}
              value={fadeOutDuration}
              onChange={handleFadeOutDurationChange}
            />
          )}
        </div>

        {/* Visual Preview */}
        {fadeEnabled && (
          <div className="bg-neutral-900/50 rounded-lg p-3">
            <div className="text-xs text-gray-400 mb-2">Preview</div>
            <div className="h-6 bg-neutral-800 rounded relative overflow-hidden">
              {/* Fade In Gradient */}
              {fadeInDuration > 0 && (
                <div
                  className="absolute left-0 top-0 h-full bg-gradient-to-r from-black to-white/30"
                  style={{
                    width: `${(fadeInDuration / maxDuration) * 100}%`,
                  }}
                />
              )}

              {/* Fade Out Gradient */}
              {fadeOutDuration > 0 && (
                <div
                  className="absolute right-0 top-0 h-full bg-gradient-to-l from-black to-white/30"
                  style={{
                    width: `${(fadeOutDuration / maxDuration) * 100}%`,
                  }}
                />
              )}
            </div>

            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>0s</span>
              <span>{Math.round((maxDuration / 30) * 100) / 100}s</span>
            </div>
          </div>
        )}

        {/* Duration Info */}
        {/* {fadeEnabled && (
          <div className="text-xs text-gray-400 space-y-1">
            <div>Total: {Math.round((maxDuration / 30) * 100) / 100}s</div>
            <div>Fade In: {Math.round((fadeInDuration / 30) * 100) / 100}s</div>
            <div>Fade Out: {Math.round((fadeOutDuration / 30) * 100) / 100}s</div>
          </div>
        )} */}
      </div>
    </AccordionSection>
  );
};
