import { z } from "zod";

export const COMP_NAME = "Main";

// Define the proper schema for composition props
export const CompositionProps = z.object({
  tracks: z.array(z.any()).optional().default([]),
  currentTool: z.string().optional().default("select"),
  canvasProperties: z
    .object({
      width: z.number().default(1920),
      height: z.number().default(1080),
      durationInFrames: z.number().default(274),
      fps: z.number().default(30),
      backgroundColor: z.string().default("#222326"),
    })
    .optional(),
  DURATION_IN_FRAMES: z.number().optional(),
});

export const defaultMyCompProps: z.infer<typeof CompositionProps> = {
  tracks: [],
  currentTool: "select",
  canvasProperties: {
    width: 1920,
    height: 1080,
    durationInFrames: 200,
    fps: 30,
    backgroundColor: "#222326",
  },
};

// Default values - these should be reasonable defaults, not hardcoded final values
export const DURATION_IN_FRAMES = 274;
export const VIDEO_WIDTH = 1920; // Changed to 1920 for better default quality
export const VIDEO_HEIGHT = 1080; // Changed to 1080 for better default quality
export const VIDEO_FPS = 30;
