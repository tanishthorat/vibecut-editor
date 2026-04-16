import type { Item, TextItem } from "@/types/remotionType";

import React, { useState, useCallback } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Plus,
  Underline,
} from "lucide-react";
import { Button } from "@heroui/button";

import { FontSelector } from "./FontSelector";
import { FontSizeSelector } from "./FontSizeSelector";
import { ColorPicker } from "./ColorPicker";
import { TextBackgroundControl } from "./TextBackgroundControl";
import { ShadowControl } from "./shadowControl";

import { isTextItem } from "@/types/remotionType";
import {
  updateTextProperty,
  addTextItem,
  setSelectedItem,
} from "@/store/slices/editingSlice";
import { useAppDispatch, useAppSelector } from "@/store";
import { createTextItem, getMaxZIndex } from "@/utils/itemFactory";

const textAlignment = [
  { name: "left", icon: <AlignLeft /> },
  { name: "center", icon: <AlignCenter /> },
  { name: "right", icon: <AlignRight /> },
] as const;

const textFormatting = [
  {
    name: "bold",
    icon: <Bold />,
    property: "fontWeight" as keyof TextItem,
    activeValue: "bold",
    inactiveValue: "normal",
  },
  {
    name: "italic",
    icon: <Italic />,
    property: "fontStyle" as keyof TextItem,
    activeValue: "italic",
    inactiveValue: "normal",
  },
  {
    name: "underline",
    icon: <Underline />,
    property: "textDecoration" as keyof TextItem,
    activeValue: "underline",
    inactiveValue: "none",
  },
] as const;

interface TextPropertiesPanelProps {
  changeItem: (itemId: string, updater: (item: Item) => Item) => void;
}

export const TextPropertiesPanel: React.FC<TextPropertiesPanelProps> = ({
  changeItem,
}) => {
  const dispatch = useAppDispatch();
  const {
    selectedItem,
    textProperties,
    canvasProperties,
    currentFrame,
    tracks,
  } = useAppSelector((state) => state.editing);
  const [availableWeights, setAvailableWeights] = useState<string[]>([
    "400",
    "700",
  ]);

  // Type guard for selectedItem
  const selectedTextItem =
    selectedItem && isTextItem(selectedItem) ? selectedItem : undefined;

  // Get effective properties - prioritize selectedTextItem, fallback to textProperties
  const getEffectiveProperty = <K extends keyof TextItem>(
    property: K,
    defaultValue: TextItem[K],
  ): TextItem[K] => {
    if (selectedTextItem && selectedTextItem[property] !== undefined) {
      return selectedTextItem[property] as TextItem[K];
    }

    return (textProperties as any)[property] ?? defaultValue;
  };

  // Get current text properties from selectedTextItem or Redux state
  const currentProperties: TextItem = {
    id: selectedTextItem?.id ?? "mock",
    type: "text",
    from: selectedTextItem?.from ?? 0,
    durationInFrames: selectedTextItem?.durationInFrames ?? 100,
    text: selectedTextItem?.text ?? "",
    fontFamily: getEffectiveProperty("fontFamily", "Inter"),
    fontSize: getEffectiveProperty("fontSize", 16),
    fontWeight: getEffectiveProperty("fontWeight", "normal"),
    fontStyle: getEffectiveProperty("fontStyle", "normal"),
    textDecoration: getEffectiveProperty("textDecoration", "none"),
    textAlign: getEffectiveProperty("textAlign", "left"),
    color: getEffectiveProperty("color", "#ffffff"),
    background: selectedTextItem?.background ||
      textProperties.background || {
        enabled: false,
        color: "#000000",
        padding: 0,
        cornerRadius: 0,
      },
    left: selectedTextItem?.left ?? 0,
    top: selectedTextItem?.top ?? 0,
    width: selectedTextItem?.width ?? 200,
    height: selectedTextItem?.height ?? 100,
    letterSpacing:
      selectedTextItem?.letterSpacing ?? textProperties.letterSpacing ?? 0,
    lineHeight:
      selectedTextItem?.lineHeight ?? textProperties.lineHeight ?? 1.2,
    textShadow: selectedTextItem?.textShadow ?? textProperties.textShadow ?? "",
    stroke: selectedTextItem?.stroke ??
      textProperties.stroke ?? { enabled: false, color: "#000000", width: 1 },
    opacity: selectedTextItem?.opacity,
    rotation: selectedTextItem?.rotation ?? 0,
    scale: selectedTextItem?.scale ?? 1,
    zIndex: selectedTextItem?.zIndex ?? 0,
    isDragging: selectedTextItem?.isDragging ?? false,
  };

  // Create a mock item for panels when no item is selected
  const mockItem: TextItem = currentProperties;

  const handlePropertyChange = (property: keyof TextItem, value: any) => {
    // Update both selectedItem and Redux state
    if (selectedTextItem) {
      changeItem(selectedTextItem.id, (item) => ({
        ...item,
        [property]: value,
      }));
    }

    // Also update Redux textProperties to keep them in sync
    dispatch(updateTextProperty({ key: property as any, value }));
  };

  const handleMockItemChange = (
    itemId: string,
    updater: (item: Item) => Item,
  ) => {
    // When no item is selected, just update Redux textProperties
    const updatedMockItem = updater(mockItem);

    // Extract properties that changed and update Redux
    Object.keys(updatedMockItem).forEach((key) => {
      if (
        key !== "id" &&
        key !== "type" &&
        key !== "from" &&
        key !== "durationInFrames"
      ) {
        const value = (updatedMockItem as any)[key];

        if (value !== undefined) {
          dispatch(updateTextProperty({ key: key as any, value }));
        }
      }
    });
  };

  const handleFontChange = (fontFamily: string) => {
    handlePropertyChange("fontFamily", fontFamily);
  };

  const handleFontSizeChange = (fontSize: number) => {
    handlePropertyChange("fontSize", fontSize);
  };

  const handleTextColorChange = (color: string) => {
    handlePropertyChange("color", color);
  };

  const handleFormattingToggle = (format: (typeof textFormatting)[number]) => {
    const currentValue = currentProperties[format.property];
    const newValue =
      currentValue === format.activeValue
        ? format.inactiveValue
        : format.activeValue;

    handlePropertyChange(format.property, newValue);
  };

  const isFormattingActive = (format: (typeof textFormatting)[number]) => {
    const currentValue = currentProperties[format.property];

    return currentValue === format.activeValue;
  };

  const handleFontLoad = (fontData: {
    fontFamily: string;
    weights: string[];
    styles: string[];
  }) => {
    setAvailableWeights(fontData.weights);
  };

  // Add this function to create text at center using the factory
  const handleAddTextAtCenter = useCallback(() => {
    const maxZIndex = getMaxZIndex(tracks);

    const textWidth = 600; // Default text width
    const textHeight = Math.max(60, currentProperties.fontSize * 2);

    const centerX = canvasProperties.width / 2;
    const centerY = canvasProperties.height / 2;

    // Position text so it's centered
    const left = centerX - textWidth / 2;
    const top = centerY - textHeight / 2;

    const newTextItem = createTextItem(
      {
        ...currentProperties,
        text: "",
        from: currentFrame,
        durationInFrames: 150, // Default duration
        // Override positioning to ensure centering
        left,
        top,
        width: textWidth,
        height: textHeight,
        zIndex: maxZIndex + 1,
      },
      canvasProperties,
      maxZIndex,
    );

    // Add the item using Redux actions
    dispatch(addTextItem({ item: newTextItem }));
    dispatch(setSelectedItem({ item: newTextItem }));
  }, [currentProperties, canvasProperties, currentFrame, tracks, dispatch]);

  // Show panel if there's a selected text item OR if we have textProperties in Redux
  if (!selectedTextItem && !textProperties) return null;

  // Use selectedTextItem if available, otherwise use mockItem for panels
  const itemForPanels = selectedTextItem || mockItem;
  const changeItemForPanels = selectedTextItem
    ? changeItem
    : handleMockItemChange;

  return (
    <div className="h-full z-0">
      <h3 className="text-white font-medium font-rubik bg-[#141414] p-4 flex items-center justify-between">
        Text
      </h3>
      <div className="space-y-4 p-4 pb-16 bg-black h-full border-r border-neutral-950 overflow-y-auto overflow-x-hidden custom-scrollbar">
        {/* Font Family */}
        <div className="flex gap-2">
          <FontSelector
            selectedFont={currentProperties.fontFamily}
            onFontChange={handleFontChange}
            onFontLoad={handleFontLoad}
          />

          {/* Font Size */}
          <FontSizeSelector
            selectedSize={currentProperties.fontSize}
            onSizeChange={handleFontSizeChange}
          />

          {/* Text Color */}
          <ColorPicker
            selectedColor={currentProperties.color}
            onColorChange={handleTextColorChange}
          />
        </div>

        {/* Text Formatting (Bold, Italic, Underline) */}
        <div className="flex gap-2 justify-between">
          <div
            aria-label="Text Formatting"
            className="flex bg-neutral-900 rounded-md"
          >
            {textFormatting.map((format) => (
              <button
                key={format.name}
                className={`p-2 px-4 text-sm rounded-md transition-colors ${
                  isFormattingActive(format)
                    ? "bg-neutral-950 text-white"
                    : "bg-neutral-900 text-gray-300 hover:bg-neutral-800"
                }`}
                title={
                  format.name.charAt(0).toUpperCase() + format.name.slice(1)
                }
                onClick={() => handleFormattingToggle(format)}
              >
                {format.icon}
              </button>
            ))}
          </div>

          {/* Text Alignment */}
          <div className="flex bg-neutral-900 rounded-md">
            {textAlignment.map((align) => (
              <button
                key={align.name}
                className={`px-3 py-1 rounded text-sm ${
                  currentProperties.textAlign === align.name
                    ? "bg-neutral-950 text-white"
                    : "bg-neutral-900/50 text-gray-300"
                }`}
                title={align.name.charAt(0).toUpperCase() + align.name.slice(1)}
                onClick={() => handlePropertyChange("textAlign", align.name)}
              >
                {align.icon}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Button
            className="w-full h-12 bg-neutral-900/50 hover:bg-neutral-900 rounded-md flex items-center justify-center transition-colors text-white text-sm font-medium"
            startContent={<Plus className="w-6 h-6 mr-2" />}
            title="Add Text"
            onPress={handleAddTextAtCenter}
          >
            Add Text
          </Button>
        </div>
        {/* Background Control - Always show */}
        <TextBackgroundControl
          changeItem={changeItemForPanels}
          dispatch={dispatch}
          selectedItem={itemForPanels}
          onPropertyChange={handlePropertyChange}
        />

        {/* Shadow Control - Always show */}
        <ShadowControl
          changeItem={changeItemForPanels}
          selectedItem={itemForPanels}
          onPropertyChange={handlePropertyChange}
        />
      </div>
    </div>
  );
};
