import React, { useState, useCallback, useMemo } from "react";
import { Select, SelectItem, Input } from "@heroui/react";

interface FontSizeSelectorProps {
  selectedSize: number;
  onSizeChange: (size: number) => void;
}

const commonFontSizes = [
  8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 40, 44, 48,
  54, 60, 66, 72, 80, 88, 96, 104, 120,
];

export const FontSizeSelector: React.FC<FontSizeSelectorProps> = ({
  selectedSize,
  onSizeChange,
}) => {
  const [customSize, setCustomSize] = useState<string>("");
  const [isCustomInput, setIsCustomInput] = useState(false);

  const handleSelectionChange = useCallback(
    (keys: any) => {
      const selectedKey = Array.from(keys)[0] as string;
      if (selectedKey === "custom") {
        setIsCustomInput(true);
        setCustomSize(selectedSize.toString());
      } else {
        setIsCustomInput(false);
        const size = parseInt(selectedKey);
        if (!isNaN(size)) {
          onSizeChange(size);
        }
      }
    },
    [selectedSize, onSizeChange],
  );

  const handleCustomSizeChange = useCallback(
    (value: string) => {
      setCustomSize(value);
      const size = parseInt(value);
      if (!isNaN(size) && size > 0 && size <= 500) {
        onSizeChange(size);
      }
    },
    [onSizeChange],
  );

  const handleCustomSizeKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      setIsCustomInput(false);
    } else if (e.key === "Escape") {
      setIsCustomInput(false);
      setCustomSize("");
    }
  }, []);

  const fontSizeOptions = useMemo(() => {
    const options = commonFontSizes.map((size) => ({
      key: size.toString(),
      label: `${size}`,
      value: size,
    }));

    // Add custom option
    options.push({
      key: "custom",
      label: "Custom...",
      value: 0,
    });

    return options;
  }, []);

  const isCommonSize = commonFontSizes.includes(selectedSize);
  const selectedKey = isCommonSize ? selectedSize.toString() : "custom";

  if (isCustomInput) {
    return (
      <div className="space-y-2">
        {/* <label className="text-white text-sm">Font Size</label> */}
        <Input
          type="number"
          value={customSize}
          onChange={(e) => handleCustomSizeChange(e.target.value)}
          onKeyDown={handleCustomSizeKeyDown}
          onBlur={() => setIsCustomInput(false)}
          placeholder="Enter font size"
          min="1"
          max="500"
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">px</span>
            </div>
          }
          classNames={{
            base: "w-full ",
            input: "text-white",
            inputWrapper:
              "bg-gray-700 border-gray-600 data-[hover=true]:bg-gray-600 rounded-md mt-1",
          }}
          // autoFocus
        />
      </div>
    );
  }

  return (
    <div className="space-y-2 min-w-20">
      {/* <label className="text-white text-sm">Font Size</label> */}
      <Select
        placeholder="Select font size"
        selectedKeys={[selectedKey]}
        onSelectionChange={handleSelectionChange}
        classNames={{
          base: "w-full",
          trigger:
            "bg-neutral-900/50 border-gray-600 text-white rounded-md py-6 px-4 ",
          value: "text-white",
          popoverContent: "bg-neutral-900 ",
        }}
        renderValue={(items) => {
          return items.map((item) => (
            <div key={item.key} className="flex items-center gap-2">
              <span>
                {item.key === "custom" ? `${selectedSize}` : item.textValue}
              </span>
            </div>
          ));
        }}
      >
        {fontSizeOptions.map((option) => (
          <SelectItem
            key={option.key}
            textValue={option.label}
            classNames={{
              base: "data-[hover=true]:bg-neutral-500 data-[selectable=true]:focus:bg-neutral-950/50",
              title: "text-white",
              wrapper: "flex items-center justify-between",
            }}
          >
            <div className="flex items-center justify-between">
              <span
                style={{
                  fontSize:
                    option.value > 0
                      ? `${Math.min(option.value, 16)}px`
                      : "inherit",
                }}
              >
                {option.label}
              </span>
              {option.key === selectedKey && option.key !== "custom" && (
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
              )}
            </div>
          </SelectItem>
        ))}
      </Select>
    </div>
  );
};
