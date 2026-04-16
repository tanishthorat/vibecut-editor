import React, { useRef } from "react";
import Slider from "react-slick";
import { motion } from "framer-motion";
import { Avatar } from "@heroui/react";

export default function TestimonialsSection() {
  const sliderRef1 = useRef<Slider>(null);
  const sliderRef2 = useRef<Slider>(null);

  const sliderSettings = {
    dots: false,
    infinite: true,
    slidesToShow: 3,
    slidesToScroll: 1,
    arrows: false,
    autoplay: true,
    className: "theClass",
    speed: 8000,
    autoplaySpeed: 0,
    cssEase: "linear",
    pauseOnHover: false,
    swipe: true,
    touchMove: true,
    draggable: true,

    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  // Individual slider control handlers
  const handleSlider1MouseEnter = () => {
    sliderRef1.current?.slickPause();
  };

  const handleSlider1MouseLeave = () => {
    sliderRef1.current?.slickPlay();
  };

  const handleSlider2MouseEnter = () => {
    sliderRef2.current?.slickPause();
  };

  const handleSlider2MouseLeave = () => {
    sliderRef2.current?.slickPlay();
  };

  const testimonials = [
    {
      name: "Sarah Chen",
      handle: "@sarahchenfilms",
      text: "Ascension Studio is absolutely mind-blowing! I went from a simple prompt to a full cinematic trailer in under 30 minutes. The AI voiceovers are incredibly realistic and the visual quality is studio-grade.",
    },
    {
      name: "Marcus Rodriguez",
      handle: "@marcusrodriguez",
      text: "As an indie filmmaker, Ascension Studio has been a game-changer. No more expensive equipment or crew - just pure creativity. The scene generation is incredibly intuitive.",
    },
    {
      name: "Alex Thompson",
      handle: "@alexthompson",
      text: "I just created my first AI-generated short film with Ascension Studio, and I'm blown away! The character design, scene flow, and audio integration are seamless. This is the future of filmmaking.",
    },
    {
      name: "Emma Williams",
      handle: "@emmawilliams",
      text: "Ascension Studio has revolutionized my content creation workflow. From script to final video in one platform - the AI understands cinematic storytelling better than I expected. Pure magic!",
    },
    {
      name: "David Park",
      handle: "@davidpark",
      text: "The rendering speed and quality of Ascension Studio is incredible. I generated a 2-minute trailer with multiple scenes, characters, and voiceovers in less than an hour. This tool is a filmmaker's dream.",
    },
    {
      name: "Lisa Chang",
      handle: "@lisachang",
      text: "Ascension Studio's AI doesn't just generate videos - it creates cinematic experiences. The attention to visual style, emotional tone, and narrative flow is remarkable. This is where creativity meets technology.",
    },
    {
      name: "Michael Foster",
      handle: "@michaelfoster",
      text: "The character generation in Ascension Studio is next-level. I described a complex protagonist and the AI created a fully realized character with consistent appearance across all scenes. Mind-blowing technology!",
    },
    {
      name: "Rachel Green",
      handle: "@rachelgreen",
      text: "As a YouTuber, I need content fast. Ascension Studio delivers professional-quality videos in minutes, not days. The background music and sound effects are perfectly matched to the mood. Game-changer!",
    },
    {
      name: "James Wilson",
      handle: "@jameswilson",
      text: "I've tried many AI video tools, but Ascension Studio stands out for its cinematic quality. The lighting, camera angles, and scene composition feel like they were directed by a professional filmmaker.",
    },
    {
      name: "Sophia Martinez",
      handle: "@sophiamartinez",
      text: "The export quality is incredible! I created a short film for my portfolio and the 4K output looks like it was shot on expensive equipment. Ascension Studio has leveled up my creative game.",
    },
    {
      name: "Daniel Kim",
      handle: "@danielkim",
      text: "What impressed me most was how the AI understands story structure. My scenes flow naturally from one to the next, creating a cohesive narrative that actually makes sense. Brilliant storytelling AI!",
    },
    {
      name: "Amanda Taylor",
      handle: "@amandataylor",
      text: "Ascension Studio turned my screenplay into a visual masterpiece. The AI captured the emotional beats perfectly, and the voice acting brought my characters to life. This is revolutionary for writers.",
    },
    {
      name: "Chris Johnson",
      handle: "@chrisjohnson",
      text: "The speed is unreal! I generated a complete movie trailer with 5 different scenes, custom characters, and professional voiceovers in under 45 minutes. This would have taken weeks traditionally.",
    },
    {
      name: "Nina Patel",
      handle: "@ninapatel",
      text: "Perfect for educational content! I created engaging video lessons with animated characters and clear narration. My students love the visual storytelling approach. Ascension Studio is a teaching tool of the future.",
    },
    {
      name: "Robert Davis",
      handle: "@robertdavis",
      text: "The attention to detail is astounding. From facial expressions to background elements, every frame feels intentional and cinematic. Ascension Studio has redefined what's possible with AI filmmaking.",
    },
  ];

  const TestimonialCard = ({
    testimonial,
  }: {
    testimonial: any;
    index: number;
  }) => (
    <div className="px-2">
      {" "}
      {/* Wrapper for spacing */}
      <div className="bg-neutral-950 rounded-xl p-4 sm:p-6 shadow-lg h-48 sm:h-56 flex flex-col justify-start transition-transform duration-200">
        <div>
          <div className="flex items-center gap-2">
            <div>
              <Avatar className="w-8 h-8 sm:w-10 sm:h-10" size="sm" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-white">
                {testimonial.name}
              </h3>
              <p className="text-xs sm:text-sm text-secondary-500">
                {testimonial.handle}
              </p>
            </div>
          </div>
        </div>
        <p className="text-gray-400 mt-3 sm:mt-4 overflow-hidden text-ellipsis line-clamp-3 text-sm sm:text-base leading-relaxed">
          {testimonial.text}
        </p>
      </div>
    </div>
  );

  return (
    <section className="text-white relative overflow-hidden w-full pt-16 font-montserrat px-4 sm:px-6">
      {/* Title Section */}
      <div className="flex flex-col gap-6 sm:gap-8 items-center justify-center mb-12 sm:mb-16 md:mb-20">
        <motion.h2
          animate={{
            opacity: 1,
            scale: 1,
          }}
          className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-semibold text-center items-center font-montserrat leading-tight"
          initial={{ opacity: 0, scale: 0.5 }}
          transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          viewport={{ amount: 0.3, once: true }}
        >
          What Creators Are Saying
        </motion.h2>

        <p className="text-center max-w-screen-lg px-4 sm:px-8 md:px-16 lg:px-20 text-secondary-500 text-base sm:text-lg md:text-xl leading-relaxed">
          From filmmakers to first-time storytellers, people are using Ascension
          Studio to turn their ideas into unforgettable cinematic experiences.
          Here&apos;s what they have to say.
        </p>
      </div>

      {/* Testimonials Slider */}
      <div className="max-w-screen-xl mx-auto flex flex-col gap-3.5 relative px-4 sm:px-6">
        {/* First Slider - Left to Right */}
        <div
          className="transition-opacity duration-300 hover:opacity-90"
          onMouseEnter={handleSlider1MouseEnter}
          onMouseLeave={handleSlider1MouseLeave}
        >
          <Slider ref={sliderRef1} {...sliderSettings}>
            {testimonials.map((testimonial, index) => (
              <TestimonialCard
                key={`slider1-${index}`}
                index={index}
                testimonial={testimonial}
              />
            ))}
          </Slider>
        </div>

        {/* Second Slider - Right to Left */}
        <div
          className="transition-opacity duration-300 hover:opacity-90"
          onMouseEnter={handleSlider2MouseEnter}
          onMouseLeave={handleSlider2MouseLeave}
        >
          <Slider ref={sliderRef2} {...sliderSettings} rtl>
            {testimonials.map((testimonial, index) => (
              <TestimonialCard
                key={`slider2-${index}`}
                index={index}
                testimonial={testimonial}
              />
            ))}
          </Slider>
        </div>

        {/* Gradient Overlays for smooth fade effect */}
        <div className="absolute left-0 top-0 w-32 h-full bg-gradient-to-r from-black to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 w-32 h-full bg-gradient-to-l from-black to-transparent z-10 pointer-events-none" />
      </div>
    </section>
  );
}
