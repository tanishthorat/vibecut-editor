"use client";

import React, { useEffect } from "react";
import { useNextStep, CardComponentProps } from "nextstepjs";
import { Button, Card, CardFooter, CardHeader, CardBody } from "@heroui/react";
import { useRouter } from "next/navigation";

import { h7 } from "../primitives";

import { useProject } from "@/hooks/useProject";
import { cn } from "@/utils/cn";
import { useAppDispatch } from "@/store";
import { setWebTourActive } from "@/store/slices/projectSlice";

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
  const {
    currentProject,
    currentProjectData,
    hasUnsavedChanges,
    isWebTourActive,
    isScriptEditing,
  } = useProject();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!isWebTourActive) {
      closeNextStep();
    }
  }, [isWebTourActive]);

  const handleCloseTour = () => {
    closeNextStep();
    dispatch(setWebTourActive(false));
  };

  const getStepsToSkip = (): number | null => {
    if (currentTour === "trailer-script-tour") {
      const characterStep = currentProjectData?.steps.find(
        (step) => step.id === "character",
      );
      const isCharacterGenCompletedOrInProgress =
        characterStep?.status === "completed" ||
        characterStep?.status === "in_progress";

      if (isCharacterGenCompletedOrInProgress) {
        switch (currentStep) {
          case 0:
            return 2;

          default:
            break;
        }

        return null;
      }
    } else if (currentTour === "trailer-character-tour") {
      const sceneStep = currentProjectData?.steps.find(
        (step) => step.id === "scene",
      );
      const isInProgress =
        sceneStep?.status === "completed" ||
        sceneStep?.status === "in_progress";

      if (isInProgress) {
        switch (currentStep) {
          case 0:
            return 2;
          case 1:
            return 1;
          case 2:
            return 0;
          default:
            break;
        }

        return null;
      }
      const characterStep = currentProjectData?.steps.find(
        (step) => step.id === "character",
      );

      if (currentStep === 0 && characterStep?.status === "completed") {
        return 2;
      }
    }

    return 0;
  };
  const getPreviousStepsToSkip = (): number | null => {
    if (currentTour === "trailer-script-tour") {
      const characterStep = currentProjectData?.steps.find(
        (step) => step.id === "character",
      );
      const isCharacterGenCompletedOrInProgress =
        characterStep?.status === "completed" ||
        characterStep?.status === "in_progress";

      if (isCharacterGenCompletedOrInProgress) {
        switch (currentStep) {
          case 2:
            return 2;

          default:
            break;
        }

        return null;
      }
    }

    return null;
  };

  const handlePrevStep = () => {
    const stepsToSkip = getPreviousStepsToSkip();

    if (stepsToSkip) {
      setCurrentStep(currentStep - stepsToSkip);

      return;
    } else {
      prevStep();
    }
  };

  const handleNextStep = () => {
    // Check for skip conditions and handle them
    const stepsToSkip = getStepsToSkip();

    if (stepsToSkip) {
      // Skip multiple steps at once
      // for (let i = 0; i < stepsToSkip; i++) {
      //   setTimeout(() => nextStep(), i * 50);
      // }
      setCurrentStep(currentStep + stepsToSkip);

      return;
    }

    // Regular step navigation
    if (step?.nextRoute && currentProject?.id && currentTour !== "mainTour") {
      const fullRoute = `/projects/${currentProject.id}${step.nextRoute}`;

      router.push(fullRoute);
    } else {
      nextStep();
    }
  };

  const isNextStepReady = () => {
    if (currentTour === "trailer-audio-tour") {
      switch (currentStep) {
        case 0:
          return true;
        case 1:
          return false;
        case 2:
          return false;
        default:
          return true;
      }
    }

    if (currentTour === "trailer-scene-tour") {
      switch (currentStep) {
        case 1:
          return (
            currentProjectData?.steps.find((step) => step.id === "scene")
              ?.status === "completed"
          );

        // return true; // bypass for now

        default:
          break;
      }

      return true;
    }

    // Handle character tour specifically
    if (currentTour === "trailer-character-tour") {
      const characterStep = currentProjectData?.steps.find(
        (step) => step.id === "character",
      );

      switch (currentStep) {
        case 0: // Step 2: Edit Character Descriptions
          return true; // Allow editing descriptions
        case 1: // Step 3: Regenerate Updated Characters
          return characterStep?.status === "completed";
        case 2: // Step 4: Continue to Scene Generation
          // Only allow if character step is completed

          return characterStep?.status === "completed";

        default:
          return true;
      }
    }

    // Handle script tour
    if (currentTour === "trailer-script-tour") {
      switch (currentStep) {
        case 0: // Step 1: Overview of Script Editor
          return true;
        case 1: // Step 2: Save Your Script Changes
          return true;
        case 2: // Step 3: Move to next step (navigate to character)
          return true;
        default:
          return true;
      }
    }

    if (currentTour === "trailer-script-edit-tour") {
      switch (currentStep) {
        case 0:
          return !isScriptEditing;
        case 1:
          return !hasUnsavedChanges;
        case 2:
          return !hasUnsavedChanges;
        default:
          return true;
      }
    }

    // Handle prompt tour
    if (currentTour === "trailer-prompt-tour") {
      switch (currentStep) {
        case 0: // Step 1: Overview of Prompt Editor
          return true;
        case 1: // Step 2: Save Your Prompt Changes
          return false;
      }
    }

    // Handle main tour (dashboard onboarding)
    if (currentTour === "mainTour") {
      switch (currentStep) {
        case 0: // Welcome step
          return true;
        case 1: // Create project step - might need user to actually click the card
          return false; // Disable until user interacts with new project card
        case 2: // Name project step - might need validation
          return true; // Disable until project name is entered
        case 3: // Launch project step
          return false; // Disable until ready to create
        default:
          return true;
      }
    }

    // Default fallback
    return true;
  };

  const isPrevStepReady = () => {
    switch (currentStep) {
      case 0:
        // First step, no previous step available
        return false;

      case 1:
        // Can always go back to step 0
        return true;

      case 2:
        if (currentTour === "mainTour") {
          return false;
        }

        // For other tours, check if we can go back based on project state
        if (currentTour === "trailer-character-tour") {
          const sceneStep = currentProjectData?.steps.find(
            (step) => step.id === "scene",
          );
          const isInProgress =
            sceneStep?.status === "completed" ||
            sceneStep?.status === "in_progress";

          return !isInProgress;
        }

        // Default: allow going back for other tours
        return true;

      default:
        return true;
    }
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
