import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import React, { useEffect } from "react";
import { motion, Variants } from "framer-motion";
import { MouseParallax, ScrollParallax } from "react-just-parallax";
import Image from "next/image";

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

// Parallax layer configuration with decreasing strength from background to foreground
const PARALLAX_LAYERS = [
  {
    id: "stars-bg-2",
    src: "/parallax/space_0.webp",
    alt: "Stars Background 2",
    scrollStrength: 0.1,
    mouseStrength: 0.002,
    scale: "1",
    zIndex: 1,
    opacity: 1,
  },
  {
    id: "stars-bg-1",
    src: "/parallax/hero_bg_last stars_bg_front.webp",
    alt: "Stars Background 1",
    scrollStrength: 0.2,
    mouseStrength: 0.004,
    scale: "1.1",
    zIndex: 2,
    opacity: 0.1,
  },
  {
    id: "clouds",
    src: "/parallax/hero_bg_clouds_front.webp",
    alt: "Clouds",
    scrollStrength: 0.4,
    mouseStrength: 0.006,
    scale: "1.1",
    zIndex: 3,
    opacity: 1,
  },
  {
    id: "planets",
    src: "/parallax/planets_2.webp",
    alt: "Planets",
    scrollStrength: 0.5,
    mouseStrength: 0.008,
    scale: "1.2",
    zIndex: 4,
    opacity: 1,
  },
];

const FOREGROUND_LAYERS = [
  {
    id: "seats-front",
    imageId: "floor",
    src: "/parallax/hero_bg_seats_front.webp",
    alt: "Seats Front",
    scrollStrength: 0.2, //0.1
    mouseStrength: 0.01,
    scale: "1.5",
    transform: "",
  },
  {
    id: "seats-only",
    imageId: "seats",
    src: "/parallax/hero_bg_only_seats.webp",
    alt: "Seats Only",
    scrollStrength: 0, //-0.1
    mouseStrength: 0.03,
    scale: "1.3",

    transform: "-translate-y-[10%]",
  },
];

// Animation variants for text content
const TEXT_VARIANTS = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const ITEM_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.42, 0, 0.58, 1],
    },
  },
};

const BUTTON_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.8,
      ease: [0.42, 0, 0.58, 1],
      type: "spring",
      stiffness: 100,
      damping: 15,
    },
  },
};

export default function Parallaxsection() {
  const [isAnimationComplete, setIsAnimationComplete] = React.useState(false);

  // Initial load animations - optimized with single timeline
  useGSAP(() => {
    const tl = gsap.timeline({
      onComplete: () => {
        // Set animation complete state after all animations finish
        setIsAnimationComplete(true);
      },
    });

    // Animate all elements in sequence with optimized timing
    tl.to(".background", {
      scale: 1,
      ease: "expo",
      duration: 1.5,
      transformOrigin: "50% 0%",
    })
      .to(
        ".foreground",
        {
          y: "0%",
          ease: "expo",
          duration: 1.8,
          transformOrigin: "50% 50%",
          scale: 1.1,
        },
        "-=1.5",
      )
      .to(
        ".text",
        {
          y: "-100%",
          zIndex: 2,
          scale: 1,
          rotate: 0,
          duration: 2,
          ease: "Expo.easeInOut",
        },
        "-=2",
      )
      .to(
        "floor",
        {
          y: "-100%",
          zIndex: 2,
          rotate: 0,
          duration: 2,
          ease: "Expo.easeInOut",
        },
        "-=2",
      );
  });

  // Refresh ScrollTrigger on window resize
  useEffect(() => {
    const handleResize = () => {
      ScrollTrigger.refresh();
    };

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Render parallax layer component
  const renderParallaxLayer = (layer: (typeof PARALLAX_LAYERS)[0]) => (
    // <ScrollParallax
    //   key={layer.id}
    //   strength={layer.scrollStrength}
    //   isAbsolutelyPositioned
    //   lerpEase={1}
    // >
    <MouseParallax
      key={layer.id}
      isAbsolutelyPositioned
      strength={layer.mouseStrength}
    >
      <div className="text-center h-full flex justify-center items-center">
        <Image
          fill
          priority
          alt={layer.alt}
          className={`parallax absolute w-full h-full object-cover ${layer.id === "planets" && "translate-y-[-15%] object-contain"} origin scale-[${layer.scale}]`}
          src={layer.src}
          style={{ opacity: layer.opacity }}
        />
      </div>
    </MouseParallax>
    // </ScrollParallax>
  );

  // Render foreground layer component
  const renderForegroundLayer = (layer: (typeof FOREGROUND_LAYERS)[0]) => (
    <ScrollParallax
      key={layer.id}
      isAbsolutelyPositioned
      lerpEase={1}
      strength={layer.scrollStrength}
    >
      <MouseParallax isAbsolutelyPositioned strength={layer.mouseStrength}>
        <div className="text-center h-full flex justify-center items-center">
          <Image
            fill
            priority
            alt={layer.alt}
            className={`parallax absolute w-full h-full origin-center scale-[${layer.scale}] object-cover foreground ${layer.imageId} ${layer.transform}`}
            src={layer.src}
          />
        </div>
      </MouseParallax>
    </ScrollParallax>
  );

  return (
    <section className="parallax-section w-full flex justify-center items-center h-screen relative overflow-hidden bg-[#090521]">
      {/* Background layers with decreasing strength */}
      <div className="background h-full w-full absolute scale-[1.8]">
        <ScrollParallax isAbsolutelyPositioned lerpEase={1} strength={0.5}>
          {PARALLAX_LAYERS.map(renderParallaxLayer)}
          {/* <video src="https://reflect.app/home/build/q-c3d7becf.webm" className="absolute " loop autoPlay muted /> */}
        </ScrollParallax>
      </div>

      {/* Text content with dynamic z-index after animation */}
      <div style={{ zIndex: isAnimationComplete ? 30 : 2 }}>
        <MouseParallax isAbsolutelyPositioned strength={0.005}>
          <div className="text parallax flex flex-col gap-3 absolute top-1/2 left-1/2 translate-y-[100%] -translate-x-1/2 text-center w-full max-w-screen-sm md:max-w-screen-md lg:min-w-[1024px] px-4 sm:px-6 md:px-8 font-montserrat">
            <motion.div
              animate="visible"
              className="relative text-center"
              initial="hidden"
              style={{ pointerEvents: "all" }}
              variants={TEXT_VARIANTS}
            >
              <motion.h1
                className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-semibold text-white drop-shadow-[0_0_1rem_#000424] leading-tight"
                variants={ITEM_VARIANTS}
              >
                Where Imagination Meets Infinite Runtime
              </motion.h1>

              <motion.p
                className="text-base sm:text-lg md:text-xl px-2 sm:px-4 md:px-8 lg:px-32 text-white/90 mt-2 mb-6 sm:mb-8 leading-relaxed"
                variants={ITEM_VARIANTS}
              >
                From idea to screen with just one prompt Welcome to the
                Ascension Studio made for modern creators
              </motion.p>

              <motion.div
                className="flex gap-3 sm:gap-4 justify-center mt-6 sm:mt-8"
                style={{ pointerEvents: "auto" }}
                variants={BUTTON_VARIANTS}
              >
                <Link href="dashboard">
                  <motion.button
                    className="bg-primary-500 text-[#1C3800] px-6 sm:px-8 md:px-12 py-2 sm:py-3 rounded-full text-sm sm:text-base md:text-lg font-semibold hover:bg-primary-400 transition-all shadow-[0_0_20px_rgba(137,255,20,0.3)] hover:shadow-[0_0_30px_rgba(137,255,20,0.5)] z-50"
                    whileHover={{
                      scale: 1.05,
                      transition: { duration: 0.2 },
                    }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Get Started
                  </motion.button>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </MouseParallax>
      </div>

      {/* Foreground layers with lower z-index after animation */}
      <div
        className="relative w-full h-full"
        style={{ zIndex: isAnimationComplete ? 5 : 5 }}
      >
        {FOREGROUND_LAYERS.map(renderForegroundLayer)}
      </div>

      {/* Gradient overlay */}
      <div className="bg-gradient-to-t from-[#000014] via-[#000115] to-transparent absolute w-full h-40 -bottom-4 z-10" />
    </section>
  );
}
