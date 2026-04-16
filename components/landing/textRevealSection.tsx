import React from "react";

import TextReveal from "../textReveal";

const textContent =
  "In Ascension Studio, everything starts with a prompt and turns into a cinematic world built with AI precision. No need to storyboard or animate from scratch. Just type your idea and watch the scene unfold frame by frame.";

export default function TextRevealSection() {
  const highlights = [
    { start: 8, end: 14, className: "text-primary-400" },
    { start: 18, end: 26, className: "text-primary-400" },
  ];

  return (
    <section className="text-white relative overflow-hidden w-full pt-24 pb-4 sm:pt-28 sm:pb-6 md:pt-32 md:pb-8 lg:pt-36 lg:pb-12 h-auto sm:h-auto md:min-h-screen flex justify-center items-center px-4 sm:px-6">
      <TextReveal
        className="max-w-screen-xl px-0 leading-tight text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-montserrat font-semibold"
        highlights={highlights}
        splitBy="word"
        text={textContent}
      />
    </section>
  );
}
