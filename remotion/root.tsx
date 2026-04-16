import React from "react";
import { Composition } from "remotion";
import { MyComposition } from "./composition";
import { useAppSelector } from "@/store/slices/editingSlice";

export const RemotionRoot: React.FC = () => {
  // Get the current tracks and canvas properties from Redux state
  const { tracks, canvasProperties, compositionDurationInFrames, currentTool } =
    useAppSelector((state) => state.editing);

  // Calculate actual duration based on tracks if they exist
  const actualDuration = React.useMemo(() => {
    if (tracks.length === 0) return 60; // Default duration if no tracks

    let maxEndFrame = 0;
    tracks.forEach((track) => {
      track.items.forEach((item) => {
        const endFrame = item.from + item.durationInFrames;
        if (endFrame > maxEndFrame) {
          maxEndFrame = endFrame;
        }
      });
    });

    return Math.max(maxEndFrame, 60); // Minimum 60 frames (2 seconds at 30fps)
  }, [tracks]);

  return (
    <>
      <Composition
        id="Main"
        component={MyComposition}
        durationInFrames={actualDuration}
        fps={30}
        width={canvasProperties.width}
        height={canvasProperties.height}
        defaultProps={{
          tracks: tracks,
          currentTool: currentTool,
        }}
      />
    </>
  );
};
