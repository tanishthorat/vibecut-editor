import type { Item, TextItem } from "@/types/remotionType";

import React, { useState, useEffect, useCallback } from "react";
import { Circle } from "lucide-react";
import { Slider } from "@heroui/react";

import { AccordionSection } from "./AccordionSection";
import { ColorPicker } from "./ColorPicker";

import { useAppDispatch } from "@/store/slices/editingSlice";

interface ShadowControlProps {
  selectedItem: TextItem;
  onPropertyChange: (property: keyof TextItem, value: any) => void;
  changeItem: (itemId: string, updater: (item: Item) => Item) => void;
}

export const ShadowControl: React.FC<ShadowControlProps> = ({
  selectedItem,
  onPropertyChange,
  changeItem,
}) => {
  const dispatch = useAppDispatch();

  // Parse textShadow CSS string to extract individual properties
  const parseTextShadow = (textShadow: string | undefined) => {
    if (!textShadow || textShadow === "none") {
      return {
        enabled: false,
        color: "#000000",
        blur: 3,
        distance: 3,
        angle: 45, // Default angle in degrees
      };
    }

    // Parse CSS text-shadow: "offsetX offsetY blur color"
    const match = textShadow.match(
      /^(-?\d+(?:\.\d+)?)px\s+(-?\d+(?:\.\d+)?)px\s+(\d+(?:\.\d+)?)px\s+(.+)$/,
    );

    if (match) {
      const [, offsetX, offsetY, blur, color] = match;
      const x = parseFloat(offsetX);
      const y = parseFloat(offsetY);

      // Calculate distance and angle from offsets
      const distance = Math.sqrt(x * x + y * y);
      const angle = Math.atan2(y, x) * (180 / Math.PI);

      return {
        enabled: true,
        color: color.trim(),
        blur: parseFloat(blur),
        distance: Math.round(distance * 100) / 100,
        angle: Math.round((angle + 360) % 360), // Normalize to 0-360
      };
    }

    return {
      enabled: true,
      color: "#000000",
      blur: 3,
      distance: 3,
      angle: 45,
    };
  };

  // Generate CSS text-shadow string from properties
  const generateTextShadow = useCallback(
    (props: {
      enabled: boolean;
      color: string;
      blur: number;
      distance: number;
      angle: number;
    }) => {
      if (!props.enabled) return "none";

      const angleInRadians = (props.angle * Math.PI) / 180;
      const offsetX = Math.cos(angleInRadians) * props.distance;
      const offsetY = Math.sin(angleInRadians) * props.distance;

      return `${offsetX.toFixed(1)}px ${offsetY.toFixed(1)}px ${props.blur}px ${props.color}`;
    },
    [],
  );

  // Initialize state from selectedItem
  const [shadowState, setShadowState] = useState(() =>
    parseTextShadow(selectedItem.textShadow),
  );

  // Update state when selectedItem changes
  useEffect(() => {
    const newState = parseTextShadow(selectedItem.textShadow);

    setShadowState(newState);
  }, [selectedItem.id, selectedItem.textShadow]);

  // Handle shadow toggle
  const handleShadowToggle = useCallback(
    (enabled: boolean) => {
      const newState = { ...shadowState, enabled };

      setShadowState(newState);

      const textShadowValue = generateTextShadow(newState);

      changeItem(selectedItem.id, (item) => ({
        ...item,
        textShadow: textShadowValue,
      }));
    },
    [shadowState, generateTextShadow, changeItem, selectedItem.id],
  );

  // Handle property changes
  const handleShadowPropertyChange = useCallback(
    (property: keyof typeof shadowState, value: any) => {
      const newState = { ...shadowState, [property]: value };

      setShadowState(newState);

      const textShadowValue = generateTextShadow(newState);

      changeItem(selectedItem.id, (item) => ({
        ...item,
        textShadow: textShadowValue,
      }));
    },
    [shadowState, generateTextShadow, changeItem, selectedItem.id],
  );

  return (
    <AccordionSection
      isEnabled={shadowState.enabled}
      startIcon={
        <div className="text-white">
          <Circle className="h-5 w-5" />
        </div>
      }
      title="Shadow"
      onToggle={handleShadowToggle}
    >
      <div className="space-y-4">
        {/* Distance */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-white text-sm">Distance</span>
            <span className="text-gray-400 text-sm">
              {shadowState.distance.toFixed(1)}
            </span>
          </div>
          <Slider
            aria-label="Shadow Distance"
            className="w-full"
            classNames={{
              base: "max-w-full",
              track: "bg-neutral-700",
              filler: "bg-white",
              thumb: "bg-white border-2 border-neutral-400 shadow-lg",
            }}
            color="foreground"
            maxValue={50}
            minValue={0}
            showOutline={true}
            size="sm"
            step={0.5}
            value={shadowState.distance}
            onChange={(value) =>
              handleShadowPropertyChange(
                "distance",
                Array.isArray(value) ? value[0] : value,
              )
            }
          />
        </div>

        {/* Blur */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-white text-sm">Blur</span>
            <span className="text-gray-400 text-sm">
              {shadowState.blur.toFixed(1)}
            </span>
          </div>
          <Slider
            aria-label="Shadow Blur"
            className="w-full"
            classNames={{
              base: "max-w-full",
              track: "bg-neutral-700",
              filler: "bg-white",
              thumb: "bg-white border-2 border-neutral-400 shadow-lg",
            }}
            color="foreground"
            maxValue={30}
            minValue={0}
            showOutline={true}
            size="sm"
            step={0.5}
            value={shadowState.blur}
            onChange={(value) =>
              handleShadowPropertyChange(
                "blur",
                Array.isArray(value) ? value[0] : value,
              )
            }
          />
        </div>

        {/* Angle */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-white text-sm">Angle</span>
            <span className="text-gray-400 text-sm">{shadowState.angle}°</span>
          </div>
          <Slider
            aria-label="Shadow Angle"
            className="w-full"
            classNames={{
              base: "max-w-full",
              track: "bg-neutral-700",
              filler: "bg-white",
              thumb: "bg-white border-2 border-neutral-400 shadow-lg",
            }}
            color="foreground"
            maxValue={360}
            minValue={0}
            showOutline={true}
            size="sm"
            step={1}
            value={shadowState.angle}
            onChange={(value) =>
              handleShadowPropertyChange(
                "angle",
                Array.isArray(value) ? value[0] : value,
              )
            }
          />
        </div>

        {/* Shadow Color */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-white text-sm">Color</span>
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm">{shadowState.color}</span>
              <ColorPicker
                selectedColor={shadowState.color}
                showContainer={false}
                onColorChange={(color) =>
                  handleShadowPropertyChange("color", color)
                }
              />
            </div>
          </div>
        </div>
      </div>
    </AccordionSection>
  );
};
