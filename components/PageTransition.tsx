"use client";

import { ReactNode } from "react";
import { useTransitionRouter } from "next-view-transitions";

interface PageTransitionProps {
  children: ReactNode;
  href: string;
  className?: string;
  direction?: "up" | "down" | "left" | "right";
  duration?: number;
}

/**
 * A reusable component for page transitions
 */
export function PageTransition({
  children,
  href,
  className = "",
  direction = "up",
  duration = 1500,
}: PageTransitionProps) {
  const router = useTransitionRouter();

  const getTransformValue = (dir: string) => {
    switch (dir) {
      case "up":
        return "translateY(-35%)";
      case "down":
        return "translateY(35%)";
      case "left":
        return "translateX(-35%)";
      case "right":
        return "translateX(35%)";
      default:
        return "translateY(-35%)";
    }
  };

  const getClipPathValue = (dir: string) => {
    switch (dir) {
      case "up":
        return [
          "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)",
          "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
        ];
      case "down":
        return [
          "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)",
          "polygon(0% 100%, 100% 100%, 100% 0%, 0% 0%)",
        ];
      case "left":
        return [
          "polygon(100% 0%, 100% 100%, 100% 100%, 100% 0%)",
          "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
        ];
      case "right":
        return [
          "polygon(0% 0%, 0% 100%, 0% 100%, 0% 0%)",
          "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
        ];
      default:
        return [
          "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)",
          "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
        ];
    }
  };

  const handleTransition = () => {
    const [startClipPath, endClipPath] = getClipPathValue(direction);

    // Old page animation (fade out)
    document.documentElement.animate(
      [
        {
          opacity: 1,
          transform: "translateY(0)",
          backgroundColor: "#141414",
        },
        {
          opacity: 0.1,
          transform: getTransformValue(direction),
          backgroundColor: "#141414",
        },
      ],
      {
        duration,
        easing: "cubic-bezier(0.87, 0, 0.13, 1)",
        fill: "forwards",
        pseudoElement: "::view-transition-old(root)",
      },
    );

    // New page animation (slide in)
    document.documentElement.animate(
      [
        {
          clipPath: startClipPath,
          backgroundColor: "#141414",
        },
        {
          clipPath: endClipPath,
          backgroundColor: "#141414",
        },
      ],
      {
        duration,
        easing: "cubic-bezier(0.87, 0, 0.13, 1)",
        fill: "forwards",
        pseudoElement: "::view-transition-new(root)",
      },
    );
  };

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    router.push(href, {
      onTransitionReady: handleTransition,
    });
  };

  return (
    <a className={className} href={href} onClick={handleClick}>
      {children}
    </a>
  );
}
