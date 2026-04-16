import React, { useState, useCallback, useMemo } from "react";
import { top25 } from "@/utils/googleFonts";
import type { GoogleFont } from "@remotion/google-fonts";
import { Select, SelectItem } from "@heroui/react";

interface FontSelectorProps {
  selectedFont: string;
  onFontChange: (fontFamily: string) => void;
  onFontLoad?: (fontData: {
    fontFamily: string;
    weights: string[];
    styles: string[];
  }) => void;
}

export const FontSelector: React.FC<FontSelectorProps> = ({
  selectedFont,
  onFontChange,
  onFontLoad,
}) => {
  const [loadedFonts, setLoadedFonts] = useState<Map<string, GoogleFont>>(
    new Map(),
  );
  const [loadingFonts, setLoadingFonts] = useState<Set<string>>(new Set());

  const loadFont = useCallback(
    async (fontFamily: string) => {
      if (loadedFonts.has(fontFamily) || loadingFonts.has(fontFamily)) {
        return;
      }

      setLoadingFonts((prev) => new Set(prev).add(fontFamily));

      try {
        const fontConfig = top25.find((f) => f.family === fontFamily);
        if (!fontConfig) return;

        const fontModule = await fontConfig.load();

        // Load the font - this returns the font configuration object
        const loaded = await fontModule.loadFont();

        // Get font information from the module itself
        const info = fontModule.getInfo();
        const styles = Object.keys(info.fonts);
        const weights: string[] = [];

        // Collect all available weights
        for (const style of styles) {
          const weightObject = info.fonts[style as keyof typeof info.fonts];
          const styleWeights = Object.keys(weightObject);
          weights.push(...styleWeights);
        }

        // Remove duplicates and sort
        const uniqueWeights = Array.from(new Set(weights)).sort(
          (a, b) => parseInt(a) - parseInt(b),
        );

        setLoadedFonts((prev) => new Map(prev).set(fontFamily, fontModule));

        if (onFontLoad) {
          onFontLoad({
            fontFamily: loaded.fontFamily,
            weights: uniqueWeights,
            styles,
          });
        }
      } catch (error) {
        console.error("Error loading font:", fontFamily, error);
      } finally {
        setLoadingFonts((prev) => {
          const newSet = new Set(prev);
          newSet.delete(fontFamily);
          return newSet;
        });
      }
    },
    [loadedFonts, loadingFonts, onFontLoad],
  );

  const handleSelectionChange = useCallback(
    async (keys: any) => {
      const selectedKey = Array.from(keys)[0] as string;
      if (selectedKey) {
        await loadFont(selectedKey);
        onFontChange(selectedKey);
      }
    },
    [loadFont, onFontChange],
  );

  const fontOptions = useMemo(() => {
    return top25.map((font) => ({
      key: font.family,
      label: font.family,
      isLoaded: loadedFonts.has(font.family),
      isLoading: loadingFonts.has(font.family),
    }));
  }, [loadedFonts, loadingFonts]);

  return (
    <div className="space-y-2 min-w-44">
      {/* <label className="text-white text-sm">Font Family</label> */}
      <Select
        placeholder="Select a font"
        selectedKeys={selectedFont ? [selectedFont] : []}
        onSelectionChange={handleSelectionChange}
        classNames={{
          base: "w-full max-w-44",
          trigger:
            "bg-neutral-900/50 border-gray-600 text-white rounded-md p-6",
          value: "text-white",
          popoverContent: "bg-neutral-900",
        }}
        renderValue={(items) => {
          return items.map((item) => (
            <div key={item.key} className="flex items-center gap-2">
              <span style={{ fontFamily: item.key as string }}>
                {item.textValue}
              </span>
            </div>
          ));
        }}
      >
        {fontOptions.map((font) => (
          <SelectItem
            key={font.key}
            textValue={font.label}
            classNames={{
              base: "data-[hover=true]:bg-neutral-700 data-[selectable=true]:focus:bg-neutral-950/50",
              title: "text-white",
              wrapper: "flex items-center justify-between",
            }}
          >
            <div className="flex items-center justify-between">
              <span
                style={{
                  fontFamily: font.isLoaded ? font.key : "inherit",
                  opacity: font.isLoading ? 0.5 : 1,
                }}
              >
                {font.label}
              </span>
              {font.isLoading && (
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              )}
              {font.isLoaded && (
                <div className="w-2 h-2 bg-green-500 rounded-full" />
              )}
            </div>
          </SelectItem>
        ))}
      </Select>
    </div>
  );
};
