"use client";

import { NextStep } from "nextstepjs";

import TourCard from "@/components/ui/TourCard";
import { useDynamicTour } from "@/hooks/useDynamicTour";

export const TourWrapper = ({ children }: { children: React.ReactNode }) => {
  const toursteps = useDynamicTour();

  return (
    <NextStep
      disableConsoleLogs
      cardComponent={TourCard}
      cardTransition={{
        ease: "easeInOut",
        duration: 0.4,
        stiffness: 100,
        damping: 10,
      }}
      shadowOpacity="0.9"
      shadowRgb="0, 0, 0"
      steps={toursteps}
    >
      {children}
    </NextStep>
  );
};
