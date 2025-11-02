import React, { useRef, useState, useCallback } from "react";
import { Button } from "@heroui/button";
import { Plus, Loader2 } from "lucide-react";

import { MediaMenuType } from "./MediaPropertiesPanel";
import { ContentPreview } from "./ContentPreview";

import { cn } from "@/utils/cn";
import { useAppSelector } from "@/store";
import { useFileUpload } from "@/hooks/useFileUpload";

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
  className = "grid grid-cols-2 gap-4",
  delay = 0.2,
  contentType,
}) => {
  const uploadedMedia = useAppSelector((state) => state.media.uploadedMedia);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const { isUploading, error, uploadFile, clearError } = useFileUpload();

  // File upload handlers
  const handleFileSelect = useCallback(
    async (files: FileList | File[]) => {
      if (!contentType || contentType === "sticker") return;

      const fileArray = Array.from(files);
      const validMimeTypes: Record<"image" | "video" | "audio", string[]> = {
        image: ["image/jpeg", "image/png", "image/gif", "image/webp"],
        video: ["video/mp4", "video/webm", "video/quicktime"],
        audio: ["audio/mpeg", "audio/wav", "audio/ogg", "audio/webm"],
      };

      const validFiles = fileArray.filter((file) => {
        return validMimeTypes[contentType]?.includes(file.type);
      });

      for (const file of validFiles) {
        await uploadFile(file, contentType);
      }
    },
    [contentType, uploadFile],
  );

  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;

      if (files) {
        handleFileSelect(files);
      }
      // Reset input
      event.target.value = "";
    },
    [handleFileSelect],
  );

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setIsDragOver(false);

      const files = event.dataTransfer.files;

      if (files) {
        handleFileSelect(files);
      }
    },
    [handleFileSelect],
  );

  const triggerFileInput = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const getAcceptedFileTypes = (): string => {
    switch (contentType) {
      case "image":
        return ".jpg,.jpeg,.png,.gif,.webp";
      case "video":
        return ".mp4,.webm,.mov";
      case "audio":
        return ".mp3,.wav,.ogg,.webm";
      default:
        return "*/*";
    }
  };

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

  // Don't show upload for stickers (not supported yet)
  const canUpload = contentType && contentType !== "sticker";

  return (
    <div className="relative">
      {/* Upload Area */}
      {canUpload && (
        <div className="mb-4">
          <input
            ref={fileInputRef}
            multiple
            accept={getAcceptedFileTypes()}
            className="hidden"
            type="file"
            onChange={handleInputChange}
          />

          {/* Upload Button - Always visible */}
          <Button
            className="w-full mb-3  text-white font-medium"
            disabled={isUploading}
            startContent={
              isUploading ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <Plus size={16} />
              )
            }
            variant="ghost"
            onPress={triggerFileInput}
          >
            {isUploading ? "Uploading..." : `Upload ${contentType}`}
          </Button>

          {/* Error Message */}
          {error && (
            <div className="mt-2 p-2 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-sm">
              {error}
              <button
                className="ml-2 text-red-300 hover:text-red-200 underline"
                type="button"
                onClick={clearError}
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      )}
      <div
        className={cn("pb-16")}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {/* Content Grid */}
        {content.length === 0 && !canUpload ? (
          <div className="flex items-center justify-center h-32 text-gray-500">
            <p className="text-center">{getEmptyStateMessage()}</p>
          </div>
        ) : (
          <div
            className={cn(
              "pb-16",
              contentType !== "audio" && className,
              contentType === "audio" && "space-y-3",
            )}
          >
            {/* Show uploaded content first */}
            {uploadedMedia
              .filter((item) => item.type === contentType)
              .map((media, index) => (
                <ContentPreview
                  key={media.id}
                  delay={delay}
                  index={index}
                  src={media.url}
                  title={media.name}
                  variant={contentType}
                />
              ))}

            {/* Then show dummy content if no uploaded content */}
            {uploadedMedia.filter((item) => item.type === contentType)
              .length === 0 &&
              content.map((item, index) => (
                <ContentPreview
                  key={item.id}
                  delay={delay}
                  index={index + uploadedMedia.length}
                  src={item.src}
                  title={getDisplayTitle(item)}
                  variant={contentType}
                />
              ))}
          </div>
        )}

        {/* Drag Overlay - Shows when dragging files over the component */}
        {/* {isDragOver && canUpload && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center pointer-events-none">
            <div className="bg-neutral-900 border-2 border-dashed border-blue-500 rounded-xl p-8 text-center">
              <Upload className="mx-auto mb-4 text-blue-400" size={48} />
              <h3 className="text-xl font-semibold text-white mb-2">
                Drop files to upload
              </h3>
              <p className="text-neutral-400">
                Drop your {contentType} files here to add them to your project
              </p>
            </div>
          </div>
        )} */}
      </div>
    </div>
  );
};
