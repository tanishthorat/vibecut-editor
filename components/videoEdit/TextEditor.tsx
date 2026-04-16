import type { TextItem } from "@/types/remotionType";

import React, { useState, useEffect, useRef, useCallback } from "react";

import { calculateTextDimensions } from "@/utils/textDimensions";

interface TextEditorProps {
  item: TextItem;
  onSave: (newText: string) => void;
  onCancel: () => void;
  style: React.CSSProperties;
}

export const TextEditor: React.FC<TextEditorProps> = ({
  item,
  onSave,
  onCancel,
  style,
}) => {
  const [text, setText] = useState(item.text || "");
  const [dimensions, setDimensions] = useState({
    width: style.width as number,
    height: style.height as number,
  });
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Function to calculate dimensions synchronously
  const calculateDimensions = useCallback(
    (inputText: string) => {
      const fontSize = (style.fontSize as number) || 16;
      const fontFamily = (style.fontFamily as string) || "Arial, sans-serif";
      const fontWeight = (style.fontWeight as string) || "normal";

      const textDimensions = calculateTextDimensions(
        inputText,
        fontSize,
        fontFamily,
        fontWeight,
      );

      // Calculate padding if background is enabled
      const backgroundPadding = item.background?.padding || 0;
      const paddingPx = (backgroundPadding / 100) * fontSize;

      let finalWidth = textDimensions.width;
      let finalHeight = textDimensions.height;

      if (item.background?.enabled && item.background.color !== "transparent") {
        finalWidth += paddingPx * 2;
        finalHeight += paddingPx * 2;
      }

      return {
        width: Math.ceil(finalWidth),
        height: Math.ceil(finalHeight),
      };
    },
    [
      style.fontSize,
      style.fontFamily,
      style.fontWeight,
      item.background?.color,
      item.background?.padding,
    ],
  );

  // Update dimensions when text changes
  useEffect(() => {
    if (text !== undefined) {
      const newDimensions = calculateDimensions(text);

      setDimensions(newDimensions);
    }
  }, [text, calculateDimensions]);

  // Handle text change with immediate dimension calculation
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newText = e.target.value;

      setText(newText);

      // Calculate dimensions immediately to prevent flicker
      const newDimensions = calculateDimensions(newText);

      setDimensions(newDimensions);
    },
    [calculateDimensions],
  );

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        onSave(text);
      } else if (e.key === "Escape") {
        e.preventDefault();
        onCancel();
      } else if (e.key === "Delete") {
        e.preventDefault();
        onCancel();
      }
    },
    [text, onSave, onCancel],
  );

  const handleBlur = useCallback(() => {
    onSave(text);
  }, [text, onSave]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        textareaRef.current &&
        !textareaRef.current.contains(event.target as Node)
      ) {
        setTimeout(() => {
          onSave(text);
        }, 0);
      }
    };

    document.addEventListener("mousedown", handleClickOutside, true);
    document.addEventListener("click", handleClickOutside, true);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside, true);
      document.removeEventListener("click", handleClickOutside, true);
    };
  }, [text, onSave]);

  return (
    <textarea
      ref={textareaRef}
      placeholder="Enter text..."
      style={{
        position: "absolute",
        left: style.left,
        top: style.top,
        width: dimensions.width,
        height: dimensions.height,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        fontFamily: style.fontFamily,
        fontStyle: style.fontStyle,
        textDecoration: style.textDecoration,
        color: style.color,
        backgroundColor: item.background?.enabled
          ? item.background.color
          : "transparent",
        textShadow: style.textShadow,
        padding: style.padding,
        borderRadius: style.borderRadius,
        lineHeight: "1.2",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        whiteSpace: "pre-wrap",
        wordWrap: "break-word",
        textAlign: style.textAlign,
        border: "2px solid #89FF14",
        outline: "none",
        resize: "none",
        zIndex: 1000,
        overflow: "hidden",
        transform: style.transform,
        transformOrigin: style.transformOrigin,
        // Add these properties to prevent flicker
        transition: "none",
        // willChange: "width, height ",
      }}
      value={text}
      onBlur={handleBlur}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
    />
  );
};
