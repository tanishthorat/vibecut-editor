import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";

export default function ForWhomeSection() {
  return (
    <section className="flex flex-col justify-center items-center py-16 sm:py-20 md:py-24 px-4 sm:px-6 max-w-screen-xl mx-auto font-montserrat">
      {/* Title Section */}
      <div className="text-center mb-12 sm:mb-16 md:mb-20">
        <h3 className="text-primary-400 font-normal text-lg sm:text-xl md:text-2xl">
          Who It&apos;s For
        </h3>
        <motion.h2
          className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold text-white mt-2 max-w-screen-sm leading-tight"
          initial={{ opacity: 0, scale: 0.5 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          viewport={{ amount: 0.3, once: true }}
          whileInView={{
            opacity: 1,
            scale: 1,
          }}
        >
          Made for Every Kind of Creator
        </motion.h2>
      </div>

      {/* Features Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 w-full">
        {/* Filmmakers */}
        <div className="flex flex-col items-center bg-neutral-950 rounded-2xl sm:rounded-3xl px-6 sm:px-8 py-8 sm:py-10">
          <Image
            alt="Filmmakers Icon"
            className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 xl:w-32 xl:h-32"
            height={80}
            src="/featureIcons/Video Frame.svg"
            width={80}
          />
          <h3 className="text-lg sm:text-xl md:text-2xl font-semibold text-white mt-4 text-center">
            Filmmakers
          </h3>
          <p className="text-neutral-400 text-center mt-2 text-sm sm:text-base leading-relaxed">
            Visualize and test cinematic ideas without production hassle.
          </p>
        </div>

        {/* Writers */}
        <div className="flex flex-col items-center bg-neutral-950 rounded-2xl sm:rounded-3xl px-6 sm:px-8 py-8 sm:py-10">
          <Image
            alt="Writers Icon"
            className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 xl:w-32 xl:h-32"
            height={80}
            src="/featureIcons/Writer.svg"
            width={80}
          />
          <h3 className="text-lg sm:text-xl md:text-2xl font-semibold text-white mt-4 text-center">
            Writers
          </h3>
          <p className="text-neutral-400 text-center mt-2 text-sm sm:text-base leading-relaxed">
            Turn your words into moving visuals with AI-powered storytelling.
          </p>
        </div>

        {/* Content Creators */}
        <div className="flex flex-col items-center bg-neutral-950 rounded-2xl sm:rounded-3xl px-6 sm:px-8 py-8 sm:py-10 sm:col-span-2 lg:col-span-1">
          <Image
            alt="Content Creators Icon"
            className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 xl:w-32 xl:h-32"
            height={80}
            src="/featureIcons/Movie.svg"
            width={80}
          />
          <h3 className="text-lg sm:text-xl md:text-2xl font-semibold text-white mt-4 text-center">
            Content Creators
          </h3>
          <p className="text-neutral-400 text-center mt-2 text-sm sm:text-base leading-relaxed">
            Craft unique videos for social, YouTube, or personal projects.
          </p>
        </div>
      </div>

      {/* Tags Section */}
      <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mt-8 sm:mt-12 max-w-screen-md px-4">
        {[
          "Educators",
          "Artists",
          "Developers",
          "Voice Artists",
          "Scriptwriters",
          "Coaches & Trainers",
          "Animators",
        ].map((tag) => (
          <span
            key={tag}
            className="bg-neutral-950 text-white px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-medium flex gap-2 items-center"
          >
            <Image
              alt="ai spark icon"
              className="h-4 w-4 sm:h-5 sm:w-5"
              height={16}
              src="/featureIcons/ai_spark.svg"
              width={16}
            />
            <span>{tag}</span>
          </span>
        ))}
      </div>
    </section>
  );
}
