"use client";
import React, { Suspense, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Clapperboard, Image as ImageIcon, Music } from "lucide-react";
import { addToast, Button, Skeleton, Tooltip } from "@heroui/react";

import LenisProvider from "../LenisProvider";
import PublicNavbar from "../publicNavbar";
import ShinyText from "../headingText/shinyText";
import HeadingAnimated from "../headingText/headingAnimated";

import PricingPlans from "./pricingPlans";
import ComparisonTable from "./comparisonTable";
import Footer from "./footer";

import { useAuth } from "@/hooks/useAuth";
import { CREDIT_PACKAGES } from "@/config/pricing";

const creditUsage = [
  { name: "Image Generation", credits: 1, icon: <ImageIcon /> },
  { name: "Video Generation", credits: 20, icon: <Clapperboard /> },
  { name: "Audio Generation", credits: 5, icon: <Music /> },
];

const topUpOptions = CREDIT_PACKAGES;

function PricingPlansLoading() {
  return (
    <div className="px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl">
      <div className="hidden lg:grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="">
            <Skeleton className="w-full h-full rounded-sm" />
          </div>
        ))}
      </div>
      <div className="block lg:hidden">
        <div className="">
          <Skeleton className="w-full h-full rounded-sm" />
        </div>
      </div>
    </div>
  );
}

export default function PricingPage() {
  const { user, handlePurchaseCredits } = useAuth();
  const [showLoginToast, setShowLoginToast] = useState(false);

  const handlePurchase = (price: number) => {
    if (!user) {
      if (!showLoginToast) {
        setShowLoginToast(true);
        addToast({
          description: "Please login to purchase credits",
          color: "danger",
          timeout: 3000,
          shouldShowTimeoutProgress: true,
        });
        setTimeout(() => setShowLoginToast(false), 3000);
      }
    } else {
      handlePurchaseCredits(price);
    }
  };

  return (
    <LenisProvider>
      <PublicNavbar AlwaysVisible />
      <section className="mt-20 sm:mt-24 lg:mt-28 relative min-h-screen">
        <div className="absolute -inset-y-20 sm:-inset-y-24 lg:-inset-y-28 w-full h-full z-0">
          <Image
            fill
            priority
            alt="abstract background"
            className="object-cover w-full h-full opacity-35 saturate-[1.2]"
            src="/images/pricing-page-bg-2.webp"
          />
        </div>
        <div className="relative z-10" id="pricing-plans">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-8 sm:mb-12 lg:mb-16">
            <ShinyText
              className="bg-[#1a1a1a] border border-gray-700 text-primary-300 px-3 sm:px-4 py-1 rounded-full text-xs sm:text-sm font-medium cursor-pointer hover:border-[#0CF2A0]/50 transition-colors"
              text="PRICING"
            />
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold lg:text-5xl xl:text-6xl text-primary-100 my-4 sm:my-6 leading-tight">
              Plans Built for Every Creator&apos;s Journey
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-primary-200 max-w-2xl mx-auto px-2 sm:px-0">
              Whether you&apos;re just starting out with your first trailer or
              managing your own creative studio, we&apos;ve got a plan (and
              credits) that scale with your ambition.
            </p>
          </div>

          <Suspense fallback={<PricingPlansLoading />}>
            <PricingPlans />
          </Suspense>
        </div>
      </section>

      <section className="mt-16 sm:mt-20 lg:mt-28">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-8 sm:mb-12 lg:mb-16">
          <ShinyText
            className="bg-[#1a1a1a] border border-gray-700 text-primary-300 px-3 sm:px-4 py-1 rounded-full text-xs sm:text-sm font-medium cursor-pointer hover:border-[#0CF2A0]/50 transition-colors"
            text="PLAN COMPARISON"
          />
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold lg:text-5xl xl:text-6xl text-primary-100 my-4 sm:my-6 leading-tight">
            Compare Our Plans
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-primary-200 max-w-2xl mx-auto px-2 sm:px-0">
            From first-time creators to full-scale studios, choose the tier that
            matches your ambition compare features, speed, and credits to fuel
            your storytelling journey.
          </p>
        </div>

        <div className="mx-2 sm:mx-4">
          <ComparisonTable />
        </div>
      </section>

      <section className="my-16 sm:my-20 lg:my-28">
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-8 sm:mb-12 lg:mb-16"
          initial={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.5 }}
        >
          <ShinyText
            className="bg-[#1a1a1a] border border-gray-700 text-primary-300 px-3 sm:px-4 py-1 rounded-full text-xs sm:text-sm font-medium cursor-pointer hover:border-[#0CF2A0]/50 transition-colors uppercase"
            text={
              <span className="flex items-center justify-center">
                <span className="rounded-full mr-2">
                  <Image
                    alt="coin"
                    className=""
                    height={16}
                    src={"/apple-touch-icon.png"}
                    width={16}
                  />
                </span>
                Credit
              </span>
            }
          />
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold lg:text-5xl xl:text-6xl text-primary-100 my-4 sm:my-6 leading-tight">
            Credit Usage Breakdown
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-primary-200 max-w-2xl mx-auto px-2 sm:px-0">
            See exactly how many credits each feature costs—so you can plan your
            creativity without surprises.
          </p>
        </motion.div>

        {/* card */}

        <div className="max-w-screen-xl mx-auto px-2 sm:px-4">
          <div className="flex flex-col justify-center items-center bg-primary-900/5 rounded-2xl sm:rounded-3xl p-3 sm:p-4 gap-6 sm:gap-8">
            <div className="flex flex-col lg:flex-row w-full gap-6 sm:gap-8">
              <div className="w-full">
                <HeadingAnimated>Credit Usage</HeadingAnimated>
                <motion.div
                  className="bg-black p-3 sm:p-4 rounded-2xl sm:rounded-3xl w-full border border-primary-500/20 h-fit"
                  initial={{ opacity: 0, scale: 0.8 }}
                  viewport={{ once: true }}
                  whileInView={{
                    scale: 1,
                    opacity: 1,
                    transition: { duration: 0.5, ease: "circInOut" },
                  }}
                >
                  <motion.div
                    className="space-y-3 sm:space-y-4"
                    initial="hidden"
                    variants={{
                      hidden: { opacity: 1 },
                      visible: {
                        opacity: 1,
                        transition: {
                          staggerChildren: 0.2,
                        },
                      },
                    }}
                    viewport={{ once: true }}
                    whileInView="visible"
                  >
                    {creditUsage.map((item, index) => (
                      <motion.div
                        key={index}
                        className="flex items-center p-3 sm:p-4 rounded-lg bg-gradient-to-r from-[rgba(137,255,20,0.15)] to-neutral-900/5 group"
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        variants={{
                          hidden: { scale: 0, opacity: 0 },
                          visible: {
                            scale: 1,
                            opacity: 1,
                            transition: { duration: 0.5, ease: "circInOut" },
                          },
                        }}
                        whileHover={{ scale: 1.02 }}
                      >
                        <div
                          className="flex-shrink-0 mr-3 sm:mr-4 h-10 w-10 sm:h-12 sm:w-12 flex items-center justify-center rounded-full text-xl sm:text-2xl"
                          style={{
                            background: `linear-gradient(135deg, rgba(137,255,20,0.8) 0%, rgba(137,255,20,0.4) 100%)`,
                          }}
                        >
                          {item.icon}
                        </div>
                        <div className="flex-grow min-w-0">
                          <h3 className="font-medium text-white text-sm sm:text-base">
                            {item.name}
                          </h3>
                          <div className="text-xs sm:text-sm text-primary-100">
                            Cost per generation
                          </div>
                        </div>
                        <div className="text-lg sm:text-2xl font-bold flex items-center text-primary-500 ml-2 sm:ml-0 flex-shrink-0">
                          <Image
                            alt="credit-coin"
                            className="group-hover:animate-spin-once w-8 h-8 sm:w-12 sm:h-12 lg:w-[50px] lg:h-[50px]"
                            height={50}
                            src={"/images/token.webp"}
                            width={50}
                          />
                          <span className="ml-1 sm:ml-2">{item.credits}</span>
                          <span className="ml-1 text-xs sm:text-sm font-normal text-primary-100">
                            credits
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                </motion.div>
              </div>
              <div className="w-full">
                <HeadingAnimated>Top-Up Options</HeadingAnimated>
                <motion.div
                  className="bg-black p-3 sm:p-4 rounded-2xl sm:rounded-3xl w-full border border-primary-500/20 h-fit"
                  initial={{ opacity: 0, scale: 0.8 }}
                  viewport={{ once: true }}
                  whileInView={{
                    scale: 1,
                    opacity: 1,
                    transition: { duration: 0.5, ease: "circInOut" },
                  }}
                >
                  <motion.div
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4"
                    initial="hidden"
                    variants={{
                      hidden: { opacity: 1 },
                      visible: {
                        opacity: 1,
                        transition: {
                          staggerChildren: 0.2,
                        },
                      },
                    }}
                    viewport={{ once: true }}
                    whileInView="visible"
                  >
                    {topUpOptions.map((option, index) => (
                      <Tooltip
                        key={index}
                        showArrow
                        className="capitalize text-black"
                        color="primary"
                        content={`Buy ${option.credits} credits for $${option.price}`}
                      >
                        <motion.div
                          key={index}
                          className="relative p-3 sm:p-4 rounded-lg cursor-pointer transition-all duration-300 group bg-neutral-900/5 border border-neutral-900/5 hover:border-primary-500 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3"
                          variants={{
                            hidden: { scale: 0, opacity: 0 },
                            visible: {
                              scale: 1,
                              opacity: 1,
                              transition: { duration: 0.5, ease: "circInOut" },
                            },
                          }}
                          onClick={() => handlePurchase(option.price)}
                        >
                          <div className="flex-shrink-0">
                            <Image
                              alt="credit-coin"
                              className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20"
                              height={100}
                              src={"/images/green-treasure.webp"}
                              width={100}
                            />
                          </div>
                          <div className="text-center sm:text-left flex-1">
                            <div className="text-base sm:text-lg lg:text-xl font-bold mb-1 text-primary-100">
                              ${option.price}
                            </div>
                            <div className="text-lg sm:text-xl lg:text-2xl font-bold text-primary-500 flex items-center justify-center sm:justify-start gap-1">
                              <span>{option.credits}</span>
                              <span className="text-xs sm:text-sm font-normal text-primary-100">
                                credits
                              </span>
                            </div>
                            {option.originalCredits && (
                              <div className="text-xs text-primary-100/60 line-through">
                                {option.originalCredits} credits
                              </div>
                            )}
                          </div>
                        </motion.div>
                      </Tooltip>
                    ))}
                  </motion.div>
                </motion.div>
              </div>
            </div>
            <motion.div
              className="flex flex-col lg:flex-row justify-between items-center bg-black p-3 sm:p-4 rounded-2xl sm:rounded-3xl w-full border border-primary-500/20 gap-4 sm:gap-6"
              initial={{ opacity: 0, y: 20 }}
              viewport={{ once: true }}
              whileInView={{
                y: 0,
                opacity: 1,
                transition: { duration: 0.5 },
              }}
            >
              <div className="flex flex-col gap-3 sm:gap-4 text-center lg:text-left">
                <p className="max-w-xs sm:max-w-md lg:max-w-lg text-primary-200 text-sm sm:text-base lg:text-lg">
                  Unlock the full power of our platform by purchasing credits.
                  Grab the best deals available right now!
                </p>

                <Button
                  className="bg-primary-500 text-black px-8 sm:px-12 lg:px-16 py-2 sm:py-3 font-bold rounded-full text-xs sm:text-sm hover:bg-primary-400 transition-all shadow-[0_0_20px_rgba(137,255,20,0.3)] hover:shadow-[0_0_30px_rgba(137,255,20,0.5)] w-fit mx-auto lg:mx-0"
                  onPress={() => {
                    const element = document.getElementById("pricing-plans");

                    if (element) {
                      element.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }
                  }}
                >
                  Buy Now
                </Button>
              </div>

              <div className="relative flex-shrink-0">
                <Image
                  alt="credit-coin"
                  className="saturate-150 mx-0 lg:mx-20 z-[2] absolute w-20 h-20 sm:w-32 sm:h-32 lg:w-[150px] lg:h-[150px]"
                  height={150}
                  src={"/images/green-token.webp"}
                  width={150}
                />
                <Image
                  alt="credit-coin"
                  className="saturate-150 mx-0 lg:mx-20 z-[1] relative -inset-0.5 w-20 h-20 sm:w-32 sm:h-32 lg:w-[150px] lg:h-[150px]"
                  height={150}
                  src={"/images/credit-brick.png"}
                  width={150}
                />
                <Image
                  alt="gradient"
                  className="blur-2xl absolute top-2 lg:top-4 lg:left-20 z-0 opacity-20 animate-pulse w-20 h-20 sm:w-32 sm:h-32 lg:w-[150px] lg:h-[150px]"
                  height={150}
                  src={"/images/css-gradient-blog-hero-image.webp"}
                  width={150}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </LenisProvider>
  );
}
