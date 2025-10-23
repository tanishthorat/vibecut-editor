"use client";

import React from "react";
import { useNextStep, CardComponentProps } from "nextstepjs";
import { Button, Card, CardFooter, CardHeader, CardBody } from "@heroui/react";
import { useRouter } from "next/navigation";

import { h7 } from "../primitives";

import { cn } from "@/utils/cn";
import { useAppDispatch } from "@/store";

const TourCard = ({
  step,
  currentStep,
  totalSteps,
  nextStep,
  prevStep,
  skipTour,
  arrow,
}: CardComponentProps) => {
  const { closeNextStep, isNextStepVisible, currentTour, setCurrentStep } =
    useNextStep();
  const router = useRouter();

  const dispatch = useAppDispatch();

  const handleCloseTour = () => {
    closeNextStep();
  };

  const handlePrevStep = () => {
    prevStep();
  };

  const handleNextStep = () => {
    // Check for skip conditions and handle them
  };

  const isNextStepReady = () => {
    return true;
  };

  const isPrevStepReady = () => {
    return true;
  };

  const isWelcomeStep = currentTour === "mainTour" && currentStep === 0;

  return (
    <div className="relative">
      <Card
        isBlurred
        className="min-w-0 max-w-64 lg:max-w-md w-screen bg-neutral-950 border border-primary-700/50 shadow-xl p-3 lg:p-4"
      >
        <div className="w-full flex justify-end">
          {step?.showSkip && (
            <Button
              className={cn(
                "text-neutral-400 hover:text-neutral-300 hover:bg-neutral-800",
              )}
              size="sm"
              variant="flat"
              onPress={handleCloseTour}
            >
              Skip
            </Button>
          )}
        </div>
        <CardHeader className="p-0 lg:p-3 pb-3 flex items-center justify-center">
          <div className="flex items-center justify-center text-center gap-3">
            {/* {step.icon && (
              <div className="text-primary-500 text-xl">{step.icon}</div>
            )} */}
            <h3 className={h7("lg:text-lg font-semibold text-white")}>
              {step?.title}
            </h3>
          </div>
        </CardHeader>

        <CardBody className="p-0 lg:p-3 pb-3">
          <div className="text-neutral-300 text-sm lg:text-base leading-relaxed mb-4">
            {step?.content}
          </div>

          {isWelcomeStep && (
            <div className="text-center w-full">
              <Button
                className="text-black font-medium w-full mt-4"
                color="primary"
                onPress={handleNextStep}
              >
                Start Tour
              </Button>
            </div>
          )}

          {/* Step counter */}
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-3">
            {/* <span>
              Step {currentStep + 1} of {totalSteps}
            </span> */}
            {/* <div className="flex gap-1">
              {Array.from({ length: totalSteps }, (_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full ${
                    i <= currentStep ? "bg-primary-500" : "bg-neutral-600"
                  }`}
                />
              ))}
            </div> */}
          </div>
        </CardBody>

        <CardFooter
          className={cn(
            " p-0 lg:p-3 pt-0 flex justify-between items-center",
            isWelcomeStep && "flex-row-reverse",
          )}
        >
          {step?.showControls && (
            <div
              className={cn(
                "flex gap-2 justify-between items-center w-full",
                currentStep > 0 ? "justify-between" : "justify-end",
              )}
            >
              {currentStep > 0 && (
                <Button
                  className="border-neutral-600 text-neutral-300 hover:bg-neutral-800 hover:border-neutral-500"
                  isDisabled={!isPrevStepReady()}
                  size="md"
                  variant="bordered"
                  onPress={() => {
                    if (!isPrevStepReady()) {
                      return;
                    }
                    handlePrevStep();
                  }}
                >
                  Previous
                </Button>
              )}

              {/* {isNextStepReady() && ( */}
              <Button
                className="bg-primary-500 hover:bg-primary-700 text-black font-medium"
                isDisabled={!isNextStepReady()}
                size="md"
                onPress={handleNextStep}
              >
                {step?.nextRoute && currentStep > 0 ? "Continue" : "Next"}
              </Button>
            </div>
          )}
        </CardFooter>
      </Card>

      <div
        className="text-primary
      -900"
      >
        {arrow}
      </div>
    </div>
  );
};

export default TourCard;
