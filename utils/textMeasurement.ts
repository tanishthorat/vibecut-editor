export const measureText = (
  text: string,
  fontSize: number,
  fontFamily: string,
  fontWeight: string = "normal",
): { width: number; height: number } => {
  if (typeof window === "undefined") {
    // Server-side fallback
    const avgCharWidth = fontSize * 0.6;
    const lineHeight = fontSize * 1.2;
    const lines = text.split("\n");
    const maxLineLength = Math.max(...lines.map((line) => line.length));

    return {
      width: maxLineLength * avgCharWidth,
      height: lines.length * lineHeight,
    };
  }

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    // Fallback if canvas context is not available
    const avgCharWidth = fontSize * 0.6;
    const lineHeight = fontSize * 1.2;
    const lines = text.split("\n");
    const maxLineLength = Math.max(...lines.map((line) => line.length));

    return {
      width: maxLineLength * avgCharWidth,
      height: lines.length * lineHeight,
    };
  }

  context.font = `${fontWeight} ${fontSize}px ${fontFamily}`;

  const lines = text.split("\n");
  const lineHeight = fontSize * 1.2; // Standard line height multiplier

  let maxWidth = 0;
  lines.forEach((line) => {
    const metrics = context.measureText(line);
    maxWidth = Math.max(maxWidth, metrics.width);
  });

  return {
    width: maxWidth,
    height: lines.length * lineHeight,
  };
};
