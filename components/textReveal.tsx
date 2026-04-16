"use client";

import React, { useRef, Children, isValidElement, useMemo } from "react";
import { useScroll, useMotionValueEvent } from "framer-motion";

interface HighlightRule {
  start: number;
  end: number;
  className: string;
}

interface TextRevealProps {
  text?: string;
  children?: React.ReactNode;
  splitBy?: "char" | "word";
  className?: string;
  highlights?: HighlightRule[]; // New prop for highlights
}

const TextReveal: React.FC<TextRevealProps> = ({
  text,
  children,
  splitBy = "word",
  className = "",
  highlights = [],
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = React.useState(0);

  // Set up scroll-linked animation at the top level
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "60% center"],
  });

  // Update state when scroll progress changes
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setScrollProgress(latest);
  });

  // Helper function to get highlight class for an index
  const getHighlightClass = (index: number): string => {
    const matchingHighlight = highlights.find(
      (highlight) => index >= highlight.start && index <= highlight.end,
    );

    return matchingHighlight ? matchingHighlight.className : "";
  };

  // Split text content into array based on splitBy prop
  const contentArray = useMemo(() => {
    if (text && !children) {
      return splitBy === "word"
        ? text.split(/(\s+)/) // Preserve whitespace
        : text.split("");
    }

    return [];
  }, [text, children, splitBy]);

  // Calculate how many items should be visible
  const textLength = text
    ? contentArray.length
    : Children.count(children || []);
  const visibleCount = Math.ceil(scrollProgress * textLength);

  return (
    <div
      ref={containerRef}
      className={`whitespace-pre-wrap leading-relaxed text-center sm:text-left ${className}`}
    >
      {text && (
        <div>
          {contentArray.map((item, i) => (
            <span
              key={i}
              className={`transition-opacity duration-300 ${
                item.trim() === "" ? "" : "inline-block"
              } ${getHighlightClass(i)}`}
              style={{
                opacity: i < visibleCount ? 1 : 0.1,
              }}
            >
              {item}
            </span>
          ))}
        </div>
      )}

      {!text && children && (
        <div className="flex flex-wrap gap-2">
          {Children.map(children, (child, i) => {
            if (!isValidElement(child)) return null;

            return (
              <div
                key={i}
                className={`transition-opacity duration-500 ${getHighlightClass(i)}`}
                style={{
                  opacity: i < visibleCount ? 1 : 0.1,
                }}
              >
                {child}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TextReveal;
