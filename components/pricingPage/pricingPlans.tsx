import React, { useEffect } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { motion } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import PricingCard from "./pricingCard";
import FaqIconBtn from "./faqIconBtn";

import { useAuth } from "@/hooks/useAuth";
import { CONTACT_INFO } from "@/config/contact";

const PricingPlans = () => {
  const { changeUserPlan, user, isLoading } = useAuth();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Wait for user to be loaded before executing plan change
    if (isLoading) return;

    const shouldExecute = searchParams.get("executePlan");
    const planFromUrl = searchParams.get("plan");

    if (shouldExecute === "true" && planFromUrl && user) {
      const validPlan = planFromUrl.toUpperCase() as
        | "BASIC"
        | "STANDARD"
        | "PRO";

      changeUserPlan(validPlan);
    }
  }, [searchParams, isLoading]);

  const handleGetStarted = (planName: "BASIC" | "STANDARD" | "PRO") => {
    changeUserPlan(planName);
  };

  // const handleContactUs = () => {
  //   console.log("Contact Us clicked");
  // };

  const sliderSettings = {
    dots: true,
    infinite: false,
    speed: 300,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: false,
    autoplay: false,
    pauseOnHover: false,
    pauseOnFocus: false,
    lazyLoad: "ondemand" as const,
    adaptiveHeight: true,
  };

  // Animation variants for the parent container
  const containerVariants = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  // Animation variants for the children
  const childVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  // Pricing card data
  const basicPlan = {
    name: "BASIC",
    title: "Basic Plan",
    description:
      "Ideal if you're just starting out or experimenting before going premium",
    price: (
      <>
        <span className="text-3xl font-bold">$0</span>
        <span className={`ml-1 text-sm text-secondary-600 `}>/month</span>
        <span className="text-primary ml-1">Free Plan</span>
      </>
    ),

    features: [
      { text: "Free to generate" },
      { text: "Download with a watermark" },
      { text: "No credits needed" },
      { text: "Users can generate one full movie trailer" },
      { text: "Low-resolution export (720p)" },
      { text: "Save and edit draft once per project" },
    ],
    buttonText: user?.plan === "BASIC" ? "Current Plan" : "Get Started",
    buttonAction: handleGetStarted,
    delay: 1,
  };

  const standardPlan = {
    name: "STANDARD",
    title: "Standard Plan",
    description:
      "Best for creators watermark-free downloads. With 1000 credits and essential features",
    price: "$20",
    features: [
      {
        text: (
          <span className="flex gap-2 items-center">
            Generate unlimited trailers, videos{" "}
            <FaqIconBtn
              content={
                <p className="max-w-52 text-xs p-2 text-left">
                  You can generate as many trailers or videos as you want as
                  long as you have enough credits. Just top up and keep creating
                  without limits!
                </p>
              }
            />
          </span>
        ),
      },
      { text: "Download content without watermark" },
      { text: "1000 credits per month included" },
      { text: "Access to project history and saved drafts" },
      { text: "Voiceover using AI voice packs" },
      { text: "Export video in HD (1080p) resolution" },
      { text: "Standard-speed generation (no public queue delays)" },
    ],
    buttonText: user?.plan === "STANDARD" ? "Current Plan" : "Go Standard",
    buttonAction: handleGetStarted,
    popular: true,
    delay: 2,
  };

  const proPlan = {
    name: "PRO",
    bestOffer: true,
    title: "Pro plan",
    description:
      "Designed for power users who want speed, volume, and priority. With 5000 credits.",
    price: "$50",
    features: [
      { text: "Everything in Standard — with premium speed & freedom" },
      { text: "5000 credits per month included" },
      { text: "High-speed generation (top-tier priority queue)" },
      { text: "All downloads without watermark" },
      { text: "Access to advanced controls" },
      { text: "Early access to new tools and features" },
      { text: "High-resolution outputs (1080p and up)" },
      { text: "Seamless multi-format export options" },
      { text: "Credit pack included monthly or pay-as-you-go option" },
    ],
    buttonText: user?.plan === "PRO" ? "Current Plan" : "Go Pro",
    buttonAction: handleGetStarted,
    delay: 3,
  };

  return (
    <div className="px-2 sm:px-4 lg:px-8 mx-auto max-w-7xl">
      {/* For screens smaller than lg, use the slider */}
      <div className="block lg:hidden">
        <Slider {...sliderSettings}>
          <div className="px-2">
            <div className="flex justify-center">
              <PricingCard {...basicPlan} />
            </div>
          </div>
          <div className="px-2">
            <div className="flex justify-center">
              <PricingCard {...standardPlan} />
            </div>
          </div>
          <div className="px-2">
            <div className="flex justify-center">
              <PricingCard {...proPlan} />
            </div>
          </div>
        </Slider>
      </div>

      {/* For screens lg and above, use the grid layout */}
      <motion.div
        className="hidden lg:grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-8"
        initial="hidden"
        variants={containerVariants}
        viewport={{ once: true }}
        whileInView="visible"
      >
        <motion.div className="relative" variants={childVariants}>
          <PricingCard {...basicPlan} />
        </motion.div>

        <motion.div className="relative" variants={childVariants}>
          <PricingCard {...standardPlan} />
        </motion.div>

        <motion.div className="relative" variants={childVariants}>
          <PricingCard {...proPlan} />
        </motion.div>
      </motion.div>

      {/* Studio Plan */}
      <div className="flex justify-center mt-6 sm:mt-8">
        <div className="flex justify-between items-center bg-gradient-to-bl from-primary/40 via-primary-400/50 to-cyan-400/40 p-4 sm:p-6 lg:p-10 rounded-lg max-w-7xl w-full border border-primary-900/50 backdrop-blur-sm">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 w-full">
            <div className="space-y-3 sm:space-y-4 text-center md:text-left">
              <h3 className="max-w-xs lg:max-w-lg text-white text-lg sm:text-xl font-bold">
                Personal Studio Plan / Enterprise Plan
              </h3>
              <p className="max-w-xs text-center md:text-left lg:max-w-3xl text-white/80 text-sm sm:text-base">
                A premium, tailored experience for brands or creators with
                large-scale needs. Reach out to build your custom plan maximum
                flexibility, priority service, and all the power you&apos;ll
                ever need
              </p>
            </div>

            <Link
              className="bg-primary-100 text-primary-900 px-8 sm:px-12 lg:px-16 py-2 sm:py-3 font-bold rounded-full text-xs sm:text-sm hover:bg-primary-200 transition-all hover:shadow-lg whitespace-nowrap"
              href={`mailto:${CONTACT_INFO.supportEmail}`}
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingPlans;
