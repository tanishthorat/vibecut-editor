"use client";

import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";

// Register ScrollTrigger plugin
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const IdeasToLife = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [shouldAnimate, setShouldAnimate] = useState(true);

  // Listen for route changes to clean up
  useEffect(() => {
    const handleBeforeRouteChange = () => {
      setShouldAnimate(false);

      if (typeof window !== "undefined") {
        ScrollTrigger.getAll().forEach((st) => st.kill());
        document.querySelectorAll(".gsap-pin-spacer").forEach((spacer) => {
          if (spacer.parentNode) {
            try {
              while (spacer.firstChild) {
                spacer.parentNode.insertBefore(spacer.firstChild, spacer);
              }
              spacer.parentNode.removeChild(spacer);
            } catch (e) {
              throw new Error("Error removing spacer: " + e);
            }
          }
        });
      }
    };

    const handleComponentUnmount = () => {
      setShouldAnimate(false);

      if (typeof window !== "undefined") {
        ScrollTrigger.getAll().forEach((st) => {
          if (st.vars && st.vars.trigger === sectionRef.current) {
            st.kill();
          }
        });
      }
    };

    window.addEventListener("beforeunload", handleBeforeRouteChange);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeRouteChange);
      handleComponentUnmount();
    };
  }, []);

  // The animation with safe pinning
  useEffect(() => {
    if (typeof window === "undefined" || !shouldAnimate) return;

    const wrapper = wrapperRef.current;

    // Disable animation and adjust height for screens smaller than 1024px
    if (window.innerWidth < 1024) {
      if (wrapper) {
        wrapper.style.height = "auto"; // Remove extra spacing
      }

      return;
    }

    const video = videoRef.current;
    const section = sectionRef.current;

    if (!video || !section || !wrapper) return;

    const spacerHeight = window.innerHeight * 2;

    wrapper.style.height = `${spacerHeight}px`;

    gsap.set(video, {
      scale: 2,
      opacity: 1,
    });

    gsap.set(section, {
      position: "relative",
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrapper,
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
        pin: section,
        pinType: "fixed",
        anticipatePin: 1,
        onUpdate: (self) => {
          if (!shouldAnimate) return;

          const scale = 2 - self.progress * 1.2;

          gsap.to(video, {
            scale: Math.max(1, scale),
            duration: 0.1,
            overwrite: true,
          });
        },
        onEnter: () => {
          gsap.set(section, {
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
          });
        },
        onLeave: () => {
          gsap.set(section, { position: "relative", clearProps: "top,left" });
        },
        onLeaveBack: () => {
          gsap.set(section, { position: "relative", clearProps: "top,left" });
        },
        onRefresh: () => {
          wrapper.style.height = `${spacerHeight}px`;
        },
      },
    });

    return () => {
      if (tl.scrollTrigger) {
        tl.scrollTrigger.kill();
      }
      tl.kill();

      gsap.set([section, video], { clearProps: "all" });

      gsap.killTweensOf([section, video]);

      if (wrapper) {
        wrapper.style.height = "auto";
      }
    };
  }, [shouldAnimate]);

  return (
    <div ref={wrapperRef} className="relative min-h-fit">
      <section
        ref={sectionRef}
        className="py-20 lg:my-0 lg:min-h-screen w-full relative flex flex-col gap-14 items-center justify-center overflow-hidden"
      >
        <div className="flex flex-col items-center gap-4 z-10">
          <h2 className="text-4xl lg:text-7xl font-bold mb-0 text-center">
            Bring your{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#00F0FF] to-primary">
              Ideas to life
            </span>
          </h2>
          <p className="text-center max-w-screen-sm text-secondary-500 text-base lg:text-xl">
            Unlock your creativity and turn any idea into a full-length video.
            Let your imagination take center stage!
          </p>
        </div>

        <div className="w-full max-w-screen-lg relative px-6 xl:px-0">
          <motion.video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            className="w-full aspect-video object-cover rounded-2xl drop-shadow-lg z-10"
            controls={false}
            initial={{ opacity: 1 }}
            poster="/images/video preview.webp"
            preload="auto"
            src="/videos/demo.webm"
          />
        </div>

        <Image
          alt="bg"
          className="absolute top-1/4 blur-3xl animate-pulse-slow brightness-50 max-w-screen-lg -z-10 aspect-auto w-full"
          height={800}
          src="/images/css-gradient-blog-hero-image.webp"
          width={800}
        />
      </section>
    </div>
  );
};

export default IdeasToLife;
