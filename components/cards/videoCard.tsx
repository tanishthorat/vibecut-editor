import React, { useRef, useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Skeleton } from "@heroui/react";
import { useIntersectionObserver } from "@/hooks/useInterSection";

export default function VideoCard({
  description,
  step: _step,
  title,
  videoSources = ["/videos/Gen_AI_1.mp4"],
  posters = ["/images/scene1_preview.webp"],
  showContent = true,
  autoPlay = true,
  transitionDuration = 500,
}: {
  description: string;
  step: number;
  title: string;
  videoSources?: string[];
  posters?: string[];
  showContent?: boolean;
  autoPlay?: boolean;
  transitionDuration?: number;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Intersection observer for lazy loading
  const { hasIntersected } = useIntersectionObserver(cardRef);

  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [videosLoaded, setVideosLoaded] = useState<boolean[]>(
    new Array(videoSources.length).fill(false),
  );
  const [currentVideoError, setCurrentVideoError] = useState(false);

  // Get current video and poster
  const currentVideoSrc = videoSources[currentVideoIndex];
  const currentPoster =
    posters[currentVideoIndex] || posters[0] || "/images/scene1_preview.webp";

  // Preload next video in sequence
  const preloadNextVideo = useCallback(
    (index: number) => {
      if (index >= videoSources.length) return;

      const video = document.createElement("video");
      video.preload = "metadata";
      video.src = videoSources[index];

      video.addEventListener("loadeddata", () => {
        setVideosLoaded((prev) => {
          const updated = [...prev];
          updated[index] = true;
          return updated;
        });
      });

      video.addEventListener("error", () => {
        console.error(`Failed to preload video: ${videoSources[index]}`);
      });
    },
    [videoSources],
  );

  // Start preloading videos when component becomes visible
  useEffect(() => {
    if (hasIntersected && videoSources.length > 0) {
      // Load current video first
      preloadNextVideo(currentVideoIndex);

      // Preload next video
      if (currentVideoIndex + 1 < videoSources.length) {
        setTimeout(() => {
          preloadNextVideo(currentVideoIndex + 1);
        }, 1000); // Small delay to prioritize current video
      }
    }
  }, [
    hasIntersected,
    currentVideoIndex,
    preloadNextVideo,
    videoSources.length,
  ]);

  // Function to play next video in sequence
  const playNextVideo = useCallback(() => {
    if (videoSources.length <= 1) return;

    setIsTransitioning(true);
    setCurrentVideoError(false);

    setTimeout(() => {
      const nextIndex = (currentVideoIndex + 1) % videoSources.length;
      setCurrentVideoIndex(nextIndex);

      // Preload the video after next
      if (nextIndex + 1 < videoSources.length) {
        preloadNextVideo(nextIndex + 1);
      }

      setIsTransitioning(false);
    }, transitionDuration / 2);
  }, [
    videoSources.length,
    currentVideoIndex,
    transitionDuration,
    preloadNextVideo,
  ]);

  // Handle video ended event
  const handleVideoEnded = useCallback(() => {
    if (videoSources.length > 1) {
      playNextVideo();
    } else {
      // For single video, restart from beginning
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        if (isPlaying) {
          videoRef.current.play();
        }
      }
    }
  }, [playNextVideo, videoSources.length, isPlaying]);

  // Handle video loading
  const handleVideoLoad = useCallback(() => {
    setVideosLoaded((prev) => {
      const updated = [...prev];
      updated[currentVideoIndex] = true;
      return updated;
    });
  }, [currentVideoIndex]);

  // Handle video error
  const handleVideoError = useCallback(() => {
    setCurrentVideoError(true);
  }, [currentVideoSrc]);

  // Play/pause video when state changes
  useEffect(() => {
    if (videoRef.current && !isTransitioning && hasIntersected) {
      if (isPlaying) {
        videoRef.current.play().catch(console.error);
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying, currentVideoIndex, isTransitioning, hasIntersected]);

  // Auto-play when video source changes
  useEffect(() => {
    if (videoRef.current && !isTransitioning && autoPlay && hasIntersected) {
      const video = videoRef.current;
      const playVideo = () => {
        video.play().catch(console.error);
      };

      // Small delay to ensure video is loaded
      setTimeout(playVideo, 100);
    }
  }, [currentVideoIndex, isTransitioning, autoPlay, hasIntersected]);

  const togglePlayPause = () => {
    if (videoRef.current && !isTransitioning) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(console.error);
      }
      setIsPlaying(!isPlaying);
    }
  };

  const isCurrentVideoLoaded = videosLoaded[currentVideoIndex];

  return (
    <motion.div
      ref={cardRef}
      className="rounded-3xl overflow-hidden bg-black/80 aspect-video relative group"
      transition={{ duration: 0.3 }}
    >
      {/* Video Background */}
      <div className="absolute top-0 left-0 h-full w-full">
        {hasIntersected ? (
          <>
            {/* Error state */}
            {currentVideoError && (
              <div className="absolute inset-0 bg-red-900/20 rounded-3xl flex items-center justify-center z-10">
                <div className="text-red-400 text-center">
                  <div className="text-xl mb-2">⚠️</div>
                  <div>Failed to load video</div>
                </div>
              </div>
            )}

            {/* Video element */}
            <video
              ref={videoRef}
              key={currentVideoSrc}
              autoPlay={autoPlay && hasIntersected}
              muted
              playsInline
              className={`object-cover h-full w-full rounded-3xl transition-opacity duration-${transitionDuration} ${
                isTransitioning || !isCurrentVideoLoaded
                  ? "opacity-0"
                  : "opacity-90 group-hover:opacity-100"
              }`}
              controls={false}
              poster={currentPoster}
              src={currentVideoSrc}
              preload="metadata"
              onEnded={handleVideoEnded}
              onLoadedData={handleVideoLoad}
              onError={handleVideoError}
            />
          </>
        ) : (
          // Placeholder when not intersected
          <div className="absolute inset-0 bg-neutral-800 rounded-3xl flex items-center justify-center">
            <Skeleton className="w-full h-full" />
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black from-0% to-black/10 to-50%" />
      </div>

      {/* Play/Pause Button - appears on hover */}
      {hasIntersected && (
        <button
          onClick={togglePlayPause}
          disabled={isTransitioning || !isCurrentVideoLoaded}
          className="absolute top-4 right-4 w-12 h-12 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-black/80 z-20 disabled:opacity-50"
          aria-label={isPlaying ? "Pause video" : "Play video"}
        >
          {isPlaying ? (
            // Pause Icon
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              className="text-primary-100"
            >
              <rect x="6" y="4" width="4" height="16" fill="currentColor" />
              <rect x="14" y="4" width="4" height="16" fill="currentColor" />
            </svg>
          ) : (
            // Play Icon
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              className="text-primary-100 ml-0.5"
            >
              <polygon points="5,3 19,12 5,21" fill="currentColor" />
            </svg>
          )}
        </button>
      )}

      {/* Content container */}
      {showContent && (
        <div className="flex flex-col justify-between h-full p-8 relative z-10">
          {/* Top section with step number and title */}
          <div>
            <h3 className="text-2xl md:text-3xl font-extrabold text-primary-100 mb-4">
              {title}
            </h3>
          </div>

          {/* Bottom section with description and button */}
          <div>
            <p className="text-primary-100 text-lg mb-4">{description}</p>
          </div>
        </div>
      )}
    </motion.div>
  );
}
