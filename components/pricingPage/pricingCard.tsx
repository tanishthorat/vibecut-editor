import React from "react";
import { motion } from "framer-motion";
import { CircleCheckBig } from "lucide-react";
import { Button } from "@heroui/button";
import Image from "next/image";

import styles from "./pricingCard.module.css";

import { cn } from "@/utils/cn";

interface PricingFeature {
  text: string | React.ReactNode;
}

interface PricingCardProps {
  title: string;
  description: string;
  price: string | React.ReactNode;
  period?: string;
  features: PricingFeature[];
  popular?: boolean;
  buttonText: string;
  buttonAction: (planName: "BASIC" | "STANDARD" | "PRO") => void;
  bestOffer?: boolean;
  name: string;
}

const PricingCard: React.FC<PricingCardProps> = ({
  title,
  description,
  price,
  period = "/month",
  features,
  popular = false,
  bestOffer = false,
  buttonText,
  buttonAction,
  name,
}) => {
  return (
    <motion.div
      className={cn(
        `relative flex flex-col rounded-xl overflow-hidden min-h-full max-w-80 sm:max-w-96 md:w-full transition-all border border-gray-800 ${
          popular
            ? "bg-primary-500/70 text-white hover:border-primary-300"
            : "bg-[#030700] hover:border-primary-300"
        }`,
        styles.outer,
      )}
      whileHover={{
        scale: 1.02,
        transition: { duration: 0.2 },
      }}
    >
      {popular && (
        <div className="absolute z-10 top-0 right-0 text-center">
          <span className="bg-gradient-to-r from-amber-200 to-yellow-500 text-black/70 text-xs sm:text-sm px-3 sm:px-4 py-1 sm:py-2 rounded-bl-lg uppercase font-bold">
            MOST POPULAR
          </span>
        </div>
      )}

      {bestOffer && (
        <div className="absolute z-10 top-0 right-0 text-center">
          <span className="bg-gradient-to-r from-amber-200 via-yellow-500 to-pink-500 text-black/70 text-xs sm:text-sm px-3 sm:px-4 py-1 sm:py-2 rounded-bl-lg uppercase font-bold">
            Best offer
          </span>
        </div>
      )}
      {/* popular card gradient background */}
      {popular && (
        <div className="absolute top-0 left-20 sm:left-40 z-0 opacity-50">
          <Image
            alt="gradient"
            className="blur-2xl w-32 h-32 sm:w-[500px] sm:h-[500px]"
            height={500}
            src={"/images/css-gradient-blog-hero-image.webp"}
            width={500}
          />
          <Image
            alt="gradient"
            className="absolute top-0 right-0 z-0 h-20 sm:h-40 brightness-100 w-auto"
            height={300}
            src={"/images/popular-stars.png"}
            width={300}
          />
        </div>
      )}

      <div className="flex flex-col rounded-lg p-4 sm:p-6 lg:px-10 z-10">
        <h3
          className={cn(
            "text-xl sm:text-2xl font-bold",
            popular
              ? "bg-clip-text text-transparent bg-gradient-to-r from-[#00F0FF] to-primary"
              : bestOffer
                ? "bg-clip-text text-transparent bg-gradient-to-r from-pink-400 to-primary-100"
                : "",
          )}
        >
          {title}
        </h3>
        <p
          className={`mt-2 text-xs sm:text-sm ${popular ? "text-primary-100" : "text-primary-100"}`}
        >
          {description}
        </p>
        <div className="mt-3 sm:mt-4 flex items-baseline">
          {typeof price === "string" ? (
            <>
              <span className="text-2xl sm:text-3xl font-bold">{price}</span>
              <span
                className={`ml-1 text-xs sm:text-sm ${popular ? "text-secondary-200" : "text-secondary-600"}`}
              >
                {period}
              </span>
            </>
          ) : (
            price
          )}
        </div>
        <Button
          className={`mt-4 sm:mt-6 w-full font-semibold text-xs sm:text-sm py-2 sm:py-3 ${
            popular
              ? "bg-primary-100 text-[#214200] hover:bg-primary-200 hover:text-black/90"
              : "bg-primary-500 text-black/90 hover:bg-primary-700"
          }`}
          onPress={() => buttonAction(name as "BASIC" | "STANDARD" | "PRO")}
        >
          {buttonText}
        </Button>

        <hr className="mt-4 sm:mt-5 stroke-none border-primary-100" />

        <ul className="mt-4 sm:mt-6 space-y-2 sm:space-y-3">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start">
              <div
                className={`flex-shrink-0 mt-0.5 ${popular ? "text-primary-400" : "text-primary-400"}`}
              >
                <CircleCheckBig className="h-3 w-3 sm:h-4 sm:w-4" />
              </div>
              <span
                className={`ml-2 sm:ml-3 text-xs sm:text-sm ${popular ? "text-primary-100" : "text-primary-100"}`}
              >
                {feature.text}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
};

export default PricingCard;
