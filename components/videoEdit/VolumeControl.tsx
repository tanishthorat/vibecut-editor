import React, { useState, useEffect, useCallback } from "react";
import { AccordionSection } from "./AccordionSection";
import { Volume2 } from "lucide-react";
import { Slider, Tooltip } from "@heroui/react";
import {
  setSelectedItem,
  setTracks,
  useAppSelector,
} from "@/store/slices/editingSlice";
import { useDispatch } from "react-redux";
import { isAudioItem, isVideoItem } from "@/types/remotionType";

interface VolumeControlProps {}

export const VolumeControl: React.FC<VolumeControlProps> = ({}) => {
  const { selectedItem: selected, tracks } = useAppSelector(
    (state) => state.editing,
  );
  const dispatch = useDispatch();

  const [inputValue, setInputValue] = useState("100%");
  const [isInputFocused, setIsInputFocused] = useState(false);

  const selectedItem =
    selected && (isVideoItem(selected) || isAudioItem(selected))
      ? selected
      : null;

  useEffect(() => {
    if (!isInputFocused) {
      const volume = selectedItem?.volume ?? 1;
      // Convert volume (0-1) to percentage (0-100%)
      const volumePercentage = Math.round(volume * 100);
      setInputValue(volumePercentage + "%");
    }
  }, [selectedItem?.volume, isInputFocused]);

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

  const handleVolumeChange = useCallback(
    (value: number | number[]) => {
      const percentage = Array.isArray(value) ? value[0] : value;
      // Convert percentage (0-200%) to volume (0-2)
      const volumeValue = percentage / 100;

      handlePropertyChange("volume", volumeValue);
    },
    [handlePropertyChange],
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = e.target.value.replace("%", ""); // Remove % for editing
      if (v === "" || /^\d*\.?\d*$/.test(v)) {
        setInputValue(v + "%");
      }
    },
    [],
  );

  const handleInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        const numValue = Number(inputValue.replace("%", ""));
        if (!isNaN(numValue)) {
          // Convert percentage to volume (0-1 range, but allow up to 200%)
          const volumeValue = numValue / 100;
          handlePropertyChange("volume", volumeValue);
          setInputValue(numValue.toFixed(0) + "%");
        }
        e.currentTarget.blur();
      } else if (e.key === "Escape") {
        const currentVolume = selectedItem?.volume ?? 1;
        const currentPercentage = Math.round(currentVolume * 100);
        setInputValue(currentPercentage + "%");
        e.currentTarget.blur();
      }
    },
    [inputValue, handlePropertyChange, selectedItem?.volume],
  );

  const handleInputFocus = useCallback(() => {
    setIsInputFocused(true);
  }, []);

  const handleInputBlur = useCallback(() => {
    setIsInputFocused(false);
    const numValue = Number(inputValue.replace("%", ""));
    if (!isNaN(numValue)) {
      const clampedPercentage = Math.max(0, Math.min(200, numValue));
      const volumeValue = clampedPercentage / 100;
      handlePropertyChange("volume", volumeValue);
      setInputValue(clampedPercentage.toFixed(0) + "%");
    } else {
      const currentVolume = selectedItem?.volume ?? 1;
      const currentPercentage = Math.round(currentVolume * 100);
      setInputValue(currentPercentage + "%");
    }
  }, [inputValue, selectedItem?.volume, handlePropertyChange]);

  return (
    <AccordionSection
      title="Volume"
      startIcon={<Volume2 className="h-6 p-0.5" />}
      isEnabled={true}
      showSwitch={false}
    >
      <div className="space-y-4">
        <Slider
          classNames={{
            base: "max-w-full space-y-2",
            label: "text-medium text-white",
            track: "bg-neutral-700",
            filler: "bg-white",
            thumb: "bg-white border-2 border-neutral-400 shadow-lg",
          }}
          color="foreground"
          marks={[
            { value: 0, label: "0%" },
            { value: 100, label: "100%" },
            { value: 200, label: "200%" },
          ]}
          showSteps
          maxValue={200}
          minValue={0}
          label="Volume"
          renderValue={({ children, ...props }) => (
            <output {...props}>
              <Tooltip
                className="text-tiny text-default-500 rounded-md"
                content="Change volume percentage"
                placement="left"
              >
                <input
                  aria-label="Volume value"
                  className="px-2 py-1 w-16 text-right text-small text-white font-medium bg-neutral-950 outline-none transition-colors rounded-small border-medium border-transparent hover:border-primary focus:border-primary"
                  type="text"
                  value={inputValue}
                  onChange={handleInputChange}
                  onKeyDown={handleInputKeyDown}
                  onFocus={handleInputFocus}
                  onBlur={handleInputBlur}
                />
              </Tooltip>
            </output>
          )}
          size="sm"
          step={1}
          value={
            selectedItem?.volume !== undefined ? selectedItem.volume * 100 : 100
          }
          onChange={handleVolumeChange}
        />
      </div>
    </AccordionSection>
  );
};
