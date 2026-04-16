import Image from "next/image";
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, Variants, useInView } from "framer-motion";

export default function CreatedWithSection() {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const videoRefs = useRef<{ [key: string]: HTMLVideoElement | null }>({});
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  // Unique video sources
  const uniqueVideos = [
    "/videos/poster-video-2.webm",
    "/videos/poster-video.webm",
  ];

  useEffect(() => {
    if (!isInView) return;

    const preloadVideos = () => {
      uniqueVideos.forEach((videoSrc) => {
        const link = document.createElement("link");

        link.rel = "preload";
        link.as = "video";
        link.href = videoSrc;
        link.type = "video/webm";
        document.head.appendChild(link);
      });

      // Set videos as ready after a short delay
      setTimeout(() => {}, 1000);
    };

    preloadVideos();
  }, [isInView]);

  // Flatten all items for masonry layout
  const allItems = [
    {
      id: "col1-item1",
      containerClass: "bg-secondary-800 text-2xl rounded-2xl",
      image: "/images/block-jessica.png",
      video: uniqueVideos[0],
      alt: "movie poster",
      height: "h-64", // Tall item
    },
    {
      id: "col1-item2",
      containerClass: "bg-secondary-800 text-2xl rounded-2xl",
      image: "/images/block-timeline.png",
      video: uniqueVideos[1],
      alt: "movie poster",
      height: "h-48", // Medium item
    },
    {
      id: "col2-item1",
      containerClass: "bg-secondary-800 text-2xl rounded-2xl",
      image: "/images/posters/poster-1.webp",
      video: uniqueVideos[1],
      alt: "movie poster",
      height: "h-56", // Medium-tall item
    },
    {
      id: "col2-item2",
      containerClass: "bg-secondary-800 text-2xl rounded-2xl",
      image: "/images/Vector.png",
      video: uniqueVideos[0],
      alt: "movie poster",
      height: "h-40", // Short item
    },
    {
      id: "col3-item1",
      containerClass: "bg-secondary-800 text-2xl rounded-2xl",
      image: "/images/posters/poster-7.webp",
      video: uniqueVideos[1],
      alt: "movie poster",
      height: "h-72", // Very tall item
    },
    {
      id: "col4-item1",
      containerClass: "bg-secondary-800 text-2xl rounded-2xl",
      image: "/images/posters/poster-pill-6.png",
      video: uniqueVideos[1],
      alt: "movie poster",
      height: "h-52", // Medium item
    },
    {
      id: "col4-item2",
      containerClass: "bg-secondary-800 text-2xl rounded-2xl",
      image: "/images/posters/poster-8-square.webp",
      video: uniqueVideos[0],
      alt: "movie poster",
      height: "h-44", // Medium item
    },
    {
      id: "col5-item1",
      containerClass: "bg-secondary-800 text-2xl rounded-2xl",
      image: "/images/posters/poster-square-4.png",
      video: uniqueVideos[1],
      alt: "movie poster",
      height: "h-48", // Medium item
    },
    {
      id: "col5-item2",
      containerClass: "bg-secondary-800 text-2xl rounded-2xl",
      image: "/images/posters/poster-5.webp",
      video: uniqueVideos[0],
      alt: "movie poster",
      height: "h-60", // Tall item
    },
    {
      id: "col6-item1",
      containerClass: "bg-secondary-800 text-2xl rounded-2xl",
      image: "/images/posters/poster-2.png",
      video: uniqueVideos[0],
      alt: "movie poster",
      height: "h-56", // Medium-tall item
    },
    {
      id: "col6-item2",
      containerClass: "bg-secondary-800 text-2xl rounded-2xl",
      image: "/images/posters/poster-square-3.png",
      video: uniqueVideos[1],
      alt: "movie poster",
      height: "h-44", // Medium item
    },
  ];

  // Grid layout data - maintaining exact same structure and styling for desktop
  const gridData = [
    // Column 1
    {
      columnClass: "text-2xl rounded-2xl space-y-6",
      items: [
        {
          id: "col1-item1",
          containerClass: "bg-secondary-800 text-2xl rounded-2xl mt-0",
          image: "/images/block-jessica.png",
          video: uniqueVideos[0],
          alt: "movie poster",
        },
        {
          id: "col1-item2",
          containerClass: "bg-secondary-800 text-2xl rounded-2xl mt-60",
          image: "/images/block-timeline.png",
          video: uniqueVideos[1],
          alt: "movie poster",
        },
      ],
    },
    // Column 2
    {
      columnClass: "text-2xl rounded-2xl space-y-6",
      items: [
        {
          id: "col2-item1",
          containerClass: "bg-secondary-800 text-2xl rounded-2xl mt-64",
          image: "/images/posters/poster-1.webp",
          video: uniqueVideos[1],
          alt: "movie poster",
        },
        {
          id: "col2-item2",
          containerClass: "bg-secondary-800 text-2xl rounded-2xl mt-60",
          image: "/images/Vector.png",
          video: uniqueVideos[0],
          alt: "movie poster",
        },
      ],
    },
    // Column 3
    {
      columnClass: "text-2xl rounded-2xl space-y-6",
      items: [
        {
          id: "col3-item1",
          containerClass: "bg-secondary-800 text-2xl rounded-2xl mt-96",
          image: "/images/posters/poster-7.webp",
          video: uniqueVideos[1],
          alt: "movie poster",
        },
      ],
    },
    // Column 4
    {
      columnClass: "text-2xl rounded-2xl mt-0 space-y-6",
      items: [
        {
          id: "col4-item1",
          containerClass: "bg-secondary-800 text-2xl rounded-2xl mt-64",
          image: "/images/posters/poster-pill-6.png",
          video: uniqueVideos[1],
          alt: "movie poster",
        },
        {
          id: "col4-item2",
          containerClass: "bg-secondary-800 text-2xl rounded-2xl mt-60",
          image: "/images/posters/poster-8-square.webp",
          video: uniqueVideos[0],
          alt: "movie poster",
        },
      ],
    },
    // Column 5
    {
      columnClass: "text-2xl rounded-2xl space-y-6",
      items: [
        {
          id: "col5-item1",
          containerClass: "bg-secondary-800 text-2xl rounded-2xl mt-0",
          image: "/images/posters/poster-square-4.png",
          video: uniqueVideos[1],
          alt: "movie poster",
        },
        {
          id: "col5-item2",
          containerClass: "bg-secondary-800 text-2xl rounded-2xl mt-60",
          image: "/images/posters/poster-5.webp",
          video: uniqueVideos[0],
          alt: "movie poster",
        },
      ],
    },
    // Column 6
    {
      columnClass: "text-2xl rounded-2xl space-y-6",
      items: [
        {
          id: "col6-item1",
          containerClass: "bg-secondary-800 text-2xl rounded-2xl mt-20",
          image: "/images/posters/poster-2.png",
          video: uniqueVideos[0],
          alt: "movie poster",
        },
        {
          id: "col6-item2",
          containerClass: "bg-secondary-800 text-2xl rounded-2xl mt-60",
          image: "/images/posters/poster-square-3.png",
          video: uniqueVideos[1],
          alt: "movie poster",
        },
      ],
    },
  ];

  // Generate random delays for staggered animation
  const [randomDelays, setRandomDelays] = useState<{ [key: string]: number }>(
    {},
  );

  useEffect(() => {
    const delays: { [key: string]: number } = {};

    gridData.forEach((column) => {
      column.items.forEach((item) => {
        // Random delay between 0 and 0.8 seconds
        delays[item.id] = Math.random() * 0.8;
      });
    });
    setRandomDelays(delays);
  }, []);

  // Function to determine if item should expand upward
  const shouldExpandUpward = (itemId: string) => {
    const columnIndex = parseInt(itemId.split("-")[0].replace("col", ""));

    return columnIndex === 2 || columnIndex === 4 || columnIndex === 6;
  };

  // Simplified video play function
  const handleVideoPlay = async (video: HTMLVideoElement) => {
    try {
      video.currentTime = 0;
      await video.play();
    } catch {}
  };

  // Safe video pause function
  const handleVideoPause = (video: HTMLVideoElement) => {
    try {
      if (video && !video.paused) {
        video.pause();
        video.currentTime = 0;
      }
    } catch {}
  };

  // Entrance animation variants
  const cardEntranceVariants: Variants = {
    hidden: {
      opacity: 0,
      y: 60,
      scale: 0.8,
      filter: "blur(10px)",
    },
    visible: (delay: number) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
        mass: 0.8,
        delay: delay,
        duration: 0.6,
      },
    }),
  };

  // Animation variants with conditional transform origin
  const containerVariants: Variants = {
    default: {
      height: "auto",
      scale: 1,
      zIndex: 1,
      borderWidth: "0px",
      borderColor: "rgba(255, 255, 255, 0)",
      transformOrigin: "center bottom",
    },
    hovered: {
      height: "267px", // h-64
      scale: 1.02,
      zIndex: 10,
      borderWidth: "1px",
      borderColor: "rgba(var(--primary-rgb, 59, 130, 246), 0.3)",
      transformOrigin: "center bottom",
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30,
        mass: 0.8,
      },
    },
    hoveredUpward: {
      height: "267px", // h-64
      scale: 1.02,
      zIndex: 10,
      borderWidth: "1px",
      borderColor: "rgba(var(--primary-rgb, 59, 130, 246), 0.3)",
      transformOrigin: "center top",
      y: -0, // Move up by 60px to compensate for height increase
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30,
        mass: 0.8,
      },
    },
  };

  const mediaVariants: Variants = {
    image: {
      opacity: 1,
      scale: 1,
      filter: "brightness(1)",
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 25,
      },
    },
    video: {
      opacity: 0,
      scale: 1.1,
      filter: "brightness(1.1)",
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 25,
      },
    },
  };

  const videoVariants: Variants = {
    hidden: {
      opacity: 0,
      scale: 0.9,
      filter: "brightness(0.8)",
    },
    visible: {
      opacity: 1,
      scale: 1,
      filter: "brightness(1.1)",
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 25,
        delay: 0.1,
      },
    },
  };

  const overlayVariants: Variants = {
    hidden: {
      opacity: 0,
      background: "linear-gradient(to top, rgba(0,0,0,0.3), transparent)",
    },
    visible: {
      opacity: 1,
      background: "linear-gradient(to top, rgba(0,0,0,0.6), transparent)",
      transition: {
        duration: 0.3,
        ease: "easeInOut",
      },
    },
  };

  // Header animation variants
  const headerVariants: Variants = {
    hidden: {
      opacity: 0,
      y: -50,
      filter: "blur(10px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
        delay: 0.2,
      },
    },
  };

  // Render individual item component
  const renderItem = (
    item: any,
    isHovered: boolean,
    delay: number,
    expandUpward?: boolean,
  ) => (
    <motion.div
      key={item.id}
      animate={isInView ? "visible" : "hidden"}
      className={`${item.containerClass} cursor-pointer overflow-hidden relative ${item.height || ""}`}
      custom={delay}
      initial="hidden"
      layoutId={item.id}
      variants={cardEntranceVariants}
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.95 }}
    >
      <motion.div
        animate={
          isHovered ? (expandUpward ? "hoveredUpward" : "hovered") : "default"
        }
        initial="default"
        style={{
          borderRadius: "16px",
        }}
        variants={containerVariants}
        onHoverEnd={() => {
          setHoveredItem(null);
          const video = videoRefs.current[item.id];

          if (video) {
            handleVideoPause(video);
          }
        }}
        onHoverStart={() => {
          setHoveredItem(item.id);
        }}
      >
        {/* Image - Default State */}
        <motion.div
          animate={isHovered ? "video" : "image"}
          className="relative w-full h-full"
          variants={mediaVariants}
        >
          <Image
            alt={item.alt}
            className="h-full w-full object-cover"
            fetchPriority="low"
            height={500}
            loading="lazy"
            src={item.image}
            width={500}
          />
        </motion.div>

        {/* Video - Hover State */}
        <AnimatePresence mode="wait">
          {isHovered && (
            <motion.video
              ref={(el) => {
                videoRefs.current[item.id] = el;
                if (el) {
                  el.addEventListener("loadeddata", () => {
                    handleVideoPlay(el);
                  });
                }
              }}
              autoPlay
              loop
              muted
              playsInline
              animate="visible"
              className="absolute inset-0 h-full w-full object-cover"
              exit="hidden"
              initial="hidden"
              preload="auto"
              src={item.video}
              variants={videoVariants}
            />
          )}
        </AnimatePresence>

        {/* Overlay */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              animate="visible"
              className="absolute inset-0 pointer-events-none"
              exit="hidden"
              initial="hidden"
              variants={overlayVariants}
            />
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );

  return (
    <section
      ref={sectionRef}
      className="bg-black min-h-screen text-white font-montserrat relative pt-24 pb-16 sm:pt-28 sm:pb-24 md:pt-32 md:pb-24 lg:pt-36 lg:pb-32 px-4 sm:px-6 lg:px-8 max-w-screen-xl mx-auto"
      id="gallery"
    >
      {/* Animated Header */}
      <motion.div
        animate={isInView ? "visible" : "hidden"}
        className="relative w-full h-auto mb-8 sm:mb-12 lg:mb-0"
        initial="hidden"
        variants={headerVariants}
      >
        <div className="space-y-4 text-center sm:text-center lg:text-left lg:absolute lg:top-0 lg:left-48 lg:pl-10">
          <motion.p
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
            className="text-primary-400 text-lg sm:text-xl"
            initial={{ opacity: 0, x: -30 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            Movie Previews
          </motion.p>
          <motion.h3
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -50 }}
            className="font-medium text-4xl sm:text-5xl lg:text-7xl max-w-screen-md"
            initial={{ opacity: 0, x: -50 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            Created with Ascension
          </motion.h3>
        </div>
      </motion.div>

      {/* Fixed height container to prevent layout shift */}
      <div className="relative lg:mt-4">
        <div className="columns-2 gap-4 sm:hidden space-y-4">
          {allItems.map((item) => {
            const isHovered = hoveredItem === item.id;
            const delay = randomDelays[item.id] || 0;

            return (
              <div key={item.id} className="break-inside-avoid mb-4">
                <motion.div
                  key={item.id}
                  animate={isInView ? "visible" : "hidden"}
                  className="bg-secondary-800 text-2xl rounded-2xl cursor-pointer overflow-hidden relative"
                  custom={delay}
                  initial="hidden"
                  layoutId={item.id}
                  variants={cardEntranceVariants}
                  whileHover={{ y: -5 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    animate={isHovered ? "hovered" : "default"}
                    initial="default"
                    style={{
                      borderRadius: "16px",
                    }}
                    variants={containerVariants}
                    onHoverEnd={() => {
                      setHoveredItem(null);
                      const video = videoRefs.current[item.id];

                      if (video) {
                        handleVideoPause(video);
                      }
                    }}
                    onHoverStart={() => {
                      setHoveredItem(item.id);
                    }}
                  >
                    <motion.div
                      animate={isHovered ? "video" : "image"}
                      className="relative w-full h-full"
                      variants={mediaVariants}
                    >
                      <Image
                        alt={item.alt}
                        className="w-full h-auto object-cover"
                        fetchPriority="low"
                        height={500}
                        loading="lazy"
                        src={item.image}
                        width={500}
                      />
                    </motion.div>

                    {/* Video - Hover State */}
                    <AnimatePresence mode="wait">
                      {isHovered && (
                        <motion.video
                          ref={(el) => {
                            videoRefs.current[item.id] = el;
                            if (el) {
                              el.addEventListener("loadeddata", () => {
                                handleVideoPlay(el);
                              });
                            }
                          }}
                          autoPlay
                          loop
                          muted
                          playsInline
                          animate="visible"
                          className="absolute inset-0 h-full w-full object-cover"
                          exit="hidden"
                          initial="hidden"
                          preload="auto"
                          src={item.video}
                          variants={videoVariants}
                        />
                      )}
                    </AnimatePresence>

                    {/* Overlay */}
                    <AnimatePresence>
                      {isHovered && (
                        <motion.div
                          animate="visible"
                          className="absolute inset-0 pointer-events-none"
                          exit="hidden"
                          initial="hidden"
                          variants={overlayVariants}
                        />
                      )}
                    </AnimatePresence>
                  </motion.div>
                </motion.div>
              </div>
            );
          })}
        </div>

        <div className="hidden sm:block lg:hidden">
          <div className="columns-3 gap-6 space-y-6">
            {allItems.map((item) => {
              const isHovered = hoveredItem === item.id;
              const delay = randomDelays[item.id] || 0;

              return (
                <div key={item.id} className="break-inside-avoid mb-6">
                  <motion.div
                    key={item.id}
                    animate={isInView ? "visible" : "hidden"}
                    className="bg-secondary-800 text-2xl rounded-2xl cursor-pointer overflow-hidden relative"
                    custom={delay}
                    initial="hidden"
                    layoutId={item.id}
                    variants={cardEntranceVariants}
                    whileHover={{ y: -5 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <motion.div
                      animate={isHovered ? "hovered" : "default"}
                      initial="default"
                      style={{
                        borderRadius: "16px",
                      }}
                      variants={containerVariants}
                      onHoverEnd={() => {
                        setHoveredItem(null);
                        const video = videoRefs.current[item.id];

                        if (video) {
                          handleVideoPause(video);
                        }
                      }}
                      onHoverStart={() => {
                        setHoveredItem(item.id);
                      }}
                    >
                      {/* Image - Default State */}
                      <motion.div
                        animate={isHovered ? "video" : "image"}
                        className="relative w-full h-full"
                        variants={mediaVariants}
                      >
                        <Image
                          alt={item.alt}
                          className="w-full h-auto object-cover"
                          fetchPriority="low"
                          height={500}
                          loading="lazy"
                          src={item.image}
                          width={500}
                        />
                      </motion.div>

                      {/* Video - Hover State */}
                      <AnimatePresence mode="wait">
                        {isHovered && (
                          <motion.video
                            ref={(el) => {
                              videoRefs.current[item.id] = el;
                              if (el) {
                                el.addEventListener("loadeddata", () => {
                                  handleVideoPlay(el);
                                });
                              }
                            }}
                            autoPlay
                            loop
                            muted
                            playsInline
                            animate="visible"
                            className="absolute inset-0 h-full w-full object-cover"
                            exit="hidden"
                            initial="hidden"
                            preload="auto"
                            src={item.video}
                            variants={videoVariants}
                          />
                        )}
                      </AnimatePresence>

                      {/* Overlay */}
                      <AnimatePresence>
                        {isHovered && (
                          <motion.div
                            animate="visible"
                            className="absolute inset-0 pointer-events-none"
                            exit="hidden"
                            initial="hidden"
                            variants={overlayVariants}
                          />
                        )}
                      </AnimatePresence>
                    </motion.div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Desktop: 6 column layout */}
        <div className="hidden lg:grid grid-cols-6 gap-6 text-center">
          {gridData.map((column, columnIndex) => (
            <div key={columnIndex} className={column.columnClass}>
              {column.items.map((item) => {
                const isHovered = hoveredItem === item.id;
                const expandUpward = shouldExpandUpward(item.id);
                const delay = randomDelays[item.id] || 0;

                return renderItem(item, isHovered, delay, expandUpward);
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
