import { motion } from "framer-motion";
import Image from "next/image";
import { Sparkles } from "lucide-react";

import ShinyText from "../headingText/shinyText";

function FeatureSection() {
  const features = [
    {
      id: 1,
      icon: "/featureIcons/Movie_Frame.svg",
      title: "Cinematic Visuals",
      description:
        "AI generates stunning, movie-quality scenes from your prompt.",
      lucideIcon: "/featureIcons/Smiley.svg",
    },
    {
      id: 2,
      icon: "/featureIcons/Microphone.svg",
      title: "AI Voice Acting",
      description:
        "Realistic, expressive voiceovers that match the tone of your story.",
      lucideIcon: "/featureIcons/ShieldCheck.svg",
    },
    {
      id: 3,
      icon: "/featureIcons/Scenario.svg",
      title: "Story-Driven Scenes",
      description:
        "Scene flow crafted to follow narrative logic and emotional arcs.",
      lucideIcon: "/featureIcons/Bell.svg",
    },
    {
      id: 4,
      icon: "/featureIcons/Render_Token.svg",
      title: "Fast Rendering",
      description:
        "Lightning-speed video generation with optimized AI pipelines.",
      lucideIcon: "/featureIcons/ChartBar.svg",
    },
    {
      id: 5,
      icon: "/featureIcons/Movie_Script.svg",
      title: "Smart Script Engine",
      description:
        "Transforms your prompt into structured scenes and dialogues.",
      lucideIcon: "/featureIcons/ChatTeardropDots.svg",
    },
    {
      id: 6,
      icon: "/featureIcons/Clapper_Board.svg",
      title: "Adaptive Style Control",
      description:
        "Choose between genres and moods—sci-fi, drama, fantasy, and more.",
      lucideIcon: "/featureIcons/CalendarPlus.svg",
    },
  ];

  return (
    <section
      className="flex flex-col justify-center items-center py-16 sm:py-20 md:py-24 px-4 sm:px-6"
      id="features"
    >
      <ShinyText
        className="bg-[#1a1a1a] border border-gray-700 text-white px-4 sm:px-6 py-1 rounded-full text-sm sm:text-base font-medium cursor-pointer hover:border-primary transition-colors mb-6"
        text={
          <span className="flex items-center">
            <span className="rounded-full mr-2">
              <Sparkles className="h-4 sm:h-5" />
            </span>
            Features
          </span>
        }
      />
      <div className="flex flex-col gap-6 items-center justify-center mb-12 sm:mb-16 md:mb-20">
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
          <span className="">Your </span>
          <div className="bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-primary-400 w-auto inline">
            AI-Powered
          </div>
          <span> Film Studio</span>
        </motion.h2>

        <p className="text-center max-w-screen-lg px-4 sm:px-8 md:px-16 lg:px-32 xl:px-44 text-secondary-500 text-base sm:text-lg md:text-xl leading-relaxed">
          Packed with tools for script generation, cinematic visuals, audio
          narration, and smooth rendering—Ascension gives creators superpowers.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 w-full max-w-7xl">
        {features.map((feature) => {
          return (
            <div
              key={feature.id}
              className="rounded-xl py-6 sm:py-8 px-4 sm:px-6 relative bg-gradient-to-t from-neutral-950 to-transparent group cursor-pointer hover:scale-[1.01] transition-all duration-200 border border-gray-700/30 border-t-gray-500/50 border-l-gray-500/50"
            >
              <div className="p-6 sm:p-8 lg:p-12 transition-all duration-200">
                <Image
                  alt="movie poster"
                  className="h-auto w-full max-h-12 sm:max-h-14 lg:max-h-14 object-contain transition-transform duration-200 group-hover:scale-102"
                  height={100}
                  src={feature.icon}
                  width={100}
                />
              </div>
              <div className="space-y-2 z-20 relative">
                <h4 className="font-semibold text-lg sm:text-xl flex items-center">
                  <div className="mr-3 flex-shrink-0">
                    <Image
                      unoptimized
                      alt="icons"
                      className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 object-contain transition-transform duration-200 group-hover:scale-105"
                      height={28}
                      src={feature.lucideIcon}
                      width={28}
                    />
                  </div>
                  {feature.title}
                </h4>
                <p className="text-secondary-500 text-sm sm:text-base leading-relaxed">
                  {feature.description}
                </p>
              </div>
              {/* <div className=" rounded-xl absolute bg-gradient-to-t from-black via-black to-transparent w-full h-24 bottom-20 left-0" />
              <div className=" rounded-xl absolute bg-gradient-to-t from-black via-black to-transparent w-full h-40 bottom-0 left-0" /> */}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default FeatureSection;
