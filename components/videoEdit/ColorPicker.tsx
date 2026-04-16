import React, { useState, useCallback } from "react";
import { Popover, PopoverTrigger, PopoverContent, Button } from "@heroui/react";

import { cn } from "@/utils/cn";

interface ColorPickerProps {
  selectedColor: string;
  onColorChange: (color: string) => void;
  label?: string;
  showContainer?: boolean;
}

const predefinedColors = [
  "#FFFFFF",
  "#FF0000",
  "#FF8000",
  "#FFFF01",
  "#00FF00",
  "#0000FF",
  "#8000FF",
  "#00FFFF",
  "#000000",
  "#FF69B4",
  "#FF4500",
  "#FFD700",
  "#32CD32",
  "#0080FF",
  "#9370DB",
  "#40E0D0",
  "#FFD701",
  "#FF1493",
  "#FF8C00",
  "#80FF00",
  "#3CB371",
  "#00CED1",
  "#DA70D6",
  "#4169E1",
  "#FFA500",
  "#FF6347",
  "#FF8080",
  "#FFFF00",
  "#80FF80",
  "#00BFFF",
  "#8080FF",
  "#0080FD",
];

export const ColorPicker: React.FC<ColorPickerProps> = ({
  selectedColor,
  onColorChange,
  label,
  showContainer = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [customColor, setCustomColor] = useState(selectedColor);

  const handleColorSelect = useCallback(
    (color: string) => {
      onColorChange(color);
      setCustomColor(color);
      setIsOpen(false);
    },
    [onColorChange],
  );

  const handleCustomColorChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const color = e.target.value;

      setCustomColor(color);
      onColorChange(color);
    },
    [onColorChange],
  );

  return (
    <div className="space-y-2 z-0">
      {label && <label className="text-white text-sm">{label}</label>}
      <Popover
        classNames={{
          content: "bg-gray-800 border border-gray-600 rounded-lg p-4",
        }}
        isOpen={isOpen}
        placement="bottom-start"
        onOpenChange={setIsOpen}
      >
        <PopoverTrigger>
          <Button
            className={cn(
              "w-full h-10  min-w-0 bg-neutral-900/50 hover:bg-neutral-900 rounded-md px-4 py-6",
              showContainer
                ? ""
                : "bg-transparent hover:bg-transparent hover:scale-105",
            )}
            variant="flat"
          >
            <div className="flex items-center justify-center w-full h-full">
              <div
                className="w-6 h-6 rounded-full border border-neutral-800"
                style={{ backgroundColor: selectedColor }}
              />
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="bg-neutral-950 border-none">
          <div className="w-64 space-y-4">
            {/* Predefined Colors Grid */}
            <div>
              <h4 className="text-white text-sm font-medium mb-2">
                Preset Colors
              </h4>
              <div className="grid grid-cols-8 gap-2">
                {predefinedColors.map((color) => (
                  <Button
                    key={color}
                    className={`min-w-0 h-7 w-7 rounded-md border-2 hover:scale-110 transition-transform p-0 m-0 ${
                      selectedColor === color
                        ? "border-blue-500"
                        : "border-transparent"
                    }`}
                    style={{ backgroundColor: color }}
                    title={color}
                    onPress={() => handleColorSelect(color)}
                  />
                ))}
              </div>
            </div>

            {/* Custom Color Picker */}
            <div>
              <h4 className="text-white text-sm font-medium mb-2">
                Custom Color
              </h4>
              <div className="flex gap-2">
                <input
                  className="w-12 h-8 bg-transparent border border-gray-600 rounded cursor-pointer"
                  type="color"
                  value={customColor}
                  onChange={handleCustomColorChange}
                />
                <input
                  className="flex-1 px-2 py-1 bg-neutral-900 text-white border border-gray-600 rounded text-sm"
                  placeholder="#FFFFFF"
                  type="text"
                  value={customColor}
                  onChange={(e) => {
                    setCustomColor(e.target.value);
                    if (/^#[0-9A-F]{6}$/i.test(e.target.value)) {
                      onColorChange(e.target.value);
                    }
                  }}
                />
              </div>
            </div>

            {/* Transparency Option */}
            <div>
              <button
                className={`w-full h-8 rounded-md border-2 flex items-center justify-center text-white text-sm ${
                  selectedColor === "transparent"
                    ? "border-blue-500"
                    : "border-gray-500"
                }`}
                style={{
                  background:
                    "repeating-conic-gradient(#808080 0% 25%, transparent 0% 50%) 50% / 8px 8px",
                }}
                onClick={() => handleColorSelect("")}
              >
                Transparent
              </button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};
