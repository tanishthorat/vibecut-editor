import { Config } from "@remotion/cli/config";
import path from "path";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setPixelFormat("yuv420p");
Config.setCodec("h264");

// Configure webpack to handle Next.js aliases
Config.overrideWebpackConfig((currentConfiguration) => {
  return {
    ...currentConfiguration,
    resolve: {
      ...currentConfiguration.resolve,
      alias: {
        ...currentConfiguration.resolve?.alias,
        "@": path.resolve("./"),
        "@/types": path.resolve("./types"),
        "@/utils": path.resolve("./utils"),
        "@/components": path.resolve("./components"),
        "@/store": path.resolve("./store"),
      },
    },
  };
});
