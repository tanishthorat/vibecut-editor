import React from "react";

import { VideoPreview } from "./VideoPreview";
import { AudioPreview } from "./AudioPreview";
import { MediaMenuType } from "./MediaPropertiesPanel";
import { ImagePreview } from "./ImagePreview";

interface ContentPreviewProps {
  src: string;
  title: string;
  index: number;
  delay?: number;
  className?: string;
  variant?: MediaMenuType;
}

export const ContentPreview: React.FC<ContentPreviewProps> = ({
  src,
  title,
  index,
  delay = 0,
  className = "",
  variant = "video",
}) => {
  if (variant === "audio") {
    return (
      <AudioPreview
        className={className}
        delay={delay}
        index={index}
        src={src}
        title={title}
      />
    );
  }

  if (variant === "image") {
    return (
      <ImagePreview
        className={className}
        delay={delay}
        index={index}
        src={src}
        title={title}
      />
    );
  }

  return (
    <VideoPreview
      className={className}
      delay={delay}
      index={index}
      src={src}
      title={title}
    />
  );
};
