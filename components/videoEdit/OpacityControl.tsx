import React, { useState, useEffect } from "react";
import { AccordionSection } from "./AccordionSection";
import { ColorPicker } from "./ColorPicker";
import { Circle, Type } from "lucide-react";
import { Slider, Tooltip } from "@heroui/react";
import {
  setSelectedItem,
  setTracks,
  updateTextProperty,
  useAppDispatch,
  useAppSelector,
} from "@/store/slices/editingSlice";
import { AppDispatch } from "@/store";
import { Item } from "@/types/remotionType";
import { useDispatch } from "react-redux";
import OpacityIcon from "@/public/svg/opacity-control-icon.svg";

interface OpacityControlProps {}

export const OpacityControl: React.FC<OpacityControlProps> = ({}) => {
  const { selectedItem, tracks } = useAppSelector((state) => state.editing);
  const dispatch = useDispatch();

  // Local state for the input field
  const [inputValue, setInputValue] = useState("1.00");

  // Sync input value with selected item opacity
  useEffect(() => {
    const opacity = selectedItem?.opacity ?? 1;
    setInputValue(opacity.toFixed(2));
  }, [selectedItem?.opacity]);

  const handlePropertyChange = (property: string, value: any) => {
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
  };

  const handleOpacityChange = (value: number | number[]) => {
    const opacity = Array.isArray(value) ? value[0] : value;
    handlePropertyChange("opacity", opacity);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setInputValue(v);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !isNaN(Number(inputValue))) {
      const newOpacity = Math.max(0, Math.min(1, Number(inputValue)));
      handlePropertyChange("opacity", newOpacity);
      setInputValue(newOpacity.toFixed(2));
    }
  };

  const currentOpacity = selectedItem?.opacity ?? 1;

  return (
    <AccordionSection
      title="Opacity"
      startIcon={<OpacityIcon className="text-white stroke-[1.5px]" />}
      isEnabled={true}
      showSwitch={false}
    >
      <div className="space-y-3">
        <div className="space-y-3">
          <Slider
            classNames={{
              base: "max-w-full space-y-2",
              label: "text-medium text-white",
              track: "bg-neutral-700",
              filler: "bg-white",
              thumb: "bg-white border-2 border-neutral-400 shadow-lg",
            }}
            color="foreground"
            label="Opacity"
            maxValue={1}
            minValue={0}
            renderValue={({ children, ...props }) => (
              <output {...props}>
                <Tooltip
                  className="text-tiny text-default-500 rounded-md"
                  content="Press Enter to confirm"
                  placement="left"
                >
                  <input
                    aria-label="Opacity value"
                    className="px-2 py-1 w-16 text-right text-small text-white font-medium bg-neutral-950 outline-none transition-colors rounded-small border-medium border-transparent hover:border-primary focus:border-primary"
                    type="text"
                    value={inputValue}
                    onChange={handleInputChange}
                    onKeyDown={handleInputKeyDown}
                    onBlur={() => {
                      if (isNaN(Number(inputValue))) {
                        setInputValue(currentOpacity.toFixed(2));
                      }
                    }}
                  />
                </Tooltip>
              </output>
            )}
            size="sm"
            step={0.01}
            value={currentOpacity}
            onChange={handleOpacityChange}
          />
        </div>

        {/* Optional: Opacity percentage display */}
        <div className="flex items-center justify-between text-md font-normal">
          <span className="text-neutral-400">0%</span>
          <span className="text-neutral-400 font-medium">100%</span>
        </div>
      </div>
    </AccordionSection>
  );
};
