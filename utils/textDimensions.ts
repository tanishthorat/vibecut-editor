import type { Item } from "@/types/remotionType";

export const calculateTextDimensions = (
  text: string,
  fontSize: number,
  fontFamily: string,
  fontWeight: string,
): { width: number; height: number } => {
  if (!text) return { width: fontSize * 8, height: fontSize * 1.2 };

  // Create measurement element for this calculation
  const measurementElement = document.createElement("div");
  measurementElement.style.position = "absolute";
  measurementElement.style.visibility = "hidden";
  measurementElement.style.whiteSpace = "pre-wrap";
  measurementElement.style.wordWrap = "break-word";
  measurementElement.style.padding = "0";
  measurementElement.style.margin = "0";
  measurementElement.style.border = "none";
  measurementElement.style.lineHeight = "1.2";
  measurementElement.style.boxSizing = "border-box";
  measurementElement.style.pointerEvents = "none";
  measurementElement.style.zIndex = "-9999";

  // Update styles for current measurement
  measurementElement.style.fontSize = `${fontSize}px`;
  measurementElement.style.fontFamily = fontFamily;
  measurementElement.style.fontWeight = fontWeight;
  measurementElement.textContent = text;

  // Add to DOM, measure, then immediately remove
  document.body.appendChild(measurementElement);
  const rect = measurementElement.getBoundingClientRect();
  document.body.removeChild(measurementElement); // Auto cleanup

  return {
    width: Math.max(rect.width + 20, fontSize * 8),
    height: Math.max(rect.height + 10, fontSize * 1.2),
  };
};

export const calculateItemDimensions = (
  item: Item,
): { width: number; height: number } => {
  if (item.type !== "text") {
    return {
      width: item.width || 200,
      height: item.height || 100,
    };
  }

  const fontSize = item.fontSize || 16;
  const fontFamily = item.fontFamily || "Arial, sans-serif";
  const fontWeight = item.fontWeight || "normal";

  // Calculate text dimensions
  const textDimensions = calculateTextDimensions(
    item.text || "",
    fontSize,
    fontFamily,
    fontWeight,
  );

  let baseWidth = textDimensions.width;
  let baseHeight = textDimensions.height;

  // Calculate padding in pixels
  const backgroundPadding = item.background?.padding || 0;
  const paddingPx = (backgroundPadding / 100) * fontSize;

  // Add padding to dimensions if background is enabled
  if (item.background && item.background.color !== "transparent") {
    baseWidth += paddingPx * 2;
    baseHeight += paddingPx * 2;
  }

  return {
    width: Math.ceil(baseWidth),
    height: Math.ceil(baseHeight),
  };
};
