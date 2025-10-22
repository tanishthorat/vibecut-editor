"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Divider,
  Chip,
  ScrollShadow,
  Spinner,
  Accordion,
  AccordionItem,
  CircularProgress,
} from "@heroui/react";
import { FiFilm, FiRefreshCw } from "react-icons/fi";
import { MdVideoLibrary } from "react-icons/md";
import { cn } from "@heroui/react";
import ReactPlayer from "react-player";
import { HiArrowLeft, HiArrowRight } from "react-icons/hi2";
import { useDispatch, useSelector } from "react-redux";
import { CircleAlertIcon } from "lucide-react";

import MainLayout from "@/components/mainLayout";
import { useProject } from "@/hooks/useProject";
import {
  DetailedScene,
  generateCompleteShortfilmScene,
} from "@/store/services/shortfilmService";
import { b1, b2, b3, b4, h5, h7 } from "@/components/primitives";
import ProgressBar from "@/components/progressbar";
import { setSegmentGeneration } from "@/store/slices/projectSlice";
import { AppDispatch, RootState } from "@/store";
import {
  setCurrentProcessingTask,
  updateSceneStatus,
  updateTaskStatus,
} from "@/store/slices/filmGenerationSlice";

export default function ShortfilmSceneGeneration() {
  const router = useRouter();
  const params = useParams();
  const projectId = params?.project_id as string;

  const {
    storyboard,
    fetchProjectData,
    generateAllScenesInSegment,
    addSegmentToQueue,
    removeSegmentFromQueue,
    stopSegmentGeneration,
    currentProject,
  } = useProject();

  const [isInitialized, setIsInitialized] = useState(false);
  const currentGeneratingSegment = useSelector((state: RootState) => {
    const currentProcessingTaskId = state.filmGeneration.currentProcessingTask;

    if (currentProcessingTaskId) {
      return state.filmGeneration.queueTasks.find(
        (task) => task.id === currentProcessingTaskId,
      );
    }

    return null;
  });
  const sceneStatuses = useSelector(
    (state: RootState) => state.filmGeneration.sceneStatuses,
  );
  const queueTasks = useSelector(
    (state: RootState) => state.filmGeneration.queueTasks,
  );
  const [selectedScene, setSelectedScene] = useState<DetailedScene | null>(
    null,
  );
  const [generationStartTimes, setGenerationStartTimes] = useState<
    Record<string, number>
  >({});
  const [progressValues, setProgressValues] = useState<Record<string, number>>(
    {},
  );
  const initRef = useRef(false);
  const isGeneratingRef = useRef(false);
  const dispatch = useDispatch<AppDispatch>();

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      if (!projectId || initRef.current) return;

      initRef.current = true;

      try {
        const hasRequiredData = storyboard;

        let data;

        if (projectId !== currentProject?.id && !hasRequiredData) {
          data = await fetchProjectData(projectId);
        } else {
          data = { shortfilm: storyboard };
        }

        if (data.shortfilm) {
          // Don't auto-select any scene on initial load
          // setSelectedScene(data.shortfilm.segments[0].scenes[0]);
        }

        setIsInitialized(true);
      } catch (error) {
        setIsInitialized(true);
        throw new Error("Error initializing shortfilm data:", { cause: error });
      }
    };

    initializeData();
  }, [projectId, fetchProjectData]);

  useEffect(() => {
    if (storyboard?.segments && selectedScene) {
      // Find the exact segment and scene that was previously selected using scene ID
      const segmentWithScene = storyboard.segments.find((segment) =>
        segment.scenes.some((scene) => scene.id === selectedScene.id),
      );

      if (segmentWithScene) {
        const updatedScene = segmentWithScene.scenes.find(
          (scene) => scene.id === selectedScene.id,
        );

        if (updatedScene) {
          // Only update if there are actual changes to prevent unnecessary re-renders
          if (
            updatedScene.video_url !== selectedScene.video_url ||
            JSON.stringify(updatedScene) !== JSON.stringify(selectedScene)
          ) {
            setSelectedScene(updatedScene);
          }
        } else {
          // Scene was deleted, clear selection
          setSelectedScene(null);
        }
      } else {
        // Segment was deleted, clear selection
        setSelectedScene(null);
      }
    }
  }, [storyboard?.segments, selectedScene?.id]); // Use selectedScene.id instead of the full object

  const processQueueTask = useCallback(
    async (task: any) => {
      if (!storyboard) return;

      const segment = storyboard.segments.find(
        (seg) => seg.name === task.segmentName,
      );

      if (!segment || segment.scenes.length === 0) return;

      try {
        // Update task status to processing
        dispatch(updateTaskStatus({ taskId: task.id, status: "processing" }));
        dispatch(setCurrentProcessingTask(task.id));

        await generateAllScenesInSegment({
          shortfilm_id: storyboard.id,
          segment_name: segment.name,
          scenes: segment.scenes,
        });

        // Mark task as completed
        updateTaskStatus({ taskId: task.id, status: "completed" });
        removeSegmentFromQueue(task.id);
      } catch (error) {
        updateTaskStatus({ taskId: task.id, status: "failed" });
        throw new Error("Error generating segment scenes:", { cause: error });
      } finally {
        setCurrentProcessingTask(null);
      }
    },
    [
      storyboard,
      generateAllScenesInSegment,
      updateTaskStatus,
      removeSegmentFromQueue,
      setCurrentProcessingTask,
    ],
  );

  useEffect(() => {
    if (queueTasks.length > 0) {
      const currentTask = queueTasks[0];

      if (currentTask && currentTask.status === "queued") {
        processQueueTask(currentTask);
      }
    }
  }, [queueTasks]);

  // Watch for generation status changes
  useEffect(() => {
    const hasActiveGeneration = queueTasks.some(
      (task) => task.status === "processing" || task.status === "queued",
    );

    if (hasActiveGeneration) {
      isGeneratingRef.current = true;
    } else {
      // Reset the flag when no generation is active
      isGeneratingRef.current = false;
    }
  }, [queueTasks]);

  // Track generation start times and update progress
  useEffect(() => {
    const interval = setInterval(() => {
      const newProgressValues: Record<string, number> = {};

      Object.keys(sceneStatuses).forEach((sceneKey) => {
        const status = sceneStatuses[sceneKey];

        if (status?.status === "processing") {
          const startTime = generationStartTimes[sceneKey] || Date.now();
          const elapsedTime = Date.now() - startTime;
          const estimatedTotalTime = 70000; // 70 seconds in milliseconds
          const progressPercentage = Math.min(
            Math.floor((elapsedTime / estimatedTotalTime) * 100),
            95, // Cap at 95% until actually completed
          );

          newProgressValues[sceneKey] = progressPercentage;
        }
      });

      setProgressValues(newProgressValues);
    }, 1000); // Update every second

    return () => clearInterval(interval);
  }, [sceneStatuses, generationStartTimes]);

  // Track when generation starts for each scene
  useEffect(() => {
    const newStartTimes: Record<string, number> = { ...generationStartTimes };
    let hasChanges = false;

    Object.keys(sceneStatuses).forEach((sceneKey) => {
      const status = sceneStatuses[sceneKey];

      if (status?.status === "processing" && !generationStartTimes[sceneKey]) {
        newStartTimes[sceneKey] = Date.now();
        hasChanges = true;
      }
    });

    if (hasChanges) {
      setGenerationStartTimes(newStartTimes);
    }
  }, [sceneStatuses, generationStartTimes]);

  const handleGenerateScene = useCallback(
    async (scene: DetailedScene, segmentName: string) => {
      if (!storyboard) return;

      try {
        // Reset progress and generation start time for this scene
        setProgressValues((prev) => ({
          ...prev,
          [scene.id]: 0, // Reset progress to 0
        }));

        setGenerationStartTimes((prev) => ({
          ...prev,
          [scene.id]: Date.now(), // Set new start time
        }));

        dispatch(
          updateSceneStatus({
            sceneKey: scene.id,
            status: {
              status: "processing",
              progress: 0,
            },
          }),
        );

        const resultAction = await dispatch(
          generateCompleteShortfilmScene({
            scene,
            segment_name: segmentName,
            shortfilm_id: storyboard.id,
          }),
        );

        if (generateCompleteShortfilmScene.fulfilled.match(resultAction)) {
          // Reset progress for completed scene
          setProgressValues((prev) => {
            const newValues = { ...prev };

            delete newValues[scene.id];

            return newValues;
          });

          setGenerationStartTimes((prev) => {
            const newValues = { ...prev };

            delete newValues[scene.id];

            return newValues;
          });
        } else if (
          generateCompleteShortfilmScene.rejected.match(resultAction)
        ) {
          setProgressValues((prev) => {
            const newValues = { ...prev };

            delete newValues[scene.id];

            return newValues;
          });

          setGenerationStartTimes((prev) => {
            const newValues = { ...prev };

            delete newValues[scene.id];

            return newValues;
          });

          dispatch(
            updateSceneStatus({
              sceneKey: scene.id,
              status: {
                status: "failed",
                progress: 0,
                error:
                  (resultAction.payload as string) || "Scene generation failed",
              },
            }),
          );
        }
      } catch (error) {
        setProgressValues((prev) => {
          const newValues = { ...prev };

          delete newValues[scene.id];

          return newValues;
        });

        setGenerationStartTimes((prev) => {
          const newValues = { ...prev };

          delete newValues[scene.id];

          return newValues;
        });

        dispatch(
          updateSceneStatus({
            sceneKey: scene.id,
            status: {
              status: "failed",
              progress: 0,
              error:
                typeof error === "object" &&
                error !== null &&
                "message" in error
                  ? (error as { message: string }).message
                  : String(error),
            },
          }),
        );
      }
    },
    [storyboard, dispatch],
  );

  const handleGenerateSegment = useCallback(
    async (segmentName: string) => {
      if (!storyboard) return;

      const segment = storyboard.segments.find(
        (seg) => seg.name === segmentName,
      );

      if (!segment || segment.scenes.length === 0) return;

      const hasQueuedTasks = queueTasks.some(
        (task) => task.status === "queued" || task.status === "processing",
      );

      const existingTask = queueTasks.find(
        (task) => task.segmentName === segmentName,
      );

      if (existingTask) {
        // console.log(`Segment ${segmentName} is already in queue`);
        return;
      }

      // Set generating flag to prevent scene selection changes
      isGeneratingRef.current = true;

      if (hasQueuedTasks) {
        addSegmentToQueue({
          segmentName,
          shortfilmId: storyboard.id,
          scenes: segment.scenes,
        });
        // console.log(`Added segment ${segmentName} to queue`);
      } else {
        addSegmentToQueue({
          segmentName,
          shortfilmId: storyboard.id,
          scenes: segment.scenes,
        });
        // console.log(`Starting immediate generation for segment ${segmentName}`);
      }
    },
    [storyboard, queueTasks, addSegmentToQueue],
  );

  const handleStopGenerating = useCallback(
    (segmentName: string) => {
      const task = queueTasks.find((t) => t.segmentName === segmentName);

      if (!task) {
        return;
      }

      // For queued tasks, just remove from queue
      if (task.status === "queued") {
        removeSegmentFromQueue(task.id);
      }
      // For processing tasks, stop generation and abort ongoing requests
      else if (task.status === "processing") {
        // Stop the segment generation (this will trigger abort in useProject)
        stopSegmentGeneration(segmentName);

        // Remove from queue after stopping
        removeSegmentFromQueue(task.id);

        // Reset any scene statuses for this segment to pending (not failed)
        Object.keys(sceneStatuses).forEach((sceneKey) => {
          const status = sceneStatuses[sceneKey];

          if (
            status?.segmentName === segmentName &&
            (status.status === "processing" || status.status === "failed")
          ) {
            setProgressValues((prev) => ({
              ...prev,
              [sceneKey]: 0, // Reset progress to 0
            }));

            setGenerationStartTimes((prev) => ({
              ...prev,
              [sceneKey]: Date.now(),
            }));
            dispatch(
              updateSceneStatus({
                sceneKey,
                status: {
                  ...status,
                  status: "pending",
                  progress: 0,
                  error: undefined,
                },
              }),
            );
          }
        });
      }

      dispatch(setSegmentGeneration(false));
    },
    [
      queueTasks,
      removeSegmentFromQueue,
      stopSegmentGeneration,
      dispatch,
      sceneStatuses,
    ],
  );

  if (!isInitialized) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <Spinner size="lg" />
            <p className={b2({ class: "mt-4 text-gray-400" })}>
              Loading shortfilm data...
            </p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!storyboard) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className={h5({ class: "text-white mb-4" })}>
              No shortfilm found
            </p>
            <Button
              className="text-black"
              color="primary"
              onPress={() => router.push(`/projects/${projectId}/shortfilm`)}
            >
              Go to Storyboard
            </Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="mx-auto pt-4 ">
        <h1 className={h5({ class: "text-center text-white" })}>
          Scene Generation
        </h1>
        <p className={b2({ class: "text-center text-neutral-400 mb-4" })}>
          AI-powered scene generation for your film
        </p>

        <ProgressBar
          isFilm
          currentStep={3}
          isLoading={currentGeneratingSegment?.status === "processing"}
        />

        <div className="flex flex-row gap-6 h-[41.25rem]">
          {/* Segments Sidebar */}

          <Card className="w-1/2 lg:w-1/3 bg-neutral-950 border border-white/10 p-4">
            <CardHeader>
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <FiFilm className="w-5 h-5" />
                Story Segments
              </h2>
            </CardHeader>
            <Divider className="bg-white/10" />
            <CardBody className="p-0 py-4">
              <ScrollShadow
                hideScrollBar
                className="flex flex-col gap-2 overflow-y-auto "
              >
                {storyboard.segments && storyboard.segments.length > 0 ? (
                  <Accordion className="p-0" variant="splitted">
                    {[...storyboard.segments]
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
                      .map((segment, index) => {
                        const isActive =
                          segment.name ===
                          currentGeneratingSegment?.segmentName;

                        const isInQueue = queueTasks.some(
                          (task) =>
                            task.segmentName === segment.name &&
                            task.status === "queued",
                        );

                        return (
                          <AccordionItem
                            key={`segment-${index + 1}`}
                            aria-label={segment.name}
                            classNames={{
                              content: "pb-6",
                              base: cn(isActive ? "" : ""),
                            }}
                            startContent={
                              <span className="text-primary-400 p-1 font-extrabold text-lg">
                                #{index + 1}
                              </span>
                            }
                            title={
                              <div className="flex justify-between gap-2 items-center w-full">
                                <div className="flex flex-col items-start gap-1">
                                  <span
                                    className={b3({
                                      class:
                                        "text-white text-md font-semibold capitalize",
                                    })}
                                  >
                                    {segment.name
                                      .replace("_", " ")
                                      .replace(
                                        /\b\w+\b/g,
                                        (word) =>
                                          word.charAt(0).toUpperCase() +
                                          word.slice(1).toLowerCase(),
                                      )}
                                  </span>
                                </div>
                                <div className="flex items-end gap-4">
                                  {isActive && (
                                    <div className="flex items-center gap-2">
                                      <span className="text-sm font-medium text-white">
                                        Generating...
                                      </span>
                                    </div>
                                  )}

                                  {isInQueue && !isActive && (
                                    <div className="animate-pulse">
                                      <Chip color="primary" variant="bordered">
                                        <span className="text-sm font-medium text-white">
                                          Queued...
                                        </span>
                                      </Chip>
                                    </div>
                                  )}
                                </div>
                              </div>
                            }
                            onPress={(e) => {
                              // Check if the click target is a button or inside a button
                              const target = e.target as HTMLElement;
                              const isButtonClick =
                                target.closest("button") ||
                                target.closest('[role="button"]');

                              // Only select scene if it's not a button click
                              if (!isButtonClick) {
                                const updatedSegment = storyboard.segments.find(
                                  (seg) => seg.name === segment.name,
                                );

                                if (
                                  updatedSegment &&
                                  updatedSegment.scenes.length > 0
                                ) {
                                  const sortedScenes = [
                                    ...updatedSegment.scenes,
                                  ].sort(
                                    (a, b) => a.scene_number - b.scene_number,
                                  );

                                  setSelectedScene(sortedScenes[0]);
                                }
                              }
                            }}
                          >
                            <div className="space-y-4">
                              <div>
                                <div className="flex justify-between items-center mb-2">
                                  <h4
                                    className={b3({
                                      class: "font-medium text-white",
                                    })}
                                  >
                                    Scenes
                                  </h4>

                                  <div className="space-x-4 flex items-center gap-2">
                                    {isActive || isInQueue ? (
                                      <div
                                        role="button"
                                        tabIndex={0}
                                        onClick={(e) => e.stopPropagation()}
                                        onKeyDown={(e) => {
                                          if (
                                            e.key === "Enter" ||
                                            e.key === " "
                                          ) {
                                            e.stopPropagation();
                                          }
                                        }}
                                      >
                                        <Button
                                          className="text-white text-sm p-1 px-2 rounded-lg"
                                          color="danger"
                                          size="sm"
                                          variant="bordered"
                                          onPress={() =>
                                            handleStopGenerating(segment.name)
                                          }
                                        >
                                          {isInQueue
                                            ? "Remove Queue"
                                            : "Stop Generating"}
                                        </Button>
                                      </div>
                                    ) : (
                                      (() => {
                                        // Check if all scenes in the segment have videos
                                        const allScenesHaveVideos =
                                          segment.scenes.every(
                                            (scene) => scene.video_url,
                                          );

                                        // Only show button if not all scenes have videos
                                        if (!allScenesHaveVideos) {
                                          return (
                                            <div
                                              role="button"
                                              tabIndex={0}
                                              onClick={(e) =>
                                                e.stopPropagation()
                                              }
                                              onKeyDown={(e) => {
                                                if (
                                                  e.key === "Enter" ||
                                                  e.key === " "
                                                ) {
                                                  e.stopPropagation();
                                                }
                                              }}
                                            >
                                              <Button
                                                className="text-black text-sm bg-primary-500 p-1 px-2 rounded-lg"
                                                color="primary"
                                                isDisabled={
                                                  isActive || isInQueue
                                                }
                                                size="sm"
                                                variant="solid"
                                                onPress={() =>
                                                  handleGenerateSegment(
                                                    segment.name,
                                                  )
                                                }
                                              >
                                                <span className="flex items-center gap-2">
                                                  Generate Segment
                                                </span>
                                              </Button>
                                            </div>
                                          );
                                        }

                                        return null;
                                      })()
                                    )}
                                  </div>
                                </div>

                                <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                                  {[...segment.scenes]
                                    .sort(
                                      (a, b) => a.scene_number - b.scene_number,
                                    )
                                    .map((scene) => {
                                      const status = sceneStatuses[scene.id];

                                      const isSelected =
                                        selectedScene?.id === scene.id;

                                      return (
                                        <Card
                                          key={scene.id}
                                          isPressable
                                          className={cn(
                                            "cursor-pointer w-full transition-all duration-200 border border-transparent",
                                            isSelected
                                              ? "bg-neutral-900 border-primary-500"
                                              : "bg-neutral-900 border-neutral-800",
                                          )}
                                          onPress={() =>
                                            setSelectedScene(scene)
                                          }
                                        >
                                          <CardBody className="w-full">
                                            <div className="flex items-center justify-between">
                                              <div className="flex items-center gap-3">
                                                <div>
                                                  <p
                                                    className={b3({
                                                      class:
                                                        "text-white font-medium",
                                                    })}
                                                  >
                                                    Scene {scene.scene_number}
                                                  </p>
                                                  <p
                                                    className={b4({
                                                      class:
                                                        "text-white text-xs truncate max-w-[150px]",
                                                    })}
                                                  >
                                                    {scene.title ||
                                                      scene.description}
                                                  </p>
                                                </div>
                                              </div>

                                              <div className="flex flex-col items-end gap-1">
                                                {(() => {
                                                  // Use the most up-to-date scene data
                                                  const currentScene =
                                                    isSelected && selectedScene
                                                      ? selectedScene
                                                      : scene;

                                                  if (
                                                    status?.status ===
                                                    "processing"
                                                  ) {
                                                    return (
                                                      <Chip
                                                        color="default"
                                                        size="sm"
                                                        variant="dot"
                                                      >
                                                        Generating
                                                      </Chip>
                                                    );
                                                  } else if (
                                                    status?.status === "failed"
                                                  ) {
                                                    if (
                                                      status.error ===
                                                      "cancelled"
                                                    ) {
                                                      return null;
                                                    }

                                                    return (
                                                      <Chip
                                                        color="danger"
                                                        size="sm"
                                                        variant="dot"
                                                      >
                                                        Failed
                                                      </Chip>
                                                    );
                                                  } else if (
                                                    status?.status ===
                                                      "completed" ||
                                                    currentScene.video_url
                                                  ) {
                                                    return (
                                                      <Chip
                                                        color="primary"
                                                        size="sm"
                                                        variant="dot"
                                                      >
                                                        Done
                                                      </Chip>
                                                    );
                                                  } else if (isActive) {
                                                    return (
                                                      <Chip
                                                        color="warning"
                                                        size="sm"
                                                        variant="bordered"
                                                      >
                                                        Queued
                                                      </Chip>
                                                    );
                                                  }

                                                  return null;
                                                })()}
                                              </div>
                                            </div>
                                          </CardBody>
                                        </Card>
                                      );
                                    })}
                                </div>
                              </div>
                            </div>
                          </AccordionItem>
                        );
                      })}
                  </Accordion>
                ) : (
                  <p className={b4({ class: "text-neutral-400" })}>
                    No segments available
                  </p>
                )}
              </ScrollShadow>
            </CardBody>
          </Card>

          {/* Scene Details */}
          <div className="flex flex-col flex-1 h-full gap-4">
            <Card className="bg-neutral-950 border border-white/10 p-4 h-full">
              <CardHeader>
                <div className="flex justify-between items-center w-full">
                  <h3 className={b1({ class: "text-white font-semibold" })}>
                    {selectedScene
                      ? `Scene ${selectedScene.scene_number}: ${selectedScene.title}`
                      : "Select a Scene"}
                  </h3>
                  {selectedScene &&
                    sceneStatuses[selectedScene.id]?.status === "failed" && (
                      <div className="flex gap-2">
                        <Button
                          color="default"
                          isDisabled={
                            sceneStatuses[selectedScene.id]?.status ===
                              "processing" ||
                            sceneStatuses[selectedScene.id]?.status ===
                              "pending"
                          }
                          size="sm"
                          startContent={<FiRefreshCw />}
                          variant="flat"
                          onPress={() => {
                            const segment = storyboard.segments.find((seg) =>
                              seg.scenes.some(
                                (scene) => scene.id === selectedScene.id,
                              ),
                            );

                            if (segment && selectedScene) {
                              handleGenerateScene(selectedScene, segment.name);
                            }
                          }}
                        >
                          Regenerate
                        </Button>
                      </div>
                    )}
                </div>
              </CardHeader>
              <Divider className="bg-white/10" />
              <CardBody>
                {selectedScene ? (
                  <ScrollShadow className="">
                    <div>
                      <div className="w-full">
                        {selectedScene?.video_url ? (
                          <div className="w-full h-[337px] rounded-3xl overflow-hidden">
                            <ReactPlayer
                              controls
                              loop
                              playing
                              config={{
                                file: {
                                  attributes: {
                                    id: `video-player-${selectedScene?.title}`,
                                    // crossOrigin: "anonymous" not needed here to fix CORS,
                                  },
                                },
                              }}
                              height="100%"
                              url={selectedScene?.video_url}
                              width="100%"
                            />
                          </div>
                        ) : (
                          <div className="relative w-full h-[337px] bg-[#141414] rounded-3xl overflow-hidden flex items-center justify-center">
                            {(() => {
                              const status = sceneStatuses[selectedScene.id];
                              const isProcessing =
                                status?.status === "processing";
                              const selectedSceneSegment =
                                storyboard.segments.find((segment) =>
                                  segment.scenes.some(
                                    (scene) => scene.id === selectedScene.id,
                                  ),
                                );
                              const isSegmentActive =
                                selectedSceneSegment?.name ===
                                currentGeneratingSegment?.segmentName;
                              const isQueued =
                                isSegmentActive &&
                                !isProcessing &&
                                !selectedScene?.video_url &&
                                status?.status !== "failed";

                              const progressPercentage =
                                progressValues[selectedScene.id] || 0;

                              if (isProcessing) {
                                return (
                                  <div className="absolute inset-0 bg-neutral-950 flex flex-col gap-6 items-center justify-center rounded-md">
                                    <CircularProgress
                                      showValueLabel
                                      classNames={{
                                        svg: "w-24 h-24 drop-shadow-md",
                                        indicator: "stroke-primary-500",
                                        track: "stroke-primary-500/10",
                                        value:
                                          "text-2xl font-semibold text-white",
                                      }}
                                      color="primary"
                                      label={`${progressPercentage}% complete • ~${Math.max(
                                        0,
                                        Math.ceil(
                                          70 - progressPercentage * 0.7,
                                        ),
                                      )}s remaining`}
                                      size="lg"
                                      value={progressPercentage}
                                    />
                                  </div>
                                );
                              } else if (isQueued) {
                                return (
                                  <div className="absolute inset-0 bg-neutral-950 flex flex-col gap-4 items-center justify-center rounded-md">
                                    <div className="animate-pulse">
                                      <Chip
                                        className="text-lg"
                                        color="primary"
                                        size="lg"
                                        variant="bordered"
                                      >
                                        Queued for Generation
                                      </Chip>
                                    </div>
                                    <div className="text-center space-y-1">
                                      <p className="text-white text-sm font-medium">
                                        Scene {selectedScene.scene_number} is in
                                        queue
                                      </p>
                                      <p className="text-white/60 text-xs">
                                        Will start generating soon
                                      </p>
                                    </div>
                                  </div>
                                );
                              } else if (
                                sceneStatuses[selectedScene.id]?.status ===
                                "failed"
                              ) {
                                const errorMessage =
                                  sceneStatuses[selectedScene.id]?.error;
                                const isInsufficientCredits = errorMessage
                                  ?.toLowerCase()
                                  .includes("insufficient credits");

                                if (isInsufficientCredits) {
                                  return (
                                    <div className="text-center space-y-2">
                                      <p className="flex items-center justify-center gap-2 text-red-100 font-semibold">
                                        <CircleAlertIcon />{" "}
                                        <span>Insufficient Credits</span>
                                      </p>
                                      <span className="flex items-center justify-center gap-4">
                                        <h6>
                                          You don&apos;t have enough credits to
                                          generate Scene{" "}
                                          {selectedScene.scene_number}. <br />
                                          Please purchase more credits to
                                          continue.{" "}
                                        </h6>
                                      </span>
                                    </div>
                                  );
                                }

                                return (
                                  <div className="text-center space-y-2">
                                    <p className="flex items-center justify-center gap-2 text-red-100 font-semibold">
                                      <CircleAlertIcon />{" "}
                                      <span>
                                        Oops! Unable to Generate Scene
                                      </span>
                                    </p>
                                    <span className="flex items-center justify-center gap-4">
                                      <h6>
                                        Something went wrong while creating the
                                        video for Scene{" "}
                                        {selectedScene.scene_number}. <br />
                                        Please try regenerating.{" "}
                                      </h6>
                                    </span>
                                  </div>
                                );
                              } else {
                                return (
                                  <div className="text-center">
                                    <p className="text-white/50 text-sm mb-4">
                                      No video available!
                                    </p>
                                  </div>
                                );
                              }
                            })()}
                          </div>
                        )}
                      </div>

                      <div className="mt-6">
                        <h4
                          className={h7({ class: "text-white mb-2 text-xl" })}
                        >
                          Description
                        </h4>
                        <p
                          className={b2({
                            class: "text-gray-300 leading-relaxed",
                          })}
                        >
                          {selectedScene.description}
                        </p>
                      </div>
                    </div>
                  </ScrollShadow>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <MdVideoLibrary className="mx-auto mb-4 text-4xl text-gray-600" />
                      <p className={b3({ class: "text-gray-400" })}>
                        Select a scene to view details and generation status
                      </p>
                    </div>
                  </div>
                )}
              </CardBody>
            </Card>

            <div className="flex items-center justify-between gap-4 mt-2 w-full">
              <Button
                className="rounded-[36px] px-8 py-3 border-secondary-100 w-full"
                startContent={<HiArrowLeft />}
                variant="bordered"
                onPress={() =>
                  router.push(`/projects/${projectId}/shortfilm/character`)
                }
              >
                Back to Character
              </Button>
              <Button
                className="rounded-[36px] px-8 py-3 bg-primary-500 text-black font-medium w-full"
                endContent={<HiArrowRight />}
                // isDisabled={(() => {
                //   const allScenesHaveVideos = storyboard.segments.every(
                //     (segment) =>
                //       segment.scenes.every((scene) => scene.video_url),
                //   );

                //   return !allScenesHaveVideos;
                // })()}
                onPress={() => router.push(`/video-edit/${projectId}`)}
              >
                Continue to Editing
              </Button>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
