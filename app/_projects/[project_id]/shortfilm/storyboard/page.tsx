"use client";

import { useState, useEffect, useRef } from "react";
import {
  Card,
  CardBody,
  Button,
  Spinner,
  Chip,
  Avatar,
  Accordion,
  AccordionItem,
  Skeleton,
  Pagination,
  ScrollShadow,
} from "@heroui/react";
import { useParams, useRouter } from "next/navigation";
import { HiArrowLeft, HiArrowRight, HiClock } from "react-icons/hi2";
import { FiUsers, FiFilm } from "react-icons/fi";
import { ClapperboardIcon, SquarePlayIcon } from "lucide-react";

import MainLayout from "@/components/mainLayout";
import { useProject } from "@/hooks/useProject";
import { cn } from "@/utils/cn";
import { Segment, Shortfilm } from "@/store/services/shortfilmService";
import ProjectNotFound from "@/components/error/ProjectNotFound";
import { useAppSelector } from "@/store";

const getRoleColor = (role: string) => {
  if (
    role.toLowerCase().includes("antagonist") ||
    role.toLowerCase().includes("villain") ||
    role.toLowerCase().includes("female")
  )
    return "danger";
  if (
    role.toLowerCase().includes("protagonist") ||
    role.toLowerCase().includes("main") ||
    role.toLowerCase().includes("male")
  )
    return "primary";
  if (role.toLowerCase().includes("narrator")) return "warning";

  return "default";
};

export default function ShortFilmStoryboard() {
  const {
    storyboard,
    fetchProjectData,
    currentProject,
    generateDetailedSegmentScenes,
  } = useProject();

  const [selectedSegment, setSelectedSegment] = useState<Segment | null>(null);
  const [selectedSceneNumber, setSelectedSceneNumber] = useState<number>(0);
  const [currentScenePage, setCurrentScenePage] = useState(1);
  const [projectNotFound, setProjectNotFound] = useState(false);
  const [showFullSummary, setShowFullSummary] = useState(false);
  const { isGeneratingStoryboard: isGeneratingAllScenes } = useAppSelector(
    (state) => state.project,
  );

  // Refs to prevent duplicate API calls
  const isGenerationStarted = useRef(false);
  const isDataLoaded = useRef(false);

  const { isLoading } = useProject();
  const params = useParams();
  const projectId = params?.project_id as string;
  const router = useRouter();

  const currentStoryboard = storyboard;

  useEffect(() => {
    setCurrentScenePage(1);
    setSelectedSceneNumber(0);
  }, [selectedSegment]);

  // Load project data and start generation automatically
  useEffect(() => {
    const loadProjectData = async () => {
      if (!projectId || isDataLoaded.current) return;

      if (!storyboard || !isDataLoaded.current) {
        try {
          const { project, shortfilm } = await fetchProjectData(projectId);

          if (project.project_type !== "SHORTFILM") {
            setProjectNotFound(true);

            return;
          }

          if (!shortfilm && !storyboard) {
            setProjectNotFound(true);

            return;
          }

          // Use the fetched shortfilm data or fallback to Redux storyboard
          const currentData = shortfilm;

          if (currentData) {
            // Set initial selected segment
            if (currentData.segments && currentData.segments.length > 0) {
              setSelectedSegment(currentData.segments[0]);
            }

            // Check if any segments need scene generation - IMPROVED LOGIC
            const segmentsNeedingGeneration = currentData.segments.filter(
              (segment) => !segment.scenes || segment.scenes.length === 0,
            );

            if (
              segmentsNeedingGeneration.length > 0 &&
              !isGeneratingAllScenes
            ) {
              isGenerationStarted.current = true;

              await handleGenerateAllScenes(currentData);
            }
          }

          isDataLoaded.current = true;
          isGenerationStarted.current = false;
        } catch {
          isDataLoaded.current = false;
          setProjectNotFound(true);
        }
      }
    };

    loadProjectData();
  }, [projectId]);

  useEffect(() => {
    // Instead of always setting to first segment, preserve the current selection
    if (storyboard?.segments) {
      if (selectedSegment) {
        // Find the same segment by name in the updated data
        const updatedSegment = storyboard.segments.find(
          (segment) => segment.name === selectedSegment.name,
        );

        if (updatedSegment) {
          // Update with the fresh data for the same segment
          setSelectedSegment(updatedSegment);
        } else {
          // Fallback to first segment if previously selected segment doesn't exist
          setSelectedSegment(storyboard.segments[0]);
        }
      } else {
        // No previous selection, set to first segment
        setSelectedSegment(storyboard.segments[0]);
      }
    }
  }, [storyboard?.segments]);

  // Handle scene generation with proper state updates
  const handleGenerateAllScenes = async (storyboardData?: Shortfilm) => {
    const targetStoryboard = storyboardData || currentStoryboard;

    if (!targetStoryboard?.id || !projectId || isGeneratingAllScenes) {
      return;
    }

    // setIsGeneratingAllScenes(true);

    try {
      await generateDetailedSegmentScenes(projectId, targetStoryboard.id);
    } catch {
    } finally {
      // setIsGeneratingAllScenes(false);
    }
  };

  if (projectNotFound) {
    return (
      <main className="bg-black text-white">
        <MainLayout>
          <div className="flex items-center justify-center h-[50vh]">
            <div className="text-center">
              <ProjectNotFound message="Project not found or you do not have access to it." />
            </div>
          </div>
        </MainLayout>
      </main>
    );
  }

  // Loading state
  if (isLoading.storyboard || isLoading.projects || !currentStoryboard) {
    return (
      <main className="bg-black text-white">
        <MainLayout>
          <div className="flex items-center justify-center h-[50vh]">
            <div className="text-center">
              <Spinner color="primary" size="lg" />
              <p className="mt-4 text-neutral-400">
                Loading your storyboard...
              </p>
            </div>
          </div>
        </MainLayout>
      </main>
    );
  }

  // Pagination logic
  const scenesPerPage = 6;
  const totalScenes = selectedSegment?.scenes?.length || 0;
  const totalPages = Math.ceil(totalScenes / scenesPerPage);
  const startIndex = (currentScenePage - 1) * scenesPerPage;
  const endIndex = startIndex + scenesPerPage;
  const currentScenes =
    selectedSegment?.scenes?.slice(startIndex, endIndex) || [];

  return (
    <main className="bg-black text-white">
      <MainLayout>
        <div className="mx-auto">
          <h1 className="text-center text-white text-lg md:text-3xl py-6">
            The Storyboard
          </h1>

          <Card className="flex flex-col lg:flex-row gap-4 bg-transparent">
            {/* Film Overview */}
            <div className="flex flex-col flex-2 space-y-2">
              <Card className="bg-neutral-950 border border-white/10 w-full">
                <CardBody className="p-4">
                  <div className="flex flex-col md:flex-row gap-6 w-full">
                    <div className="flex-1">
                      <div className="flex flex-wrap justify-between gap-3">
                        <h2 className=" flex gap-2 items-center text-xl font-semibold text-white mb-1">
                          <ClapperboardIcon /> <span> Film Overview</span>
                        </h2>
                        <Chip
                          color="primary"
                          startContent={<HiClock className="w-4 h-4" />}
                          variant="flat"
                        >
                          {currentStoryboard.segments?.length || 0} segments
                        </Chip>
                      </div>
                      <p className="text-neutral-300 max-w-7xl">
                        {currentStoryboard.summary ? (
                          <>
                            {showFullSummary ||
                            currentStoryboard.summary.length <= 300
                              ? currentStoryboard.summary
                              : `${currentStoryboard.summary.slice(0, 200)}...`}
                            {currentStoryboard.summary.length > 200 && (
                              <button
                                className="ml-2 text-primary-400 hover:text-primary-300 underline transition-colors"
                                onClick={() =>
                                  setShowFullSummary(!showFullSummary)
                                }
                              >
                                {showFullSummary ? "Read less" : "Read more"}
                              </button>
                            )}
                          </>
                        ) : (
                          "No summary available"
                        )}
                      </p>
                    </div>
                  </div>
                </CardBody>
              </Card>

              {/* Scene Preview */}
              <Card className="bg-neutral-950 border border-white/10 w-full">
                <CardBody className="p-4 space-y-6">
                  <div className="flex flex-col gap-2 w-full">
                    <div className="flex items-center gap-2">
                      <SquarePlayIcon />
                      <h2 className="text-xl font-semibold text-white mb-1">
                        Scene preview:
                      </h2>
                    </div>
                    <div className="relative w-full min-h-56 rounded-md bg-neutral-900/10">
                      {isGeneratingAllScenes &&
                      selectedSegment &&
                      !(selectedSegment.scenes.length > 0) ? (
                        <div className="absolute inset-0 bg-neutral-950 flex flex-col gap-4 items-center justify-center rounded-md">
                          <Skeleton className="w-full h-full rounded-sm" />
                          <div className="absolute text-center space-y-1">
                            <p className="text-white text-sm font-medium">
                              Generating Detailed Scenes...
                            </p>
                            <p className="text-white/60 text-xs">
                              This may take some time
                            </p>
                          </div>
                        </div>
                      ) : selectedSegment?.scenes &&
                        selectedSegment.scenes.length > 0 ? (
                        <div className="space-y-3 max-w-7xl">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-primary-400">
                              {selectedSegment.name
                                .replace("_", " ")
                                .replace(
                                  /\b\w+\b/g,
                                  (word) =>
                                    word.charAt(0).toUpperCase() +
                                    word.slice(1).toLowerCase(),
                                )}
                            </span>
                            <Chip size="sm" variant="flat">
                              Scene {selectedSceneNumber + 1}
                            </Chip>
                          </div>
                          <div className="space-y-3 text-white/80">
                            <h3 className="font-medium">
                              <strong className="text-white">
                                Scene Title:
                              </strong>{" "}
                              {
                                selectedSegment.scenes[selectedSceneNumber]
                                  ?.title
                              }
                            </h3>
                            <p className="text-base">
                              <strong className="text-white">
                                Featured Character:
                              </strong>{" "}
                              {
                                selectedSegment.scenes[selectedSceneNumber]
                                  ?.character.name
                              }
                            </p>
                            <p className="text-base">
                              <strong className="text-white">
                                Scene Description:
                              </strong>{" "}
                              {
                                selectedSegment.scenes[selectedSceneNumber]
                                  ?.description
                              }
                            </p>
                            <p className="text-base">
                              <strong className="text-white">Setting:</strong>{" "}
                              {
                                selectedSegment.scenes[selectedSceneNumber]
                                  ?.setting
                              }
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <p className="text-neutral-500">
                            No scenes available
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </CardBody>
              </Card>

              {/* Scene Grid with Pagination */}
              <Card className="flex-1 bg-neutral-950 border border-white/10 w-full">
                <CardBody className="p-4 h-full justify-around">
                  <div className="flex flex-col gap-4 w-full h-full justify-between">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-semibold text-white">
                        {selectedSegment?.name
                          .replace("_", " ")
                          .replace(
                            /\b\w+\b/g,
                            (word) =>
                              word.charAt(0).toUpperCase() +
                              word.slice(1).toLowerCase(),
                          ) || "No Segment Selected"}{" "}
                        Scenes:
                      </h2>
                      {totalScenes > 0 && (
                        <p className="text-sm text-neutral-400">
                          {totalScenes} total scenes
                        </p>
                      )}
                    </div>

                    {/* Scene Grid */}
                    <div className="grid grid-cols-6 gap-3">
                      {isGeneratingAllScenes &&
                      selectedSegment &&
                      !(selectedSegment.scenes.length > 0) ? (
                        <div className="col-span-6 flex flex-col items-center justify-center py-8">
                          <Spinner size="lg" />
                          <p className="mt-4 text-center text-neutral-400">
                            Generating scenes for{" "}
                            {selectedSegment?.name || "segment..."}
                          </p>
                        </div>
                      ) : currentScenes.length > 0 ? (
                        currentScenes.map((scene, index) => {
                          const actualIndex = startIndex + index;

                          return (
                            <button
                              key={actualIndex}
                              className={cn(
                                "flex flex-col items-center justify-center h-20 w-full bg-neutral-900 rounded-md p-3 border-2 transition-all hover:bg-neutral-800",
                                selectedSceneNumber === actualIndex
                                  ? "border-primary-500 bg-primary-500/10"
                                  : "border-transparent",
                              )}
                              onClick={() =>
                                setSelectedSceneNumber(actualIndex)
                              }
                            >
                              <div className="text-2xl font-bold text-primary-400 mb-1">
                                {actualIndex + 1}
                              </div>
                              <div className="text-xs text-center text-neutral-400 line-clamp-2">
                                {scene.title || `Scene ${actualIndex + 1}`}
                              </div>
                            </button>
                          );
                        })
                      ) : (
                        <div className="col-span-6 flex items-center justify-center py-8">
                          <p className="text-neutral-400">
                            No scenes available
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Pagination */}
                    {totalPages && (
                      <div className="flex flex-col gap-3 items-center">
                        <p className="text-small text-neutral-500">
                          Page {currentScenePage} of {totalPages}
                        </p>
                        <Pagination
                          showControls
                          className="gap-2"
                          color="secondary"
                          page={currentScenePage}
                          size="sm"
                          total={totalPages}
                          onChange={setCurrentScenePage}
                        />
                      </div>
                    )}
                  </div>
                </CardBody>
              </Card>
            </div>

            {/* Characters and Segments Column */}
            <div className="flex-1 space-y-2">
              {/* Characters Section */}
              <div className="flex flex-row lg:flex-col space-y-2 gap-2 w-full">
                <Card className="bg-neutral-950 border border-white/10 overflow-y-hidden w-full">
                  <CardBody className="p-4">
                    <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                      <FiUsers className="w-5 h-5" />
                      Characters
                    </h2>
                    <ScrollShadow
                      hideScrollBar
                      className="overflow-y-auto max-h-[25rem] lg:max-h-[210px]"
                      visibility="none"
                    >
                      {currentStoryboard.characters &&
                      currentStoryboard.characters.length > 0 ? (
                        <Accordion
                          className="px-0"
                          defaultSelectedKeys={[
                            currentStoryboard.characters[0].name,
                          ]}
                          itemClasses={{
                            base: "px-0 w-full",
                            title: "font-semibold text-white",
                            subtitle: "text-xs text-neutral-500",
                            trigger:
                              "px-4 py-3 data-[hover=true]:bg-neutral-800/50 rounded-lg",
                            content: "text-sm text-neutral-400 px-4 pb-4",
                          }}
                          selectionMode="single"
                          variant="splitted"
                        >
                          {[...currentStoryboard.characters]
                            .sort((a, b) => {
                              // Sort "Main Character" to the top
                              if (
                                a.role === "Main Character" &&
                                b.role !== "Main Character"
                              )
                                return -1;
                              if (
                                b.role === "Main Character" &&
                                a.role !== "Main Character"
                              )
                                return 1;

                              // For other roles, maintain original order
                              return 0;
                            })
                            .map((character) => (
                              <AccordionItem
                                key={character.name}
                                aria-label={character.name}
                                startContent={
                                  <Avatar
                                    isBordered
                                    className="flex-shrink-0"
                                    name={character.name}
                                    radius="full"
                                    src={character.image_url ?? undefined}
                                  />
                                }
                                subtitle={character.role}
                                title={
                                  <div className="flex items-center justify-between gap-4">
                                    <span>{character.name}</span>
                                    <Chip
                                      className="text-xs"
                                      color={getRoleColor(character.gender)}
                                      size="sm"
                                      variant="flat"
                                    >
                                      {character.gender}
                                    </Chip>
                                  </div>
                                }
                              >
                                <div className="space-y-3">
                                  <div>
                                    <h4 className="font-medium text-white mb-1">
                                      Description
                                    </h4>
                                    <p className="text-sm text-neutral-400">
                                      {character.description}
                                    </p>
                                  </div>
                                </div>
                              </AccordionItem>
                            ))}
                        </Accordion>
                      ) : (
                        <p className="text-neutral-400">
                          No characters available
                        </p>
                      )}
                    </ScrollShadow>
                  </CardBody>
                </Card>

                {/* Segments Section */}
                <Card className="bg-neutral-950 border border-white/10 w-full">
                  <CardBody className="p-4">
                    <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                      <FiFilm className="w-5 h-5" />
                      Story Segments
                    </h2>
                    <ScrollShadow
                      hideScrollBar
                      className="flex flex-col gap-2 overflow-y-auto max-h-[334px]"
                      visibility="none"
                    >
                      {currentStoryboard.segments &&
                      currentStoryboard.segments.length > 0 ? (
                        <Accordion className="p-0" variant="splitted">
                          {[...currentStoryboard.segments]
                            .sort((a, b) => {
                              const segmentOrder = [
                                "exposition",
                                "rising_action",
                                "climax",
                                "falling_action",
                                "resolution",
                              ];
                              const aIndex = segmentOrder.indexOf(
                                a.name.toLowerCase(),
                              );
                              const bIndex = segmentOrder.indexOf(
                                b.name.toLowerCase(),
                              );

                              return aIndex - bIndex;
                            })
                            .map((segment, index) => (
                              <AccordionItem
                                key={`segment-${index + 1}`}
                                aria-label={segment.name}
                                classNames={{
                                  content: "pb-6",
                                  base: cn(
                                    selectedSegment?.name === segment.name
                                      ? "border border-primary-500"
                                      : "",
                                  ),
                                }}
                                startContent={
                                  <span className="text-primary-400 p-1 font-extrabold text-lg">
                                    #{index + 1}
                                  </span>
                                }
                                title={
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-white font-semibold">
                                      {segment.name
                                        .replace("_", " ")
                                        .replace(
                                          /\b\w+\b/g,
                                          (word) =>
                                            word.charAt(0).toUpperCase() +
                                            word.slice(1).toLowerCase(),
                                        )}
                                    </span>
                                    {isGeneratingAllScenes &&
                                    !(segment.scenes.length > 0) ? (
                                      <Spinner />
                                    ) : (
                                      <Chip
                                        className="text-xs px-2"
                                        size="sm"
                                        variant="solid"
                                      >
                                        {segment.scenes.length ?? 0} scenes
                                      </Chip>
                                    )}
                                  </div>
                                }
                                onPress={() => setSelectedSegment(segment)}
                              >
                                <div className="space-y-3">
                                  <div>
                                    <h4 className="font-medium text-white mb-1">
                                      Description
                                    </h4>
                                    <p className="text-sm text-neutral-400">
                                      {segment.description}
                                    </p>
                                  </div>
                                </div>
                              </AccordionItem>
                            ))}
                        </Accordion>
                      ) : (
                        <p className="text-neutral-400">
                          No segments available
                        </p>
                      )}
                    </ScrollShadow>
                  </CardBody>
                </Card>
              </div>

              {/* Navigation Buttons */}
              <div className="flex items-end justify-end gap-4">
                <Button
                  className={`rounded-[36px] px-8 py-3 border-secondary-100 w-full transition-all ${
                    isGeneratingAllScenes
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:border-primary-500"
                  }`}
                  isDisabled={isGeneratingAllScenes}
                  startContent={<HiArrowLeft />}
                  variant="bordered"
                  onPress={() => router.push(`/dashboard`)}
                >
                  Back to Dashboard
                </Button>
                <Button
                  className={`rounded-[36px] px-8 py-3 bg-primary-500 text-black font-medium w-full transition-all ${
                    isGeneratingAllScenes
                      ? "opacity-50 cursor-not-allowed bg-gray-500"
                      : "hover:bg-primary-600"
                  }`}
                  endContent={<HiArrowRight />}
                  isDisabled={isGeneratingAllScenes}
                  onPress={() =>
                    router.push(`/projects/${projectId}/shortfilm/character`)
                  }
                >
                  Continue to Characters
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </MainLayout>
    </main>
  );
}
