"use client";

import React, { useState } from "react";
import { Button } from "@heroui/button";
import { HiArrowLeft, HiArrowRight } from "react-icons/hi2";
import { useRouter } from "next/navigation";

import OnboardingBackground from "@/components/backgrounds/onboarding_bg";
import { b1, b2, h5 } from "@/components/primitives";

const options = [
  "Youtube",
  "LinkedIn",
  "Instagram",
  "Facebook",
  "Friend/Colleague",
  "Google Search",
  "GPT Store",
  "TikTok",
  "Others",
];

const DiscoverySelection: React.FC = () => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const router = useRouter();

  return (
    <div className="w-screen h-screen fixed flex items-center justify-center overflow-hidden">
      <OnboardingBackground>
        <div className="relative z-20 flex flex-col items-center justify-center text-white px-6 max-w-3xl w-full mx-auto h-screen">
          <h1 className={h5({ class: "font-semibold text-center" })}>
            How did you discover Ascension Studio?
          </h1>
          <p className={b2({ class: "font-normal text-center" })}>
            Your response helps us improve and reach more creators.
          </p>
          <div className="grid grid-cols-3 gap-6 w-full mt-14">
            {options.map((option) => (
              <Button
                key={option}
                className={b1({
                  class: `h-[75px] bg-[#1A1A1A] bg-opacity-50 backdrop-blur-[5.800000190734863px] font-semibold rounded-[36px] ${selectedOption == option ? "border border-primary-500 text-primary-500 border-opacity-75" : "text-white"}`,
                })}
                style={
                  selectedOption === option
                    ? {
                        background:
                          "linear-gradient(#1A1A1A, #1A1A1A) padding-box, linear-gradient(180deg, rgba(158, 255, 62, 0.75) 25%, rgba(158, 255, 62, 0.25) 85%) border-box",
                        border: "1px solid transparent",
                      }
                    : {}
                }
                variant="bordered"
                onPress={() => setSelectedOption(option)}
              >
                {option}
              </Button>
            ))}
          </div>
          <div className="flex justify-between w-full mt-20">
            <Button
              className={b2({
                class:
                  "rounded-[36px] w-full h-12 max-w-44 py-3 border-secondary-100 font-semibold",
              })}
              startContent={<HiArrowLeft />}
              variant="bordered"
              onPress={() => {
                router.back();
              }}
            >
              Back
            </Button>
            <Button
              className={b2({
                class:
                  "rounded-[36px] w-auto h-12  py-3 border-secondary-100 font-semibold",
              })}
              variant="bordered"
              onPress={() => {
                // to handle prevent redirecting to sign or use  window.location.href = "/dashboard";
                router.push("/dashboard?forceReload=true");
              }}
            >
              Skip
            </Button>
            <Button
              className={b2({
                class:
                  "rounded-[36px] w-full h-12 max-w-44 py-3 bg-primary-500 text-black font-semibold disabled:bg-primary-800",
              })}
              disabled={!selectedOption}
              endContent={<HiArrowRight />}
              variant="bordered"
              onPress={() => {
                // to handle prevent redirecting to sign or use  window.location.href = "/dashboard";
                router.push("/dashboard?forceReload=true");
              }}
            >
              Next
            </Button>
          </div>
        </div>
      </OnboardingBackground>
    </div>
  );
};

export default DiscoverySelection;
