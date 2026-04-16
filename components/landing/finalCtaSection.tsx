import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Image from "next/image";

import ctaBackground from "@/public/images/cta_container.webp";

export default function FinalCtaSection() {
  return (
    <section className="flex flex-col justify-center items-center py-16 sm:py-20 md:py-24 px-4 sm:px-6 max-w-screen-xl mx-auto font-montserrat">
      {/* CTA Card */}
      <motion.div
        className="relative rounded-2xl sm:rounded-3xl p-8 sm:p-12 md:p-16 text-center w-full max-w-screen-xl shadow-2xl overflow-hidden"
        initial={{ opacity: 0, y: 50 }}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
        viewport={{ once: true }}
        whileInView={{ opacity: 1, y: 0 }}
      >
        {/* Background Image */}
        <Image
          fill
          alt=""
          className="object-cover"
          loading="lazy"
          placeholder="blur"
          quality={85}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1200px"
          src={ctaBackground}
        />

        {/* Content overlay */}
        <div className="relative z-10">
          {/* Logo/Icon */}
          <motion.div
            className="flex justify-center mb-6 sm:mb-8"
            initial={{ scale: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            viewport={{ once: true }}
            whileInView={{ scale: 1 }}
          >
            <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 flex items-center justify-center">
              <Image
                alt="ascension studio"
                className="w-full h-full object-contain"
                height={200}
                loading="lazy"
                src="/android-chrome-512x512.png"
                width={200}
              />
            </div>
          </motion.div>

          {/* Title */}
          <motion.h2
            className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 sm:mb-8 leading-tight"
            initial={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            viewport={{ once: true }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            Start Creating Your
            <br />
            Movie Now
          </motion.h2>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            <Link href="/dashboard">
              <motion.button
                className="bg-black text-white px-6 sm:px-8 py-2 sm:py-3 rounded-full text-sm sm:text-base md:text-lg font-semibold hover:bg-neutral-950 transition-all duration-300 flex items-center gap-2 mx-auto shadow-lg border border-primary"
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 0 30px rgba(0, 0, 0, 0.3)",
                }}
                whileTap={{ scale: 0.98 }}
              >
                Generate My First Scene
                <svg
                  className="w-4 h-4 sm:w-5 sm:h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M17 8l4 4m0 0l-4 4m4-4H3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                  />
                </svg>
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
