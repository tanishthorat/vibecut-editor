import { useState, useEffect } from "react";
import { Tour } from "nextstepjs";

import { steps as baseTourSteps } from "@/utils/webTourSteps";

export const useDynamicTour = () => {
  const [tourSteps, setTourSteps] = useState<Tour[]>(baseTourSteps);

  useEffect(() => {
    const updateTourSteps = () => {
      const isSmallScreen = window.innerWidth <= 1355;

      const updatedSteps = baseTourSteps.map((tour) => {
        if (tour.tour === "mainTour") {
          return {
            ...tour,
            steps: tour.steps.map((step, index) => {
              // For steps 3 and 4 (index 2 and 3), change side to "top" on smaller screens
              if ((index === 2 || index === 3) && isSmallScreen) {
                return {
                  ...step,
                  side: "top" as const,
                };
              }

              return step;
            }),
          };
        } else if (tour.tour === "trailer-character-tour") {
          return {
            ...tour,
            steps: tour.steps.map((step, index) => {
              if (index === 0 && !isSmallScreen) {
                return {
                  ...step,
                  viewportID: "",
                };
              }

              return step;
            }),
          };
        } else if (tour.tour === "trailer-script-tour") {
          return {
            ...tour,
            steps: tour.steps.map((step, index) => {
              if (index === 1 && isSmallScreen) {
                return {
                  ...step,
                  viewportID: "",
                };
              }

              return step;
            }),
          };
        }

        return tour;
      });

      setTourSteps(updatedSteps);
    };

    // Initial setup
    updateTourSteps();

    // Add resize event listener
    window.addEventListener("resize", updateTourSteps);

    // Cleanup event listener
    return () => {
      window.removeEventListener("resize", updateTourSteps);
    };
  }, []);

  return tourSteps;
};
