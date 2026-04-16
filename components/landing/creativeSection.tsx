import React from "react";
import { motion } from "framer-motion";

import VideoCard from "../cards/videoCard";

import { stepsData } from "@/utils/Data";

export default function CreativeSection() {
  return (
    <section className="bg-gradient-to-b from-[#000014] from-0% to-[#000000] to-30% text-white relative overflow-hidden w-full pt-4 sm:pt-8 md:pt-12 lg:pt-20 pb-0">
      <div className="flex flex-col gap-6 sm:gap-8 items-center justify-center mb-12 sm:mb-16 md:mb-20 px-4 sm:px-6">
        <motion.h2
          className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-semibold text-center items-center font-montserrat leading-tight"
          initial={{ opacity: 0, scale: 0.5 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          viewport={{ amount: 0.3, once: true }}
          whileInView={{
            opacity: 1,
            scale: 1,
          }}
        >
          <span className=""> Your </span>
          <div className="bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-primary w-auto inline">
            Story
          </div>
          <span>, Instantly Visualized </span>
        </motion.h2>

        <p className="text-center max-w-screen-sm px-4 sm:px-8 md:px-12 lg:px-20 text-secondary-500 text-base sm:text-lg md:text-xl leading-relaxed">
          See how your imagination turns into a movie with the power of
          AI-driven storytelling.
        </p>
      </div>

      <div className="container mx-auto px-4 sm:px-6 max-w-screen-2xl aspect-video space-y-6">
        <div className="flex flex-col gap-12 h-3/4">
          {stepsData.slice(0, 1).map((step) => (
            <VideoCard
              key={step.step}
              description={step.description}
              posters={[
                "/images/showcase_preview_1.webp",
                "/images/showcase_preview_1.webp",
                "/images/showcase_preview_1.webp",
              ]}
              showContent={false}
              step={step.step}
              title={step.title}
              videoSources={[
                "/videos/Showcase_1.webm",
                "/videos/Showcase_2.webm",
                "/videos/Showcase_3.webm",
              ]}
            />
          ))}
        </div>
        {/* <div className="flex flex-col md:flex-row gap-6">
            {stepsData.slice(1).map((step) => (
              <VideoCard
                key={step.step}
                description={step.description}
                poster={step.poster}
                step={step.step}
                title={step.title}
                videoSrc={step.videoSrc}
              />
            ))}
          </div> */}
      </div>
    </section>
  );
}
