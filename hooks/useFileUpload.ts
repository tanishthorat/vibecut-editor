import { useState, useCallback } from "react";

import { useAppDispatch } from "@/store";
import {
  UploadedMediaItem,
  addUploadedMedia,
  setIsLoading,
} from "@/store/slices/mediaSlice";

interface UseFileUploadReturn {
  isUploading: boolean;
  error: string | null;
  uploadFile: (
    file: File,
    fileType: "image" | "video" | "audio",
  ) => Promise<UploadedMediaItem | null>;
  clearError: () => void;
}

export const useFileUpload = (): UseFileUploadReturn => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dispatch = useAppDispatch();

  const uploadFile = useCallback(
    async (
      file: File,
      fileType: "image" | "video" | "audio",
    ): Promise<UploadedMediaItem | null> => {
      // Validate file type
      const validMimeTypes = {
        image: ["image/jpeg", "image/png", "image/gif", "image/webp"],
        video: ["video/mp4", "video/webm", "video/quicktime"],
        audio: ["audio/mpeg", "audio/wav", "audio/ogg", "audio/webm"],
      };

      if (!validMimeTypes[fileType].includes(file.type)) {
        const errorMsg = `Invalid ${fileType} type. Accepted types: ${validMimeTypes[fileType].join(", ")}`;

        setError(errorMsg);

        return null;
      }

      // Validate file size (max 100MB)
      const MAX_SIZE = 100 * 1024 * 1024;

      if (file.size > MAX_SIZE) {
        const errorMsg = `File size exceeds 100MB limit. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB`;

        setError(errorMsg);

        return null;
      }

      setIsUploading(true);
      setError(null);
      dispatch(setIsLoading(true));

      try {
        const formData = new FormData();

        formData.append("file", file);

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();

          throw new Error(errorData.error || "Upload failed");
        }

        const data = await response.json();

        const uploadedFile: UploadedMediaItem = {
          id: `${fileType}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          url: data.url,
          pathname: data.pathname,
          contentType: data.contentType,
          size: data.size,
          name: file.name,
          type: fileType,
          uploadedAt: new Date().toISOString(),
        };

        // Add to Redux store (which will also save to localStorage)
        dispatch(addUploadedMedia(uploadedFile));

        return uploadedFile;
      } catch (err: any) {
        const errorMessage = err.message || "Upload failed";

        setError(errorMessage);
        // eslint-disable-next-line no-console
        console.error("Upload error:", err);

        return null;
      } finally {
        setIsUploading(false);
        dispatch(setIsLoading(false));
      }
    },
    [dispatch],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    isUploading,
    error,
    uploadFile,
    clearError,
  };
};
