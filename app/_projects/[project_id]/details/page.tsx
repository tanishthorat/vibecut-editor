"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
  Card,
  CardBody,
  CardHeader,
  Divider,
  Progress,
  Button,
  Tooltip,
  CircularProgress,
  Skeleton,
  ScrollShadow,
} from "@heroui/react";
import { FiExternalLink } from "react-icons/fi";
import { IoIosArrowRoundBack } from "react-icons/io";
import { ClapperboardIcon } from "lucide-react";

import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";
import { useAuth } from "@/hooks/useAuth";
import { useProject } from "@/hooks/useProject";
import CopyButton from "@/components/ui/CopyButton";
import { cn } from "@/utils/cn";
import ProjectNotFound from "@/components/error/ProjectNotFound";
import { useAppSelector } from "@/store";
export default function ProjectDetails() {
  const params = useParams();
  const router = useRouter();
  const {
    storyboard,
    script,
    fetchProjectData,
    currentProject,
    currentProjectData,
    allScenes,
    recalculateProjectSteps,
    isMaintenanceMode,
  } = useProject();
  const { projectNotFound } = useAppSelector((state) => state.project);
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [showAllScenes, setShowAllScenes] = useState(false);
  const projectId = params?.project_id as string;
  const posterUrl = currentProject?.poster_url;
  const canEnableButton =
    allScenes.filter((scene) => scene.video_url).length > 2;

  useEffect(() => {
    async function loadProjectData() {
      if (projectId) {
        // Check if we already have the data for this project
        const hasValidData =
          currentProject?.id === projectId &&
          ((currentProject?.project_type === "SHORTFILM" &&
            storyboard &&
            currentProject?.shortfilm_id === storyboard?.id) ||
            (currentProject?.project_type !== "SHORTFILM" &&
              script &&
              currentProject?.trailer_id === script?.id));

        // Only fetch if we don't have valid data
        if (!hasValidData) {
          setIsLoading(true);
          await fetchProjectData(projectId);
          setIsLoading(false);
        } else {
          recalculateProjectSteps();
          setIsLoading(false);
        }
      }
    }
    loadProjectData();
  }, [projectId]);

  const getNextStepRoute = () => {
    if (!currentProjectData || !currentProject) {
      return currentProject?.project_type === "SHORTFILM"
        ? `/projects/${projectId}/shortfilm/generate`
        : `/projects/${projectId}/generate`;
    }

    const { steps } = currentProjectData;
    const projectType = currentProject.project_type;

    // Check each step in order and route to the first incomplete one
    for (const step of steps) {
      if (step.status === "completed") {
        continue; // Skip completed steps
      }

      // Route based on step ID and project type
      switch (step.id) {
        case "script":
          if (projectType === "SHORTFILM") {
            return `/projects/${projectId}/shortfilm/generate`;
          }

          return `/projects/${projectId}/generate`;

        case "storyboard":
          if (projectType === "SHORTFILM") {
            return `/projects/${projectId}/shortfilm/storyboard`;
          }
          break;

        case "character":
          if (projectType === "SHORTFILM") {
            return `/projects/${projectId}/shortfilm/character`;
          } else {
            return `/projects/${projectId}/character`;
          }

        case "scene":
          if (projectType === "SHORTFILM") {
            return `/projects/${projectId}/shortfilm/scene`;
          } else {
            return `/projects/${projectId}/scene`;
          }

        case "audio":
          if (projectType === "TRAILER") {
            return `/projects/${projectId}/audio`;
          }
          break;

        case "export":
          if (projectType === "SHORTFILM") {
            return `/projects/${projectId}/video-edit`;
          } else {
            return `/projects/${projectId}/export`;
          }

        default:
          continue;
      }
    }

    // If all steps are completed
    if (projectType === "SHORTFILM") {
      return `/projects/${projectId}/video-edit`;
    } else {
      return `/projects/${projectId}/export`;
    }
  };

  const getStepDescription = () => {
    if (!currentProjectData) return "Continue editing your project";

    const nextStep = currentProjectData.steps.find(
      (step) => step.status !== "completed",
    );

    if (!nextStep) {
      return "All steps completed! Ready to export.";
    }

    const stepDescriptions = {
      Script: "Continue writing your script",
      Storyboard: "Create detailed storyboard scenes",
      Character: "Generate character images",
      Scene: "Generate scene videos",
      Audio: "Generate scene audio",
      "Export Video": "Export your final video",
    };

    return (
      stepDescriptions[nextStep.name as keyof typeof stepDescriptions] ||
      `Continue with ${nextStep.name}`
    );
  };

  const handleContinueEditing = () => {
    const route = getNextStepRoute();

    router.push(route);
  };

  const handleExportProject = () => {
    if (!currentProjectData || !currentProject) {
      return;
    }
    if (currentProjectData.currentstep === currentProjectData.totalsteps) {
      if (currentProject.project_type === "SHORTFILM") {
        router.push(`/projects/video-edit/${projectId}`);
      } else {
        router.push(`/projects/${projectId}/export`);
      }
    }
  };

  const isFilm = currentProject?.project_type === "SHORTFILM" ? true : false;

  return (
    <div className="flex max-h-screen w-screen bg-transparent text-white relative">
      <div className="flex-shrink-0 z-20 bg-[#141414]">
        <Sidebar />
      </div>

      <div className="flex-1 flex flex-col w-screen">
        <div className="z-10 bg-[#141414]">
          <Navbar />
        </div>

        <div className="flex-1 h-full overflow-auto">
          {projectNotFound ? (
            <ProjectNotFound message="Project not found or you do not have access to it." />
          ) : (
            <div className="h-full flex flex-col justify-evenly max-w-7xl mx-auto px-4">
              <div className="flex justify-between items-center sticky top-0 z-50 py-2 bg-black">
                <div className="hover:bg-neutral-900/95 rounded-md">
                  <Tooltip content="Go back to dashboard" placement="right">
                    <Link className="" href={"/dashboard"}>
                      <IoIosArrowRoundBack size={42} />
                    </Link>
                  </Tooltip>
                </div>
                <div>
                  <h1 className="text-white text-2xl font-bold">
                    <span className=""> Title : </span>
                    {isLoading ? "Loading project..." : currentProject?.name}
                  </h1>
                </div>
                <div className="flex gap-3">
                  {isLoading ||
                    (currentProjectData && (
                      <Button
                        className="bg-transparent border border-white/20 text-white"
                        isDisabled={isLoading || !currentProjectData}
                        size="sm"
                        startContent={<FiExternalLink />}
                        onPress={() => {
                          const route = isFilm
                            ? `/projects/${projectId}/shortfilm/storyboard`
                            : `/projects/${projectId}/script`;

                          router.push(route);
                        }}
                      >
                        Go to {isFilm ? "Storyboard" : "Script"}
                      </Button>
                    ))}
                </div>
              </div>

              {/* Main Content Grid */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 py-2 max-lg:flex max-lg:flex-col">
                {/* Project Preview */}
                <Card className="border border-white/10 bg-black rounded-[24px] md:col-span-2">
                  <CardHeader className="border-b border-white/10 px-6 py-4">
                    <h3 className="text-white">Project Preview</h3>
                  </CardHeader>
                  <CardBody className="p-6">
                    <div className="h-[40vh] rounded-xl bg-[#141414] overflow-hidden border border-white/10 flex items-center justify-center relative">
                      {isLoading ? (
                        <div className="flex items-center justify-center p-6">
                          <CircularProgress
                            aria-label="circular progress"
                            color="primary"
                            size="md"
                          />
                        </div>
                      ) : posterUrl ? (
                        <>
                          {/* Blurred background image */}
                          <div
                            className="absolute inset-0 w-full h-full bg-cover bg-center filter blur-lg scale-110 opacity-50"
                            style={{ backgroundImage: `url(${posterUrl})` }}
                          />
                          {/* Main image */}
                          <div
                            className="relative z-10 w-full h-full bg-contain bg-no-repeat bg-center"
                            style={{ backgroundImage: `url(${posterUrl})` }}
                          />
                        </>
                      ) : (
                        <div className="absolute inset-0 bg-neutral-950 flex items-center justify-center">
                          <div className="text-center space-y-4">
                            <div className="w-16 h-16 mx-auto bg-neutral-900 rounded-lg flex items-center justify-center">
                              <svg
                                className="w-8 h-8 text-neutral-400"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  clipRule="evenodd"
                                  d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                                  fillRule="evenodd"
                                />
                              </svg>
                            </div>
                            <p className="text-white/60 text-sm">
                              Movie poster not generated yet!
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-4">
                      <h4 className="text-white font-semibold">
                        Scene Generation Progress
                      </h4>

                      {/* Scene progress bars */}
                      <ScrollShadow className="min-h-48 max-h-[20vh] custom-scrollbar">
                        <div className="space-y-4 mt-2">
                          {isLoading ? (
                            <div className="flex flex-col items-center justify-center p-6">
                              <CircularProgress
                                aria-label="circular progress"
                                className="p-6"
                                color="primary"
                                size="md"
                              />
                              <p className="animate-pulse">Loading Scenes...</p>
                            </div>
                          ) : allScenes.length > 0 ? (
                            // Use conditional slicing based on showAllScenes state
                            (showAllScenes
                              ? allScenes
                              : allScenes.slice(0, 4)
                            ).map((scene, index) => (
                              <div
                                key={`${scene.segment_name || "scene"}_${scene.scene_number || index}`}
                                className="space-y-1"
                              >
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-white">
                                    {scene.segment_name
                                      ? `${scene.segment_name} - `
                                      : ""}
                                    Scene {scene.scene_number}:{" "}
                                    {scene.title?.substring(0, 20) ||
                                      "Untitled"}
                                    {scene.title && scene.title.length > 20
                                      ? "..."
                                      : ""}
                                  </span>
                                  <span className="text-sm text-white/60">
                                    {scene.video_url ? "100%" : "0%"}
                                  </span>
                                </div>
                                <Progress
                                  aria-label={`Scene ${scene.scene_number} progress`}
                                  className="h-1.5"
                                  color="primary"
                                  value={scene.video_url ? 100 : 0}
                                />
                              </div>
                            ))
                          ) : (
                            <div className="flex min-h-40 items-center justify-center text-white/50 text-center">
                              <p> No scenes available!</p>
                            </div>
                          )}
                        </div>
                      </ScrollShadow>
                      {!isLoading && allScenes && allScenes.length > 3 && (
                        <Button
                          className="w-full mt-2 bg-transparent border border-white/20 text-white"
                          size="sm"
                          onPress={() => setShowAllScenes(!showAllScenes)}
                        >
                          {showAllScenes
                            ? "Show less"
                            : `View all ${allScenes.length} scenes`}
                        </Button>
                      )}
                    </div>
                  </CardBody>
                </Card>

                {/* Project Details */}
                <Card className="border border-white/10 bg-black rounded-[24px]">
                  <CardHeader className="border-b border-white/10 px-6 py-4">
                    <h3 className="text-white">Project Information</h3>
                  </CardHeader>
                  <CardBody className="p-6 flex flex-col justify-between">
                    <dl className="space-y-3">
                      <div>
                        <p className="text-white/60 text-sm mb-1">Project ID</p>
                        <p className="text-white font-medium flex items-center">
                          {projectId}
                          <CopyButton
                            className="ml-2 p-1 min-w-0 h-auto bg-transparent hover:bg-white/10"
                            successTooltipText="Project ID Copied!"
                            textToCopy={projectId}
                            tooltipText="Copy Project ID"
                          />
                        </p>
                      </div>

                      <div>
                        <dt className="text-white/60 text-sm mb-1">Created</dt>
                        <dd className="text-white">
                          {isLoading ? (
                            <Skeleton className="h-6 w-2/3 rounded-md" />
                          ) : currentProject?.created_at ? (
                            new Date(
                              currentProject.created_at,
                            ).toLocaleDateString()
                          ) : (
                            "Not available"
                          )}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-white/60 text-sm mb-1">
                          Last Modified
                        </dt>
                        <dd className="text-white">
                          {isLoading ? (
                            <Skeleton className="h-6 w-1/2 rounded-md" />
                          ) : currentProject?.updated_at ? (
                            new Date().toLocaleDateString()
                          ) : (
                            "Not available"
                          )}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-white/60 text-sm mb-1">
                          Created By
                        </dt>
                        {isLoading ? (
                          <Skeleton className="h-6 w-1/2 rounded-md" />
                        ) : (
                          <dd className="text-white">{user?.name}</dd>
                        )}
                      </div>

                      <Divider className="my-2 bg-white/10" />

                      <div>
                        <dt className="text-white/60 text-sm mb-3">
                          Project Workflow
                        </dt>
                        <dd>
                          {isLoading ? (
                            <Skeleton className="h-20 w-full rounded-md" />
                          ) : (
                            <div className="flex justify-between mt-1">
                              {!currentProjectData ? (
                                <div className="flex flex-col items-center gap-4 p-6 border border-blue-500/30 rounded-xl bg-blue-500/5 w-full h-full">
                                  <div className="flex items-center justify-center">
                                    <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                                      <svg
                                        className="w-6 h-6 text-blue-400"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          d="M13 10V3L4 14h7v7l9-11h-7z"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                        />
                                      </svg>
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <h6 className="text-lg font-semibold text-white mb-2">
                                      Ready to get started?
                                    </h6>
                                    <p className="text-sm text-white/70 mb-1">
                                      {isFilm
                                        ? "Create your story by generating storyboard"
                                        : "Begin by generating your script content"}
                                    </p>
                                  </div>
                                  <Button
                                    className="mt-2 bg-blue-500 hover:bg-blue-600 text-white"
                                    size="sm"
                                    startContent={
                                      <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          d="M12 4v16m8-8H4"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                        />
                                      </svg>
                                    }
                                    onPress={() => {
                                      isFilm
                                        ? router.push(
                                            `/projects/${projectId}/shortfilm/generate`,
                                          )
                                        : router.push(
                                            `/projects/${projectId}/generate`,
                                          );
                                    }}
                                  >
                                    {isFilm
                                      ? "Generate Storyboard"
                                      : "Generate Script"}
                                  </Button>
                                </div>
                              ) : (
                                currentProjectData?.steps.map(
                                  (step, _index) => {
                                    return (
                                      <div
                                        key={step.name}
                                        className="flex flex-col items-center"
                                      >
                                        <div
                                          className={cn(
                                            `w-8 h-8 rounded-full flex items-center justify-center`,
                                            step.status === "completed"
                                              ? "bg-primary-500 text-black"
                                              : step.status === "in_progress"
                                                ? "bg-white/10 border border-primary-500 text-white/50"
                                                : "bg-white/10 text-white/50",
                                          )}
                                        >
                                          {_index + 1}
                                        </div>
                                        <span className="text-xs mt-1 text-white/70">
                                          {step.name}
                                        </span>
                                      </div>
                                    );
                                  },
                                )
                              )}
                            </div>
                          )}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-6 space-y-3">
                      <div className="flex gap-4">
                        <Tooltip
                          showArrow
                          content={
                            <div className="text-xs text-center px-2 max-w-48">
                              {currentProjectData ? (
                                <>
                                  <div className="font-medium mb-1">
                                    Step {currentProjectData.currentstep} of{" "}
                                    {currentProjectData.totalsteps}
                                  </div>
                                  <div>{getStepDescription()}</div>
                                </>
                              ) : (
                                "Continue editing your project"
                              )}
                            </div>
                          }
                        >
                          <Button
                            className="w-full bg-transparent border border-white/20 text-white hover:bg-white/10"
                            isDisabled={
                              isLoading ||
                              !currentProjectData ||
                              isMaintenanceMode
                            }
                            size="md"
                            onPress={handleContinueEditing}
                          >
                            Continue Editing
                          </Button>
                        </Tooltip>
                        <Tooltip
                          showArrow
                          color="danger"
                          content={
                            <p className="text-xs text-center px-2">
                              You need at least 3 scenes with
                              <br /> video to enable this feature.
                            </p>
                          }
                          isDisabled={canEnableButton || !currentProjectData}
                        >
                          <Button
                            className="w-full text-white"
                            isDisabled={
                              !canEnableButton ||
                              isLoading ||
                              !currentProjectData
                            }
                            size="md"
                            startContent={<ClapperboardIcon size={20} />}
                            variant="flat"
                            onPress={() =>
                              router.push(`/video-edit/${projectId}`)
                            }
                          >
                            Compose & Edit
                          </Button>
                        </Tooltip>
                      </div>
                      <Button
                        className="w-full bg-[#9EFF3E] text-black"
                        isDisabled={
                          isMaintenanceMode ||
                          isLoading ||
                          !currentProjectData ||
                          currentProjectData?.currentstep !==
                            currentProjectData?.totalsteps
                        }
                        size="sm"
                        onPress={handleExportProject}
                      >
                        Export
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
