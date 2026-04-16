import type { Item } from "@/types/remotionType";

import React from "react";
import {
  Sequence,
  OffthreadVideo,
  interpolate,
  useCurrentFrame,
  Audio,
  AbsoluteFill,
  Img,
} from "remotion";

import {
  isTextItem,
  isVideoItem,
  isSolidItem,
  isImageItem,
  isAudioItem,
} from "@/types/remotionType";

export const Layer: React.FC<{
  item: Item;
  isTextEditing?: boolean;
  selectedItem?: string | null;
  changeItem?: (id: string, updater: (item: Item) => Item) => void;
}> = ({ item, isTextEditing, selectedItem, changeItem }) => {
  const frame = useCurrentFrame();
  const relativeFrame = frame - item.from;

  const rotation = item.rotation || 0;
  const flipHorizontal = item.flip?.flipHorizontal ? -1 : 1;
  const flipVertical = item.flip?.flipVertical ? -1 : 1;
  const transformString = `rotate(${rotation}deg) scaleX(${flipHorizontal}) scaleY(${flipVertical})`;

  // Calculate height including background padding (only for text items)
  let fontSize = 16;
  let backgroundPadding = 0;
  let paddingPx = 0;
  let heightWithPadding = item.height || 100;

  if (isTextItem(item)) {
    fontSize = item.fontSize || 16;
    backgroundPadding = item.background?.enabled
      ? item.background?.padding || 0
      : 0;
    paddingPx = (backgroundPadding / 100) * fontSize;
    const baseHeight = item.height || 100;

    heightWithPadding = baseHeight + paddingPx * 2;
  }

  let opacity = item.opacity || 1;
  let audioVolume = 1;

  if (isAudioItem(item) || isVideoItem(item)) {
    audioVolume = item.volume ?? 1;
  }

  // Apply fade effects for video items
  if (isVideoItem(item) && item.fadeInOut?.enabled) {
    // Apply fade in effect
    if (
      item.fadeInOut.fadeInDuration > 0 &&
      relativeFrame >= 0 &&
      relativeFrame < item.fadeInOut.fadeInDuration
    ) {
      const fadeInOpacity = interpolate(
        relativeFrame,
        [0, item.fadeInOut.fadeInDuration],
        [0, 1],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      );

      opacity *= fadeInOpacity;
    }

    // Apply fade out effect
    if (item.fadeInOut.fadeOutDuration > 0) {
      const fadeOutStart =
        item.durationInFrames - item.fadeInOut.fadeOutDuration;

      if (
        relativeFrame >= fadeOutStart &&
        relativeFrame < item.durationInFrames
      ) {
        const fadeOutOpacity = interpolate(
          relativeFrame,
          [fadeOutStart, item.durationInFrames],
          [1, 0],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        );

        opacity *= fadeOutOpacity;
      }
    }
  }

  // fade effects for audio items (volume-based)
  if (isAudioItem(item) && item.fadeInOut?.enabled) {
    if (
      item.fadeInOut.fadeInDuration > 0 &&
      relativeFrame >= 0 &&
      relativeFrame < item.fadeInOut.fadeInDuration
    ) {
      const fadeInVolume = interpolate(
        relativeFrame,
        [0, item.fadeInOut.fadeInDuration],
        [0, 1],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      );

      audioVolume *= fadeInVolume;
    }

    // Apply fade out effect for audio volume
    if (item.fadeInOut.fadeOutDuration > 0) {
      const fadeOutStart =
        item.durationInFrames - item.fadeInOut.fadeOutDuration;

      if (
        relativeFrame >= fadeOutStart &&
        relativeFrame < item.durationInFrames
      ) {
        const fadeOutVolume = interpolate(
          relativeFrame,
          [fadeOutStart, item.durationInFrames],
          [1, 0],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        );

        audioVolume *= fadeOutVolume;
      }
    }
  }

  const style: React.CSSProperties = {
    position: "absolute",
    left: item.left || 0,
    top: item.top || 0,
    width: item.width || 200,
    height: heightWithPadding,
    whiteSpace: "pre-wrap",
    wordWrap: "break-word",
    overflow: "visible",
    lineHeight: "1.2",
    boxSizing: "border-box",
    opacity: opacity,
    transform: transformString,
    transformOrigin: "center center",
  };

  // Apply text-specific styles
  if (isTextItem(item)) {
    style.color = item.color;
    style.fontSize = fontSize;
    style.fontWeight = item.fontWeight || "normal";
    style.textAlign = item.textAlign;
    style.fontFamily = item.fontFamily || "Arial, sans-serif";
    style.fontStyle = item.fontStyle || "normal";
    style.textDecoration = item.textDecoration || "none";
    style.textShadow = item.textShadow || "none";
    style.letterSpacing = item.letterSpacing || 0;
    style.lineHeight = item.lineHeight || "1.2";
  }

  // Apply video cropping if cropSettings exist
  if (isVideoItem(item) && item.cropSettings) {
    const { left, right, top, bottom } = item.cropSettings;

    style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px)`;
  }

  // Apply background styles for text items
  if (isTextItem(item)) {
    if (item.background?.enabled && item.background.color) {
      style.backgroundColor = item.background.color;
      if (paddingPx > 0) {
        style.padding = `${paddingPx}px`;
      }
      const cornerRadius = item.background.cornerRadius || 0;

      if (cornerRadius > 0) {
        const cornerRadiusPx = (cornerRadius / 100) * fontSize;

        style.borderRadius = `${cornerRadiusPx}px`;
      }
    } else {
      style.backgroundColor = "transparent";
    }
  }

  // Apply solid color for solid items
  if (isSolidItem(item)) {
    style.backgroundColor = item.backgroundColor;
    style.borderRadius = item.borderRadius || 0;
  }

  const renderContent = () => {
    if (isTextItem(item)) {
      if (isTextEditing && selectedItem === item.id) {
        return null;
      }

      return <div style={style}>{item.text}</div>;
    }

    if (isVideoItem(item) && item.src) {
      // Calculate video trimming using Remotion's negative from pattern
      const videoStartFrame = item.videoStartFrame || 0;
      const videoEndFrame = item.videoEndFrame || item.durationInFrames;

      // Calculate how much to trim from the beginning (negative from value)
      const trimFromStart = -videoStartFrame;

      // Calculate the actual duration to show
      const actualDuration = Math.min(
        videoEndFrame - videoStartFrame,
        item.durationInFrames,
      );

      // Video-specific styles
      const videoStyle: React.CSSProperties = {
        width: "100%",
        height: "100%",
        objectFit: "contain", // TO MAINTAIN ASPECT RATIO
      };

      return (
        <div style={style}>
          <Sequence durationInFrames={item.durationInFrames}>
            <Sequence from={trimFromStart} layout="none">
              <OffthreadVideo
                playbackRate={item.playbackRate || 1}
                src={item.src}
                style={videoStyle}
                volume={item.volume}
              />
            </Sequence>
          </Sequence>
        </div>
      );
    }

    if (isSolidItem(item)) {
      return <div style={style} />;
    }

    if (isImageItem(item)) {
      const ImageStyle = {
        width: "100%",
        height: "100%",
        // objectFit: "cover",
      };

      return (
        <AbsoluteFill style={style}>
          <Img src={item.src} style={ImageStyle} />
        </AbsoluteFill>
      );
    }

    if (isAudioItem(item)) {
      return (
        <AbsoluteFill>
          <Audio
            playbackRate={item.playbackRate || 1}
            src={item.src}
            volume={audioVolume}
          />
        </AbsoluteFill>
      );
    }

    return null;
  };

  return (
    <Sequence
      durationInFrames={item.durationInFrames}
      from={item.from}
      layout="none"
    >
      {renderContent()}
    </Sequence>
  );
};
