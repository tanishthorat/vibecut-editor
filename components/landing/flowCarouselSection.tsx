import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  Volume2,
  VolumeOff,
} from "lucide-react";

import { cn } from "@/utils/cn";
import { useIntersectionObserver } from "@/hooks/useInterSection";
const slides = [
  {
    id: 1,
    title: "Prompt to Picturebook",
    description:
      'Enter a prompt to generate scenes, e.g., "An astronaut exploring space"',
    image1: "/slides/slide_1_frame_1.webp",
    image2: "/slides/slide_1_frame_2.webp",
  },
  {
    id: 2,
    title: "Design Character",
    description: "Describe your Character",
    image1: "/slides/slide_2_frame_1.webp",
    image2: "/slides/slide_2_frame_2.webp",
  },
  {
    id: 3,
    title: "Audio Integration",
    description: "Add voiceovers, sound effects, and music to your scenes",
    image1: "/slides/slide_3_frame_1.svg",
    image2: "/slides/slide_3_frame_2.svg",
  },
  {
    id: 4,
    title: "Final Output",
    description: "Create a high-quality video from your project Preview",
    video: "/videos/Showcase_3.webm",
  },
];

const LazyVideo = React.memo(
  ({
    src,
    isActive,
    onPlayPause,
    onMuteUnmute,
    isPlaying,
    isMuted,
  }: {
    src: string;
    isActive: boolean;
    onPlayPause: () => void;
    onMuteUnmute: () => void;
    isPlaying: boolean;
    isMuted: boolean;
  }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isVideoLoaded, setIsVideoLoaded] = useState(false);
    const [isVideoError, setIsVideoError] = useState(false);

    const handleLoadedData = useCallback(() => {
      setIsVideoLoaded(true);
    }, []);

    const handleError = useCallback(() => {
      setIsVideoError(true);
    }, []);

    useEffect(() => {
      const video = videoRef.current;

      if (!video || !isActive) return;

      if (isPlaying) {
        video.play();
      } else {
        video.pause();
      }
    }, [isPlaying, isActive]);

    useEffect(() => {
      const video = videoRef.current;

      if (!video) return;

      video.muted = isMuted;
    }, [isMuted]);

    if (isVideoError) {
      return (
        <div className="w-full h-96 bg-gray-800 rounded-2xl flex items-center justify-center">
          <div className="text-red-400">Failed to load video</div>
        </div>
      );
    }

    return (
      <div className="relative rounded-2xl overflow-hidden group w-full">
        {!isVideoLoaded && (
          <div className="absolute inset-0 bg-gray-800 rounded-2xl flex items-center justify-center z-10">
            <div className="animate-pulse">
              <div className="w-16 h-16 bg-gray-600 rounded-full mb-4 mx-auto" />
              <div className="text-gray-400">Loading video...</div>
            </div>
          </div>
        )}

        <video
          ref={videoRef}
          loop
          playsInline
          aria-label="Demo video"
          autoPlay={isActive}
          className={cn(
            "w-full h-full rounded-2xl transition-opacity duration-300 object-cover",
            isVideoLoaded ? "opacity-100" : "opacity-0",
          )}
          muted={isMuted}
          preload="metadata"
          onError={handleError}
          onLoadedData={handleLoadedData}
        >
          <source src={src} type="video/webm" />
          <track kind="captions" />
          Your browser does not support the video tag.
        </video>

        {isVideoLoaded && (
          <>
            <button
              aria-label={isPlaying ? "Pause video" : "Play video"}
              className="absolute top-1/2 left-1/2 w-16 h-16 -translate-x-1/2 -translate-y-1/2 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-black/80 z-20"
              onClick={onPlayPause}
            >
              {!isPlaying ? (
                <Play
                  className="w-7 h-7 text-white ml-0.5"
                  fill="currentColor"
                />
              ) : (
                <Pause className="w-7 h-7 text-white" fill="currentColor" />
              )}
            </button>

            <button
              aria-label={isMuted ? "Unmute video" : "Mute video"}
              className="absolute bottom-4 right-4 w-8 h-8 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-black/80 z-20"
              onClick={onMuteUnmute}
            >
              {isMuted ? (
                <Volume2 className="w-4 h-4 text-white" />
              ) : (
                <VolumeOff className="w-4 h-4 text-white" />
              )}
            </button>
          </>
        )}
      </div>
    );
  },
);

LazyVideo.displayName = "LazyVideo";

export default function FlowCarouselSection() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  const { hasIntersected } = useIntersectionObserver(sectionRef);

  const handlePlayPause = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const handleMuteUnmute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const CustomeNextArrow = React.memo(
    ({ onClick }: { onClick?: () => void }) => (
      <button
        aria-label="Next slide"
        className="absolute top-1/2 right-4 transform -translate-y-1/2 bg-secondary-800/70 text-white rounded-full p-2 hover:bg-secondary-600 transition z-50"
        onClick={onClick}
      >
        <ArrowRight className="w-5 h-5" />
      </button>
    ),
  );

  const CustomePrevArrow = React.memo(
    ({ onClick }: { onClick?: () => void }) => (
      <button
        aria-label="Previous slide"
        className="absolute top-1/2 left-4 transform -translate-y-1/2 bg-secondary-800/70 text-white rounded-full p-2 hover:bg-secondary-600 transition z-50"
        onClick={onClick}
      >
        <ArrowLeft className="w-5 h-5" />
      </button>
    ),
  );

  CustomeNextArrow.displayName = "CustomeNextArrow";
  CustomePrevArrow.displayName = "CustomePrevArrow";

  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: true,
    autoplaySpeed: 3000,
    pauseOnHover: true,
    pauseOnFocus: true,
    nextArrow: <CustomeNextArrow />,
    prevArrow: <CustomePrevArrow />,
    beforeChange: (current: number, next: number) => {
      setActiveSlide(next);
    },
    afterChange: (current: number) => {
      setActiveSlide(current);
    },
    customPaging: (i: number) => (
      <div
        className={`w-2 h-2 rounded-full transition-all duration-300 bg-gray-400 mt-4 ${
          i === activeSlide ? "scale-125 bg-white" : ""
        }`}
        role="button"
        tabIndex={0}
        onClick={() => setActiveSlide(i)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();

            setActiveSlide(i);
          }
        }}
      />
    ),
    appendDots: (dots: React.ReactNode) => (
      <div
        className="flex justify-center items-center gap-1 mt-4"
        role="tablist"
      >
        {dots}
      </div>
    ),
    responsive: [
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          arrows: false, // Hide arrows on mobile for better UX
        },
      },
    ],
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Product showcase carousel"
      className="flex flex-col justify-center items-center py-16 sm:py-20 md:py-24 px-4 sm:px-6 max-w-screen-xl mx-auto"
    >
      <div className="w-full max-w-screen-xl">
        <Slider {...sliderSettings}>
          {slides.map((slide, index) => (
            <div key={slide.id} className="px-4 sm:px-8 md:px-16">
              <div className="flex flex-col gap-6 sm:gap-8 items-center justify-center mb-12 sm:mb-16 md:mb-20">
                <motion.h2
                  animate={{
                    opacity: 1,
                    scale: 1,
                  }}
                  className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-semibold text-center items-center font-montserrat leading-tight"
                  initial={{ opacity: 0, scale: 0.5 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  viewport={{ amount: 0.3, once: true }}
                >
                  {slide.title}
                </motion.h2>

                <p className="text-center max-w-screen-sm px-4 sm:px-8 text-secondary-500 text-base sm:text-lg md:text-xl leading-relaxed">
                  {slide.description}
                </p>
              </div>

              <div
                className={`text-white rounded-lg flex items-center justify-center text-xl font-semibold overflow-hidden ${
                  slide.video
                    ? "max-h-[400px] sm:max-h-[500px] md:max-h-[600px] w-full"
                    : "max-h-[300px] sm:max-h-[400px] md:max-h-[500px] gap-8 sm:gap-12 md:gap-20"
                }`}
              >
                {slide.image1 && (
                  <Image
                    alt={`${slide.title} - Frame 1`}
                    className="h-full w-auto aspect-auto max-w-32 sm:max-w-48 md:max-w-96 object-contain"
                    height={400}
                    loading={index <= 1 ? "eager" : "lazy"}
                    quality={85}
                    src={slide.image1}
                    width={400}
                  />
                )}

                {slide.image2 && (
                  <Image
                    alt={`${slide.title} - Frame 2`}
                    className="h-full w-auto aspect-auto max-w-32 sm:max-w-48 md:max-w-96 object-contain"
                    height={400}
                    loading={index <= 1 ? "eager" : "lazy"}
                    quality={85}
                    src={slide.image2}
                    width={400}
                  />
                )}

                {slide.video && hasIntersected && (
                  <div className="w-full max-w-4xl mx-auto">
                    <LazyVideo
                      isActive={activeSlide === index}
                      isMuted={isMuted}
                      isPlaying={isPlaying}
                      src={slide.video}
                      onMuteUnmute={handleMuteUnmute}
                      onPlayPause={handlePlayPause}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
}
