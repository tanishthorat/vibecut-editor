import React, { useRef, useCallback } from "react";
import { Button } from "@heroui/button";
import { Plus, Loader2 } from "lucide-react";

import { MediaMenuType } from "./MediaPropertiesPanel";
import { ContentPreview } from "./ContentPreview";

import { cn } from "@/utils/cn";
import { useAppSelector } from "@/store";
import { useFileUpload } from "@/hooks/useFileUpload";

interface MediaContentProps {
  className?: string;
  delay?: number;
  contentType: MediaMenuType;
}

export const MediaContent: React.FC<MediaContentProps> = ({
  className = "grid grid-cols-2 gap-4",
  delay = 0.2,
  contentType,
}) => {
  const uploadedMedia = useAppSelector((state) => state.media.uploadedMedia);
  const fileInputRef = useRef<HTMLInputElement>(null);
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

    // Return uploaded content with mapped items
    return uploadedOfType.map((media) => ({
      id: media.id,
      src: media.url,
      title: media.name,
      ...(media.type === "audio" && { artist: "Uploaded" }),
    }));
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
      <div className={cn("pb-16")}>
        {/* Content Grid */}
        {content.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center h-48 text-gray-500 border-2 border-dashed border-gray-700 rounded-lg cursor-pointer hover:border-gray-600 hover:bg-gray-900/30 transition-all"
            role={canUpload ? "button" : undefined}
            tabIndex={canUpload ? 0 : undefined}
            onClick={canUpload ? triggerFileInput : undefined}
            onKeyDown={
              canUpload
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      triggerFileInput();
                    }
                  }
                : undefined
            }
          >
            <p className="text-center text-lg mb-2">{getEmptyStateMessage()}</p>
            {canUpload && (
              <p className="text-center text-sm text-gray-600">
                Click here or the upload button above to add {contentType}s to
                your project
              </p>
            )}
          </div>
        ) : (
          <div
            className={cn(
              "pb-16",
              contentType !== "audio" && className,
              contentType === "audio" && "space-y-3",
            )}
          >
            {content.map((item, index) => (
              <ContentPreview
                key={item.id}
                delay={delay}
                index={index}
                src={item.src}
                title={item.title}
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
