"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";

import { cn } from "@/utils/cn";

interface FloatingScrollbarProps {
  targetRef: React.RefObject<HTMLElement | null>;
  siblingRef?: React.RefObject<HTMLElement | null>;
  orientation?: "horizontal" | "vertical";
  className?: string;
  position?: {
    top?: number | string;
    bottom?: number | string;
    left?: number | string;
    right?: number | string;
  };
  size?: "sm" | "md" | "lg";
  alwaysVisible?: boolean;
  autoHide?: boolean;
  autoHideDelay?: number;
  zoomLevel?: number;
  timelineWidth?: number;
  minScrollThreshold?: number; // Add minimum scroll threshold
}

export function FloatingScrollbar({
  targetRef,
  siblingRef,
  orientation = "horizontal",
  className,
  position = { top: 8, right: 8 },
  size = "md",
  alwaysVisible = false,
  autoHide = false,
  autoHideDelay = 2000,
  zoomLevel,
  timelineWidth,
  minScrollThreshold = 50, // Minimum 50px of scrollable space to show scrollbar
}: FloatingScrollbarProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [scrollPercentage, setScrollPercentage] = useState(0);
  const [scrollbarSize, setScrollbarSize] = useState(0);
  const [canScroll, setCanScroll] = useState(false);
  const [isVisible, setIsVisible] = useState(false); // Start with false
  const [containerDimensions, setContainerDimensions] = useState({
    width: 0,
    height: 0,
  });
  const scrollbarRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Size configurations
  const sizeConfig = {
    sm: {
      track: orientation === "horizontal" ? "h-2" : "w-2",
      thumb: "rounded-full",
      container: orientation === "horizontal" ? "h-3" : "w-3",
    },
    md: {
      track: orientation === "horizontal" ? "h-3" : "w-3",
      thumb: "rounded-full",
      container: orientation === "horizontal" ? "h-4" : "w-4",
    },
    lg: {
      track: orientation === "horizontal" ? "h-4" : "w-4",
      thumb: "rounded-lg",
      container: orientation === "horizontal" ? "h-5" : "w-5",
    },
  };

  // Helper function to sync scroll between target and sibling
  const syncScrollToSibling = useCallback(
    (scrollValue: number) => {
      if (siblingRef?.current) {
        if (orientation === "horizontal") {
          siblingRef.current.scrollLeft = scrollValue;
        } else {
          siblingRef.current.scrollTop = scrollValue;
        }
      }
    },
    [siblingRef, orientation],
  );

  // Auto-hide functionality
  const showScrollbar = useCallback(() => {
    if (autoHide && canScroll) {
      setIsVisible(true);
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
      hideTimeoutRef.current = setTimeout(() => {
        if (!isDragging) {
          setIsVisible(false);
        }
      }, autoHideDelay);
    }
  }, [autoHide, autoHideDelay, isDragging, canScroll]);

  // Update container dimensions
  const updateContainerDimensions = useCallback(() => {
    if (!targetRef.current) return;

    const element = targetRef.current;
    const rect = element.getBoundingClientRect();

    setContainerDimensions({
      width: rect.width,
      height: rect.height,
    });
  }, [targetRef]);

  // Update scrollbar state with minimum threshold
  const updateScrollbar = useCallback(() => {
    if (!targetRef.current) return;

    const element = targetRef.current;
    let canScrollActually = false;
    let scrollableSpace = 0;

    if (orientation === "horizontal") {
      const scrollLeft = element.scrollLeft;
      const scrollWidth = element.scrollWidth;
      const clientWidth = element.clientWidth;

      // Calculate actual scrollable space
      scrollableSpace = scrollWidth - clientWidth;

      // Check if scrollable space is above minimum threshold
      canScrollActually = scrollableSpace >= minScrollThreshold;

      if (canScrollActually) {
        const percentage = scrollLeft / scrollableSpace;

        setScrollPercentage(Math.max(0, Math.min(1, percentage)));
        setScrollbarSize(Math.max(0.1, Math.min(1, clientWidth / scrollWidth)));
      } else {
        setScrollPercentage(0);
        setScrollbarSize(1);
      }
    } else {
      const scrollTop = element.scrollTop;
      const scrollHeight = element.scrollHeight;
      const clientHeight = element.clientHeight;

      // Calculate actual scrollable space
      scrollableSpace = scrollHeight - clientHeight;

      // Check if scrollable space is above minimum threshold
      canScrollActually = scrollableSpace >= minScrollThreshold;

      if (canScrollActually) {
        const percentage = scrollTop / scrollableSpace;

        setScrollPercentage(Math.max(0, Math.min(1, percentage)));
        setScrollbarSize(
          Math.max(0.1, Math.min(1, clientHeight / scrollHeight)),
        );
      } else {
        setScrollPercentage(0);
        setScrollbarSize(1);
      }
    }

    setCanScroll(canScrollActually);

    // Update visibility based on scroll capability and alwaysVisible
    if (canScrollActually && alwaysVisible) {
      setIsVisible(true);
    } else if (!canScrollActually) {
      setIsVisible(false);
    }

    // Update dimensions whenever scrollbar updates
    updateContainerDimensions();
  }, [
    targetRef,
    orientation,
    updateContainerDimensions,
    minScrollThreshold,
    alwaysVisible,
  ]);

  // Handle scroll events
  useEffect(() => {
    const element = targetRef.current;

    if (!element) return;

    const handleScroll = () => {
      updateScrollbar();
      if (autoHide && canScroll) {
        showScrollbar();
      }
    };

    const handleMouseEnter = () => {
      if (autoHide && canScroll) {
        showScrollbar();
      }
    };

    element.addEventListener("scroll", handleScroll, { passive: true });
    element.addEventListener("mouseenter", handleMouseEnter);

    // Initial update
    updateScrollbar();

    return () => {
      element.removeEventListener("scroll", handleScroll);
      element.removeEventListener("mouseenter", handleMouseEnter);
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
    };
  }, [targetRef, updateScrollbar, autoHide, showScrollbar, canScroll]);

  // Handle resize observer
  useEffect(() => {
    if (!targetRef.current) return;

    const resizeObserver = new ResizeObserver(() => {
      updateScrollbar();
    });

    resizeObserver.observe(targetRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, [targetRef, updateScrollbar]);

  // Update scrollbar when zoom level or timeline width changes
  useEffect(() => {
    // Add a small delay to allow DOM updates to complete
    if (zoomLevel && zoomLevel <= 1) {
      setScrollPercentage(0);
    }
    const timeoutId = setTimeout(() => {
      updateScrollbar();
    }, 100); // Increased delay for better accuracy

    return () => clearTimeout(timeoutId);
  }, [zoomLevel, timelineWidth, updateScrollbar]);

  // Handle thumb dragging with sibling sync
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!canScroll) return; // Don't allow dragging if can't scroll

      e.preventDefault();
      setIsDragging(true);

      const scrollbarElement = scrollbarRef.current;

      if (!scrollbarElement || !targetRef.current) return;

      const scrollbarRect = scrollbarElement.getBoundingClientRect();
      const scrollbarLength =
        orientation === "horizontal"
          ? scrollbarRect.width
          : scrollbarRect.height;

      const handleMouseMove = (e: MouseEvent) => {
        const currentPos = orientation === "horizontal" ? e.clientX : e.clientY;
        const scrollbarStart =
          orientation === "horizontal" ? scrollbarRect.left : scrollbarRect.top;

        const relativePos = currentPos - scrollbarStart;
        const percentage = Math.max(
          0,
          Math.min(1, relativePos / scrollbarLength),
        );

        const element = targetRef.current!;

        if (orientation === "horizontal") {
          const maxScroll = element.scrollWidth - element.clientWidth;
          const newScrollLeft = percentage * maxScroll;

          element.scrollLeft = newScrollLeft;
          syncScrollToSibling(newScrollLeft);
        } else {
          const maxScroll = element.scrollHeight - element.clientHeight;
          const newScrollTop = percentage * maxScroll;

          element.scrollTop = newScrollTop;
          syncScrollToSibling(newScrollTop);
        }
      };

      const handleMouseUp = () => {
        setIsDragging(false);
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);

        if (autoHide && canScroll) {
          showScrollbar();
        }
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    },
    [
      orientation,
      targetRef,
      autoHide,
      showScrollbar,
      syncScrollToSibling,
      canScroll,
    ],
  );

  // Handle track clicks with sibling sync
  const handleTrackClick = useCallback(
    (e: React.MouseEvent) => {
      if (!scrollbarRef.current || !targetRef.current || !canScroll) return;

      const scrollbarRect = scrollbarRef.current.getBoundingClientRect();
      const clickPos = orientation === "horizontal" ? e.clientX : e.clientY;
      const scrollbarStart =
        orientation === "horizontal" ? scrollbarRect.left : scrollbarRect.top;
      const scrollbarLength =
        orientation === "horizontal"
          ? scrollbarRect.width
          : scrollbarRect.height;

      const relativePos = clickPos - scrollbarStart;
      const percentage = Math.max(
        0,
        Math.min(1, relativePos / scrollbarLength),
      );

      const element = targetRef.current;

      if (orientation === "horizontal") {
        const maxScroll = element.scrollWidth - element.clientWidth;
        const newScrollLeft = percentage * maxScroll;

        element.scrollLeft = newScrollLeft;
        syncScrollToSibling(newScrollLeft);
      } else {
        const maxScroll = element.scrollHeight - element.clientHeight;
        const newScrollTop = percentage * maxScroll;

        element.scrollTop = newScrollTop;
        syncScrollToSibling(newScrollTop);
      }
    },
    [orientation, targetRef, syncScrollToSibling, canScroll],
  );

  // Add keyboard support with sibling sync
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!targetRef.current || !canScroll) return;

      const element = targetRef.current;
      const step = 0.1; // 10% step for keyboard navigation

      switch (e.key) {
        case "ArrowLeft":
        case "ArrowUp":
          e.preventDefault();
          if (orientation === "horizontal") {
            const maxScroll = element.scrollWidth - element.clientWidth;
            const newScrollLeft = Math.max(
              0,
              element.scrollLeft - maxScroll * step,
            );

            element.scrollLeft = newScrollLeft;
            syncScrollToSibling(newScrollLeft);
          } else {
            const maxScroll = element.scrollHeight - element.clientHeight;
            const newScrollTop = Math.max(
              0,
              element.scrollTop - maxScroll * step,
            );

            element.scrollTop = newScrollTop;
            syncScrollToSibling(newScrollTop);
          }
          break;

        case "ArrowRight":
        case "ArrowDown":
          e.preventDefault();
          if (orientation === "horizontal") {
            const maxScroll = element.scrollWidth - element.clientWidth;
            const newScrollLeft = Math.min(
              maxScroll,
              element.scrollLeft + maxScroll * step,
            );

            element.scrollLeft = newScrollLeft;
            syncScrollToSibling(newScrollLeft);
          } else {
            const maxScroll = element.scrollHeight - element.clientHeight;
            const newScrollTop = Math.min(
              maxScroll,
              element.scrollTop + maxScroll * step,
            );

            element.scrollTop = newScrollTop;
            syncScrollToSibling(newScrollTop);
          }
          break;

        case "Home":
          e.preventDefault();
          if (orientation === "horizontal") {
            element.scrollLeft = 0;
            syncScrollToSibling(0);
          } else {
            element.scrollTop = 0;
            syncScrollToSibling(0);
          }
          break;

        case "End":
          e.preventDefault();
          if (orientation === "horizontal") {
            const maxScrollLeft = element.scrollWidth - element.clientWidth;

            element.scrollLeft = maxScrollLeft;
            syncScrollToSibling(maxScrollLeft);
          } else {
            const maxScrollTop = element.scrollHeight - element.clientHeight;

            element.scrollTop = maxScrollTop;
            syncScrollToSibling(maxScrollTop);
          }
          break;
      }
    },
    [orientation, targetRef, syncScrollToSibling, canScroll],
  );

  // Handle thumb keyboard events
  const handleThumbKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (scrollbarRef.current && canScroll) {
          scrollbarRef.current.focus();
        }
      }
    },
    [canScroll],
  );

  // Don't render if can't scroll or not visible
  if (!canScroll || !isVisible) return null;

  const thumbPosition = scrollPercentage * (100 - scrollbarSize * 100);
  const thumbSize = Math.max(scrollbarSize * 100, 10); // Minimum 10% size

  // Calculate dynamic width/height based on container dimensions
  const dynamicSize =
    orientation === "horizontal"
      ? { width: `${containerDimensions.width}px` }
      : { height: `${containerDimensions.height}px` };

  return (
    <div
      className={cn(
        "fixed z-50 bg-black/20 backdrop-blur-sm rounded-full transition-opacity duration-200",
        orientation === "horizontal" ? "cursor-default" : "cursor-default",
        isDragging && "opacity-100",
        !isDragging && "opacity-70 hover:opacity-100",
        sizeConfig[size].container,
        className,
      )}
      style={{
        top: position.top,
        bottom: position.bottom,
        left: position.left,
        right: position.right,
        ...dynamicSize,
        ...position,
      }}
      onMouseEnter={() => autoHide && showScrollbar()}
    >
      <div
        ref={scrollbarRef}
        aria-controls={
          targetRef.current ? targetRef.current.id || undefined : undefined
        }
        aria-label={`${orientation} scrollbar`}
        aria-orientation={orientation}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={Math.round(scrollPercentage * 100)}
        className={cn(
          "relative bg-white/10 rounded-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50",
          sizeConfig[size].track,
          orientation === "horizontal" ? "w-full" : "h-full",
        )}
        role="scrollbar"
        tabIndex={0}
        onClick={handleTrackClick}
        onKeyDown={handleKeyDown}
      >
        <div
          ref={thumbRef}
          aria-label={`Drag to scroll ${orientation}ly`}
          className={cn(
            "absolute bg-white/60 hover:bg-white/80 transition-colors cursor-grab active:cursor-grabbing focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-75",
            sizeConfig[size].thumb,
            sizeConfig[size].track,
            isDragging && "bg-white/90 cursor-grabbing",
          )}
          role="button"
          style={
            orientation === "horizontal"
              ? {
                  left: `${thumbPosition}%`,
                  width: `${thumbSize}%`,
                }
              : {
                  top: `${thumbPosition}%`,
                  height: `${thumbSize}%`,
                }
          }
          tabIndex={0}
          onKeyDown={handleThumbKeyDown}
          onMouseDown={handleMouseDown}
        />
      </div>
    </div>
  );
}
