"use client";

import { Button, Spinner } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useProject } from "@/hooks/useProject";

interface ProgressBarProps {
  currentStep?: number;
  isFilm?: boolean;
  isLoading?: boolean;
}

const CheckIcon = () => (
  <svg
    fill="none"
    height="24"
    viewBox="0 0 28 28"
    width="28"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g clipPath="url(#clip0_303_30)">
      <path
        d="M14 28C21.732 28 28 21.732 28 14C28 6.26801 21.732 0 14 0C6.26801 0 0 6.26801 0 14C0 21.732 6.26801 28 14 28Z"
        fill="#89FF14"
      />
      <path
        d="M18.9738 11.8415L13.1097 17.7056C12.6826 18.1327 11.9902 18.1327 11.5631 17.7056L9.02617 15.1687C8.59906 14.7416 8.59906 14.0492 9.02617 13.6221C9.45328 13.195 10.1456 13.195 10.5727 13.6221L12.3364 15.3858L17.4273 10.2949C17.8544 9.86781 18.5467 9.86781 18.9738 10.2949C19.4009 10.722 19.4009 11.4144 18.9738 11.8415ZM23.5703 14C23.5703 19.2855 19.2855 23.5703 14 23.5703C8.71445 23.5703 4.42969 19.2855 4.42969 14C4.42969 8.71445 8.71445 4.42969 14 4.42969C19.2855 4.42969 23.5703 8.71445 23.5703 14ZM21.3828 14C21.3828 9.9225 18.0775 6.61719 14 6.61719C9.9225 6.61719 6.61719 9.9225 6.61719 14C6.61719 18.0775 9.9225 21.3828 14 21.3828C18.0775 21.3828 21.3828 18.0775 21.3828 14Z"
        fill="black"
      />
    </g>
    <defs>
      <clipPath id="clip0_303_30">
        <rect fill="white" height="28" width="28" />
      </clipPath>
    </defs>
  </svg>
);

const allSteps = [
  { id: "generate", label: "Script Generation", number: 1 },
  { id: "character", label: "Characters Generation", number: 2 },
  { id: "scene", label: "Scene Generation", number: 3 },
  { id: "audio", label: "Audio Generation", number: 4 },
  { id: "export", label: "Export Video", number: 5 },
];

export default function ProgressBar({
  currentStep = 1,
  isFilm = false,
  isLoading = false,
}: ProgressBarProps) {
  const {
    currentProject,
    script,
    storyboard,
    assets,
    recalculateProjectSteps,
    currentProjectData,
  } = useProject();

  const router = useRouter();

  // Recalculate project steps when component mounts or project data changes
  useEffect(() => {
    if (currentProject && recalculateProjectSteps) {
      recalculateProjectSteps();
    }
  }, [currentProject, recalculateProjectSteps]);

  const steps = isFilm
    ? allSteps
        .filter((step) => step.id !== "audio")
        .map((step, index) => ({
          ...step,
          number: index + 1,
          label:
            step.id === "generate"
              ? "Storyboard Generation"
              : step.id === "complete"
                ? "Edit Video"
                : step.label,
        }))
    : allSteps;

  // Update active component based on currentStep
  const getActiveComponent = () => {
    if (isFilm) {
      switch (currentStep) {
        case 1:
          return "generate";
        case 2:
          return "character";
        case 3:
          return "scene";
        case 4:
          return "export";
        default:
          return "generate";
      }
    } else {
      switch (currentStep) {
        case 1:
          return "generate";
        case 2:
          return "character";
        case 3:
          return "scene";
        case 4:
          return "audio";
        case 5:
          return "export";
        default:
          return "generate";
      }
    }
  };

  const getStepStatus = (stepId: string) => {
    if (!currentProject) return false;

    if (isFilm) {
      switch (stepId) {
        case "generate":
          return !!(storyboard?.id && storyboard?.title);

        case "character":
          const characterStep = currentProjectData?.steps.find(
            (step) => step.id === "character",
          );

          return characterStep?.status === "completed";

        case "scene":
          // Fixed: Check if scene step is completed properly
          const sceneStep = currentProjectData?.steps.find(
            (step) => step.id === "scene",
          );

          return sceneStep?.status === "completed";

        case "export":
          return !!assets?.mergedVideo;

        default:
          return false;
      }
    } else {
      switch (stepId) {
        case "generate":
          return !!(script?.id && script?.title);

        case "character":
          const characterStep = currentProjectData?.steps.find(
            (step) => step.id === "character",
          );

          return characterStep?.status === "completed";

        case "scene":
          const scenes = script?.scenes || [];

          if (scenes.length === 0) return false;
          const scenesWithVideos = scenes.filter(
            (scene: any) => scene.video_url,
          );

          return scenesWithVideos.length === scenes.length;

        case "audio":
          const audioStep = currentProjectData?.steps.find(
            (step) => step.id === "audio",
          );

          return (
            audioStep?.status === "completed" ||
            audioStep?.status === "in_progress"
          );

        case "export":
          return (
            currentProjectData?.steps.find((step) => step.id === "export")
              ?.status === "completed"
          );

        default:
          return false;
      }
    }
  };

  // Determine if a step is the current active step
  const isActiveStep = (stepId: string) => {
    return stepId === getActiveComponent();
  };

  // Fixed: Proper step enablement logic
  const isStepEnabled = (stepId: string) => {
    if (!currentProject) return false;

    if (isFilm) {
      switch (stepId) {
        case "generate":
          return true; // First step is always enabled
        case "character":
          // Enable when generate step is completed OR when it's the current active step
          return getStepStatus("generate") || isActiveStep("character");
        case "scene":
          // Only enable when character step is completed (remove OR condition)
          return getStepStatus("character");
        case "export":
          // Only enable when scene step is completed (remove OR condition)
          return getStepStatus("scene");
        default:
          return false;
      }
    } else {
      switch (stepId) {
        case "generate":
          return true; // First step is always enabled
        case "character":
          // Enable when generate step is completed OR when it's the current active step
          return getStepStatus("generate") || isActiveStep("character");
        case "scene":
          // Only enable when character step is completed (remove OR condition)
          return getStepStatus("character");
        case "audio":
          // Only enable when scene step is completed (remove OR condition)
          return getStepStatus("scene");
        case "export":
          // Only enable when audio step is completed (remove OR condition)
          return getStepStatus("audio");
        default:
          return false;
      }
    }
  };

  return (
    <div className="flex justify-center items-center gap-0 md:gap-1 my-3 ">
      {steps.map((step, index) => {
        const isCompleted = getStepStatus(step.id);
        const isActive = isActiveStep(step.id);
        const isEnabled = isStepEnabled(step.id);

        return (
          <div key={step.id} className="flex items-center">
            <Button
              className={`flex h-auto lg:h-min hover:scale-105  rounded-2xl lg:flex-row items-center p-2 lg:p-1.5 lg:px-2 gap-0 md:gap-1 border  lg:rounded-full ${isCompleted ? "border-primary-500 bg-primary-500 bg-opacity-20 text-primary-500" : isActive ? "border-warning-500 bg-warning-500 bg-opacity-20 text-warning-500" : ""}`}
              isDisabled={!isEnabled && !isCompleted}
              startContent={
                isCompleted ? (
                  <CheckIcon />
                ) : isActive && isLoading ? (
                  <Spinner color="current" size="sm" />
                ) : (
                  <div
                    className={`w-6 h-6 min-w-0 p-0 rounded-full flex items-center justify-center text-base font-medium disabled:opacity-100
                    ${isCompleted ? "" : isActive ? "bg-warning-500 text-black" : "bg-white text-black"}
                    ${!isEnabled && !isCompleted ? "cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    {step.number}
                  </div>
                )
              }
              variant="light"
              onPress={() => {
                if (isEnabled && !isLoading && currentProject) {
                  let path;

                  if (step.id === "generate" && isCompleted) {
                    // Special handling for generate step
                    path = isFilm
                      ? `/projects/${currentProject.id}/shortfilm/storyboard`
                      : `/projects/${currentProject.id}/script`;
                  } else {
                    // Default handling for other steps
                    path = isFilm
                      ? `/projects/${currentProject.id}/shortfilm/${step.id}`
                      : `/projects/${currentProject.id}/${step.id}`;
                  }

                  router.push(path);
                }
              }}
            >
              <p className="text-center text-xs lg:text-sm whitespace-pre-line">
                {step.label}
              </p>
            </Button>
            {index < steps.length - 1 && (
              <div className="hidden lg:flex  w-1.5 md:w-[1vw] h-[1px] mx-2 relative bg-white" />
            )}
          </div>
        );
      })}
    </div>
  );
}
