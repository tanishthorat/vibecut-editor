import React, { useState, useEffect } from "react";
import { AccordionSection } from "./AccordionSection";
import { ColorPicker } from "./ColorPicker";
import { Type } from "lucide-react";
import { Slider } from "@heroui/react";
import {
  updateTextProperty,
  useAppDispatch,
} from "@/store/slices/editingSlice";
import { AppDispatch } from "@/store";
import { Item, TextItem } from "@/types/remotionType";

interface BackgroundControlProps {
  selectedItem: TextItem;
  changeItem: (itemId: string, updater: (item: Item) => Item) => void;
  dispatch: AppDispatch;
  onPropertyChange?: (property: keyof TextItem, value: any) => void; // Made optional
}

export const TextBackgroundControl: React.FC<BackgroundControlProps> = ({
  selectedItem,
  changeItem,
  dispatch,
}) => {
  // Local state to track background properties
  const [bgState, setBgState] = useState({
    enabled: selectedItem.background?.enabled || false,
    color: selectedItem.background?.color || "#000000",
    padding: selectedItem.background?.padding || 0,
    cornerRadius: selectedItem.background?.cornerRadius || 0,
  });

  useEffect(() => {
    setBgState({
      enabled: selectedItem.background?.enabled || false,
      color: selectedItem.background?.color || "#000000",
      padding: selectedItem.background?.padding || 0,
      cornerRadius: selectedItem.background?.cornerRadius || 0,
    });
  }, [selectedItem.id, selectedItem.background]);

  const handleBackgroundToggle = (enabled: boolean) => {
    const newState = { ...bgState, enabled };
    setBgState(newState);

    // Update all properties at once in a single operation
    changeItem(selectedItem.id, (item) => ({
      ...item,
      background: {
        enabled: enabled,
        color: newState.color,
        padding: newState.padding,
        cornerRadius: newState.cornerRadius,
      },
    }));

    // Also update the Redux state for background
    dispatch(
      updateTextProperty({
        key: "background",
        value: {
          enabled: enabled,
          color: newState.color,
          padding: newState.padding,
          cornerRadius: newState.cornerRadius,
        },
      }),
    );
  };

  const handleBackgroundPropertyChange = (
    property: keyof typeof bgState,
    value: any,
  ) => {
    const newState = { ...bgState, [property]: value };
    setBgState(newState);

    // Update the item with the new nested background object
    changeItem(selectedItem.id, (item) => ({
      ...item,
      background: {
        enabled: newState.enabled,
        color: property === "color" ? value : newState.color,
        padding: property === "padding" ? value : newState.padding,
        cornerRadius:
          property === "cornerRadius" ? value : newState.cornerRadius,
      },
    }));

    // Update Redux state with the new background object
    dispatch(
      updateTextProperty({
        key: "background",
        value: {
          enabled: newState.enabled,
          color: property === "color" ? value : newState.color,
          padding: property === "padding" ? value : newState.padding,
          cornerRadius:
            property === "cornerRadius" ? value : newState.cornerRadius,
        },
      }),
    );
  };

  return (
    <AccordionSection
      title="Background"
      startIcon={
        <div className="rounded-md border-1 border-white text-white">
          <Type className="h-6 p-1" />
        </div>
      }
      isEnabled={bgState.enabled}
      onToggle={handleBackgroundToggle}
    >
      <div className="space-y-4">
        {/* Padding */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-white text-sm">Padding</span>
            <span className="text-gray-400 text-sm">{bgState.padding}%</span>
          </div>
          <Slider
            name="padding"
            aria-label="Background Padding"
            className="w-full"
            color="foreground"
            value={bgState.padding}
            onChange={(value) =>
              handleBackgroundPropertyChange(
                "padding",
                Array.isArray(value) ? value[0] : value,
              )
            }
            maxValue={50}
            minValue={0}
            showOutline={true}
            size="sm"
            step={1}
            classNames={{
              base: "max-w-full",
              track: "bg-neutral-700",
              filler: "bg-white",
              thumb: "bg-white border-2 border-neutral-400 shadow-lg",
            }}
          />
        </div>

        {/* Corner Radius */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-white text-sm">Corner radius</span>
            <span className="text-gray-400 text-sm">
              {bgState.cornerRadius}%
            </span>
          </div>
          <Slider
            name="cornerRadius"
            aria-label="Background Corner Radius"
            className="w-full"
            color="foreground"
            value={bgState.cornerRadius}
            onChange={(value) =>
              handleBackgroundPropertyChange(
                "cornerRadius",
                Array.isArray(value) ? value[0] : value,
              )
            }
            maxValue={50}
            minValue={0}
            showOutline={true}
            size="sm"
            step={1}
            classNames={{
              base: "max-w-full",
              track: "bg-neutral-700",
              filler: "bg-white",
              thumb: "bg-white border-2 border-neutral-400 shadow-lg",
            }}
          />
        </div>

        {/* Background Color */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-white text-sm">Color</span>
            <div className="flex  items-center text-gray-400 text-sm">
              <span> {bgState.color}</span>
              <div className="flex items-center gap-2">
                <ColorPicker
                  selectedColor={bgState.color}
                  onColorChange={(color) =>
                    handleBackgroundPropertyChange("color", color)
                  }
                  showContainer={false}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </AccordionSection>
  );
};
