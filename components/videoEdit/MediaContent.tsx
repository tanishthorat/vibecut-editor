import React from "react";

import { MediaMenuType } from "./MediaPropertiesPanel";
import { ContentPreview } from "./ContentPreview";

import { cn } from "@/utils/cn";
import { useAppSelector } from "@/store";

interface VideoData {
  id: string;
  src: string;
  title: string;
}

interface AudioData {
  id: string;
  src: string;
  title: string;
  artist?: string;
}

interface ImageData {
  id: string;
  src: string;
  title: string;
}

interface MediaContentProps {
  className?: string;
  delay?: number;
  contentType: MediaMenuType;
}

// Static fallback content - Dummy data from public sources
const DUMMY_VIDEOS: VideoData[] = [
  {
    id: "dummy-video-1",
    src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    title: "Big Buck Bunny - Sample Video 1",
  },
  {
    id: "dummy-video-2",
    src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    title: "Elephants Dream - Sample Video 2",
  },
  {
    id: "dummy-video-3",
    src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    title: "For Bigger Blazes - Sample Video 3",
  },
  {
    id: "dummy-video-4",
    src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    title: "For Bigger Escapes - Sample Video 4",
  },
  {
    id: "dummy-video-5",
    src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    title: "Sintel - Sample Video 5",
  },
  {
    id: "dummy-video-6",
    src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    title: "Tears of Steel - Sample Video 6",
  },
];

const DUMMY_IMAGES: ImageData[] = [
  {
    id: "dummy-image-1",
    src: "https://picsum.photos/800/600?random=1",
    title: "Sample Image 1",
  },
  {
    id: "dummy-image-2",
    src: "https://picsum.photos/800/600?random=2",
    title: "Sample Image 2",
  },
  {
    id: "dummy-image-3",
    src: "https://picsum.photos/800/600?random=3",
    title: "Sample Image 3",
  },
  {
    id: "dummy-image-4",
    src: "https://picsum.photos/800/600?random=4",
    title: "Sample Image 4",
  },
  {
    id: "dummy-image-5",
    src: "https://picsum.photos/800/600?random=5",
    title: "Sample Image 5",
  },
  {
    id: "dummy-image-6",
    src: "https://picsum.photos/800/600?random=6",
    title: "Sample Image 6",
  },
  {
    id: "dummy-image-7",
    src: "https://picsum.photos/800/600?random=7",
    title: "Sample Image 7",
  },
  {
    id: "dummy-image-8",
    src: "https://picsum.photos/800/600?random=8",
    title: "Sample Image 8",
  },
];

const DUMMY_AUDIO: AudioData[] = [
  {
    id: "dummy-audio-1",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    title: "Background Music 1",
    artist: "SoundHelix",
  },
  {
    id: "dummy-audio-2",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    title: "Background Music 2",
    artist: "SoundHelix",
  },
  {
    id: "dummy-audio-3",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    title: "Background Music 3",
    artist: "SoundHelix",
  },
  {
    id: "dummy-audio-4",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    title: "Voiceover Track 1",
    artist: "Sample Audio",
  },
  {
    id: "dummy-audio-5",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    title: "Voiceover Track 2",
    artist: "Sample Audio",
  },
];

export const MediaContent: React.FC<MediaContentProps> = ({
  className = "grid grid-cols-1 gap-4",
  delay = 0.2,
  contentType,
}) => {
  const uploadedMedia = useAppSelector((state) => state.media.uploadedMedia);

  const getContent = () => {
    // Get uploaded media of the requested type
    const uploadedOfType = uploadedMedia.filter(
      (item) => item.type === contentType,
    );

    // If we have uploaded media, return it with mapped items
    if (uploadedOfType.length > 0) {
      return uploadedOfType.map((media) => ({
        id: media.id,
        src: media.url,
        title: media.name,
        ...(media.type === "audio" && { artist: "Uploaded" }),
      }));
    }

    // Otherwise return dummy content
    switch (contentType) {
      case "video":
        return DUMMY_VIDEOS;
      case "audio":
        return DUMMY_AUDIO;
      case "image":
        return DUMMY_IMAGES;
      default:
        return [];
    }
  };

  const getDisplayTitle = (item: VideoData | AudioData | ImageData): string => {
    return item.title;
  };

  const getEmptyStateMessage = (): string => {
    switch (contentType) {
      case "video":
        return "No videos available";
      case "audio":
        return "No audio available";
      case "image":
        return "No images available";
      case "sticker":
        return "Coming soon";
      default:
        return "No content available";
    }
  };

  const content = getContent();

  if (content.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-500">
        <p className="text-center">{getEmptyStateMessage()}</p>
      </div>
    );
  }

  return (
    <div className={cn("pb-16", className)}>
      {content.map((item, index) => (
        <ContentPreview
          key={item.id}
          delay={delay}
          index={index}
          src={item.src}
          title={getDisplayTitle(item)}
          variant={contentType}
        />
      ))}
    </div>
  );
};
