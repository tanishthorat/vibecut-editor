"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Textarea,
  Tooltip,
  useDisclosure,
  CircularProgress,
  Spinner,
  addToast,
  Chip,
} from "@heroui/react";
import { FiX } from "react-icons/fi";
import { HiArrowLeft, HiArrowRight } from "react-icons/hi2";
import { useParams, useRouter } from "next/navigation";
import ReactPlayer from "react-player";
import { useNextStep } from "nextstepjs";

import MainLayout from "@/components/mainLayout";
import { b2, h5, h7 } from "@/components/primitives";
import ProgressBar from "@/components/progressbar";
import { GenerateSceneIcon } from "@/components/icons";
import Scene from "@/models/scene";
import { useProject } from "@/hooks/useProject";
import CardList from "@/components/cards/CardList";
import ProjectNotFound from "@/components/error/ProjectNotFound";

export default function SceneGeneration() {
  const router = useRouter();
  const { isOpen, onClose } = useDisclosure();
  const [currentView, setCurrentView] = useState("List");
  const [isLoadingScenes, setIsLoadingScenes] = useState(false);
  const [newSceneLoading, setnewSceneLoading] = useState(false);
  const params = useParams();
  const projectId = params?.project_id as string;

  const scenesFetchRef = useRef(false);
  const {
    getProject,
    currentProject,
    script,
    getScript,
    generateAllSceneVideos,
    isLoading,
    errors: { scenes: SceneErrors },
    progress: { scenes: videoProgress },
    scenes,
    regenrateScene,
    stopAllSceneGeneration,
    isWebTourActive,
    fetchProjectData,
    projectNotFound,
  } = useProject();
  const { currentStep, startNextStep, closeNextStep, setCurrentStep } =
    useNextStep();

  const [localScenes, setLocalScenes] = useState<Scene[]>([]);
  const [selectedScene, setSelectedScene] = useState<Scene | null>(null);
  const isGeneratingVideo = isLoading.scenes;
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);

  const [editingField, setEditingField] = useState<
    "title" | "description" | null
  >(null);
  const [editFormData, setEditFormData] = useState({
    title: "",
    description: "",
  });
  const [editErrors, setEditErrors] = useState({
    title: "",
    description: "",
  });
  const [formData, setFormData] = useState({
    title: "",
    description: "",
  });
  const [errors, setErrors] = useState({
    title: "",
    description: "",
  });
  // Check if all scenes have videos
  const allScenesHaveVideos = useMemo(() => {
    if (!scenes || scenes.length === 0) return false;

    return scenes.every((scene) => scene.video_url);
  }, [scenes]);

  useEffect(() => {
    const fetchProjectAndScript = async () => {
      if (!projectId || script) return;

      try {
        setIsLoadingScenes(true);

        const projectData = await fetchProjectData(projectId);

        if (projectData.script) {
          const scriptData = projectData.script;

          if (!scriptData?.scenes || scriptData.scenes.length === 0) {
            console.error("No scenes found in this script");

            return;
          }

          // Set selected scene if not already set or if current selection is invalid
          if (
            !selectedScene ||
            !scriptData.scenes.find((scene) => scene.id === selectedScene.id)
          ) {
            setSelectedScene(scriptData.scenes[0]);
          }

          // Start video generation for scenes without videos (commented out as in original)
          // try {
          //   const result = await generateAllSceneVideos(scriptData);
          // } catch (error) {
          //   console.error("Error starting video generation:", error);
          // }
        } else {
          console.error("No script found for this project");
        }
      } catch (error) {
        console.error(
          "Error fetching project data:",
          error instanceof Error
            ? error.message
            : "Failed to load project data",
        );
      } finally {
        setIsLoadingScenes(false);
      }
    };

    // Only run this effect once when component mounts or when projectId changes
    if (!scenesFetchRef.current && projectId) {
      scenesFetchRef.current = true;
      fetchProjectAndScript();
    }
  }, [projectId, fetchProjectData]);

  // ADDED: Separate useEffect to handle selectedScene updates when scenes change
  useEffect(() => {
    // Ensure selectedScene is valid when scenes change
    if (scenes && scenes.length > 0) {
      if (
        selectedScene &&
        scenes.find((scene) => scene.id === selectedScene.id)
      ) {
        const sceneExists =
          scenes.find((scene) => scene.id === selectedScene.id) || scenes[0];

        setSelectedScene(sceneExists);
      } else {
        setSelectedScene(scenes[0]);
      }
    } else if (selectedScene && scenes.length === 0) {
      setSelectedScene(null);
    }
  }, [scenes, selectedScene]);

  useEffect(() => {
    if (isWebTourActive) {
      if (shouldShowGenerateButton) {
        startNextStep("trailer-scene-tour");
      } else if (shouldShowStopButton) {
        startNextStep("trailer-scene-stop-tour");
      }
      if (allScenesHaveVideos) {
        startNextStep("trailer-scene-tour");
        setCurrentStep(currentStep + 1);
      }
    }
  }, [isWebTourActive, allScenesHaveVideos]);

  // Get the progress display logic
  const getSceneProgressDisplay = useCallback(
    (scene: Scene | null) => {
      if (!scene) return null;

      const hasVideo = !!scene.video_url;
      const progress = videoProgress[scene.id];

      // Don't show progress if video is already available
      if (hasVideo) {
        return null;
      }

      // Show progress only if generation is in progress and no video exists
      if (scene.isgeneratingVideo && !hasVideo) {
        return progress;
      }

      return null;
    },
    [videoProgress, isGeneratingVideo],
  );

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleEditClick = (field: "title" | "description") => {
    setEditingField(field);
    setEditFormData((prev) => ({
      ...prev,
      [field]: selectedScene?.[field] || "",
    }));
    setEditErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleEditChange = (field: "title" | "description", value: string) => {
    setEditFormData((prev) => ({ ...prev, [field]: value }));
    setEditErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleEditSave = (field: "title" | "description") => {
    if (!editFormData[field]?.trim()) {
      setEditErrors((prev) => ({
        ...prev,
        [field]: `${field.charAt(0).toUpperCase() + field.slice(1)} cannot be empty`,
      }));

      return;
    }

    // Update selected scene
    const updatedScene = selectedScene
      ? { ...selectedScene, [field]: editFormData[field] }
      : null;

    setSelectedScene(updatedScene);

    // Update local scenes
    const updatedScenes = localScenes.map((scene) =>
      scene.id === selectedScene?.id
        ? { ...scene, [field]: editFormData[field] }
        : scene,
    );

    setLocalScenes(updatedScenes);
    setEditingField(null);
    setEditErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleEditCancel = () => {
    setEditingField(null);
  };

  // Check if any scenes are currently generating
  const anyScenesGenerating = useMemo(() => {
    if (!scenes || scenes.length === 0) return false;

    return scenes.some((scene) => scene.isgeneratingVideo);
  }, [scenes]);

  // Determine button state
  const shouldShowGenerateButton =
    !allScenesHaveVideos && !isGeneratingAll && !anyScenesGenerating;
  const shouldShowStopButton = isGeneratingAll || anyScenesGenerating;

  const handleGenerateAllScenes = async () => {
    if (script) {
      // Create new abort controller for this generation session

      setIsGeneratingAll(true);
      closeNextStep();

      try {
        await generateAllSceneVideos(script);
      } catch (error) {
        // Check if error was due to abortion
        addToast({
          title: "Scene generation Failed",
          description: "The scene generation process stopped.",
          color: "danger",
        });
        // if (error instanceof Error && error.name === "AbortError") {
        //    console.error("Scene generation was cancelled");
        // } else {
        //   console.error("Error in scene generation:", error);
        // }
      } finally {
        setIsGeneratingAll(false);
      }
    }
  };

  const handleStopGeneratingAllScenes = () => {
    stopAllSceneGeneration();

    // Update local state
    setIsGeneratingAll(false);
    if (isWebTourActive) {
      closeNextStep();
    }
  };

  const handleRegenerate = async () => {
    if (script && selectedScene) {
      await regenrateScene(script, selectedScene);
    }
  };

  // Show project not found if project is not found
  if (projectNotFound) {
    return (
      <main className="bg-black min-h-screen text-white">
        <MainLayout>
          <ProjectNotFound />
        </MainLayout>
      </main>
    );
  }

  return (
    <main className="bg-black min-h-screen text-white">
      <MainLayout>
        <div className="mx-auto pt-4">
          <h1 className={h5({ class: "text-center text-white mb-2" })}>
            Scene Manager
          </h1>
          <p className={b2({ class: "text-center text-neutral-400 mb-4" })}>
            Review and customize your scenes
          </p>
          <ProgressBar currentStep={3} isLoading={isGeneratingVideo} />
          <div className="flex flex-row items-start w-full gap-5 pb-8 mt-4">
            <CardList
              showVideoStatus
              headerBtn={
                <div className="flex justify-end">
                  {!isGeneratingAll && shouldShowGenerateButton ? (
                    <Button
                      className="bg-primary-500 text-black font-semibold rounded-md px-6 py-2"
                      id="trailer-scene-step-1"
                      isDisabled={
                        isLoadingScenes ||
                        scenes.length === 0 ||
                        isLoading.script
                      }
                      onPress={handleGenerateAllScenes}
                    >
                      Generate All Scene
                    </Button>
                  ) : (
                    shouldShowStopButton && (
                      <Button
                        className=" text-white font-semibold rounded-md px-6 py-2"
                        color="danger"
                        id="trailer-scene-step-1"
                        variant="bordered"
                        onPress={handleStopGeneratingAllScenes}
                      >
                        Stop Generating
                      </Button>
                    )
                  )}
                </div>
              }
              isLoadingScript={isLoadingScenes}
              sceneErrors={SceneErrors}
              scenes={scenes}
              selectedScene={selectedScene}
              setSelectedScene={setSelectedScene}
              videoProgress={videoProgress}
            />

            <div className="flex w-full flex-col gap-4 lg:gap-8 max-w-[43vw]">
              <Card
                className="w-full min-h-[30rem] max-h-[calc(100vh-22rem)] border border-white border-opacity-25 bg-black rounded-[36px] p-2 lg:p-8 flex flex-col gap-4"
                style={{
                  background:
                    "linear-gradient(black, black) padding-box, linear-gradient(0deg, #9EFF3E -56.49%, rgba(158, 255, 62, 0.25) 156.85%) border-box",
                  border: "1px solid transparent",
                  boxShadow: "0px 4px 4px 0px rgba(158, 255, 62, 0.25)",
                }}
              >
                <CardHeader className="w-full justify-between">
                  <h6
                    className={h7({
                      class: "text-white font-semibold text-xl py-1.5",
                    })}
                  >
                    Scene Preview
                    {isGeneratingVideo && (
                      <span className="ml-2 text-sm font-normal text-primary-400">
                        Generating videos...
                      </span>
                    )}
                  </h6>
                  {selectedScene &&
                    SceneErrors[selectedScene.id] &&
                    SceneErrors[selectedScene.id] !== "cancelled" && (
                      <Button
                        className="text-black px-2 md:px-6 py-2 rounded-[36px] font-medium text-wrap text-xs md:text-sm bg-primary-400"
                        endContent={
                          <GenerateSceneIcon className="text-black" />
                        }
                        isLoading={false}
                        onPress={handleRegenerate}
                      >
                        {isLoading.characters ? (
                          <div className="flex items-center gap-2">
                            <Spinner color="default" size="sm" />
                            <span>Generating...</span>
                          </div>
                        ) : (
                          "Regenerate"
                        )}
                      </Button>
                    )}
                </CardHeader>

                <Divider className="bg-white bg-opacity-25" />

                {/* Update progress display */}

                {selectedScene &&
                  SceneErrors[selectedScene.id] &&
                  SceneErrors[selectedScene.id] !== "cancelled" && (
                    <div className="mt-2 p-2 bg-red-900/20 border border-red-500 rounded-lg">
                      <p className="text-red-400 text-sm">
                        Oops! Unable to Generate Scene. Please try again.
                      </p>
                    </div>
                  )}
                <CardBody className="flex flex-col p-0 gap-2 w-full m-h-96 aspect-video custom-scrollbar">
                  <div className="w-full">
                    {selectedScene?.video_url ? (
                      <div className="w-full m-h-96 aspect-video rounded-3xl overflow-hidden">
                        <ReactPlayer
                          controls
                          config={{
                            file: {
                              attributes: {
                                id: `video-player-${selectedScene?.id}`,
                              },
                            },
                          }}
                          height="100%"
                          url={selectedScene?.video_url}
                          width="100%"
                        />
                      </div>
                    ) : (
                      <div className="relative w-full aspect-video bg-[#141414] rounded-3xl overflow-hidden flex items-center justify-center">
                        {(() => {
                          const progressValue =
                            getSceneProgressDisplay(selectedScene);

                          return progressValue ? (
                            <CircularProgress
                              showValueLabel
                              classNames={{
                                indicator: "stroke-primary-500",
                                track: "stroke-white/10",
                                value: "text-white text-sm font-semibold",
                              }}
                              size="lg"
                              value={progressValue}
                            />
                          ) : (
                            <div className="text-center">
                              <div className="text-white/50 text-sm">
                                {selectedScene?.isgeneratingVideo ? (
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
                                        Scene {selectedScene?.scene_number} is
                                        in queue
                                      </p>
                                      <p className="text-white/60 text-xs">
                                        Will start generating soon
                                      </p>
                                    </div>
                                  </div>
                                ) : (
                                  "No video available"
                                )}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col">
                    <div className="w-full p-4 flex flex-col gap-4">
                      <div className="flex flex-row justify-between w-full">
                        <p
                          className={b2({ class: "text-white font-semibold" })}
                        >
                          Scene Title
                        </p>
                        {editingField === "title" ? (
                          <div className="flex gap-2">
                            <Tooltip content="Save changes">
                              <Button
                                isIconOnly
                                className="bg-transparent text-white hover:bg-white hover:text-black"
                                size="sm"
                                onPress={() => handleEditSave("title")}
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    d="M5 13l4 4L19 7"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                  />
                                </svg>
                              </Button>
                            </Tooltip>
                            <Tooltip content="Cancel">
                              <Button
                                isIconOnly
                                className="bg-transparent text-white hover:bg-white/10"
                                size="sm"
                                onPress={handleEditCancel}
                              >
                                <FiX size={16} />
                              </Button>
                            </Tooltip>
                          </div>
                        ) : null}
                      </div>
                      {editingField === "title" ? (
                        <div className="flex flex-col gap-2">
                          <Input
                            classNames={{
                              base: "max-w-full",
                              inputWrapper: `bg-black border-[#393939] rounded-xl h-full px-6 py-4 text-base ${
                                editErrors.title ? "border-red-500" : ""
                              }`,
                              input: "text-white text-base",
                            }}
                            value={editFormData.title}
                            variant="bordered"
                            onChange={(e) =>
                              handleEditChange("title", e.target.value)
                            }
                          />
                          {editErrors.title && (
                            <p className="text-red-500 text-sm mt-1">
                              {editErrors.title}
                            </p>
                          )}
                        </div>
                      ) : (
                        <Card className="rounded-xl">
                          <CardBody
                            className={`px-6 py-4 flex flex-row items-center ${
                              editingField === "description" ||
                              editingField === null
                                ? "justify-between"
                                : ""
                            }`}
                          >
                            <p className={b2({ class: "text-white" })}>
                              {selectedScene?.title}
                            </p>
                            {/* {editingField === "description" ||
                            editingField === null ? (
                              <Tooltip content="Edit title">
                                <Button
                                  isIconOnly
                                  className="bg-transparent text-white hover:bg-white/10"
                                  size="sm"
                                  onPress={() => handleEditClick("title")}
                                >
                                  <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="2"
                                    />
                                  </svg>
                                </Button>
                              </Tooltip>
                            ) : null} */}
                          </CardBody>
                        </Card>
                      )}
                    </div>

                    <div className="w-full p-4 flex flex-col gap-4">
                      <div className="flex flex-row justify-between w-full">
                        <p
                          className={b2({ class: "text-white font-semibold" })}
                        >
                          Scene Description
                        </p>
                        {editingField === "description" ? (
                          <div className="flex gap-2">
                            <Tooltip content="Save changes">
                              <Button
                                isIconOnly
                                className="bg-transparent text-white hover:bg-white hover:text-black"
                                size="sm"
                                onPress={() => handleEditSave("description")}
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    d="M5 13l4 4L19 7"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                  />
                                </svg>
                              </Button>
                            </Tooltip>
                            <Tooltip content="Cancel">
                              <Button
                                isIconOnly
                                className="bg-transparent text-white hover:bg-white/10"
                                size="sm"
                                onPress={handleEditCancel}
                              >
                                <FiX size={16} />
                              </Button>
                            </Tooltip>
                          </div>
                        ) : null}
                      </div>
                      {editingField === "description" ? (
                        <div className="flex flex-col gap-2">
                          <Textarea
                            classNames={{
                              input: "text-white text-base",
                              base: "resize-none",
                              inputWrapper: `bg-black border-[#393939] px-6 py-4 rounded-xl ${
                                editErrors.description ? "border-red-500" : ""
                              }`,
                            }}
                            maxRows={3}
                            minRows={3}
                            rows={3}
                            value={editFormData.description}
                            variant="bordered"
                            onChange={(e) =>
                              handleEditChange("description", e.target.value)
                            }
                          />
                          {editErrors.description && (
                            <p className="text-red-500 text-sm">
                              {editErrors.description}
                            </p>
                          )}
                        </div>
                      ) : (
                        <Card className="rounded-xl w-full h-[107px]">
                          <CardBody
                            className={`px-6 py-4 flex w-full flex-row ${
                              editingField === "title" || editingField === null
                                ? "justify-between gap-2"
                                : ""
                            }`}
                          >
                            <p
                              className={b2({
                                class:
                                  "text-white text-wrap break-words max-w-[92%]",
                              })}
                            >
                              {selectedScene?.description}
                            </p>
                            {/* {editingField === "title" ||
                            editingField === null ? (
                              <Tooltip content="Edit Description">
                                <Button
                                  isIconOnly
                                  className="bg-transparent text-white hover:bg-white/10"
                                  size="sm"
                                  onPress={() => handleEditClick("description")}
                                >
                                  <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="2"
                                    />
                                  </svg>
                                </Button>
                              </Tooltip>
                            ) : null} */}
                          </CardBody>
                        </Card>
                      )}
                    </div>
                  </div>
                </CardBody>
              </Card>

              <div className="flex flex-row justify-between w-full gap-2 lg:gap-12">
                <Button
                  className={b2({
                    class:
                      "rounded-[36px] w-full h-12 py-3 border-secondary-100",
                  })}
                  disabled={isGeneratingVideo || isLoadingScenes}
                  startContent={<HiArrowLeft />}
                  variant="bordered"
                  onPress={() => {
                    router.push(`/projects/${projectId}/character`);
                  }}
                >
                  Back to Characters
                </Button>
                <Button
                  className={b2({
                    class:
                      "rounded-[36px] w-full h-12 py-3 bg-primary-500 text-black disabled:bg-primary-800",
                  })}
                  disabled={isGeneratingVideo || !allScenesHaveVideos}
                  endContent={<HiArrowRight />}
                  id="trailer-scene-step-2"
                  variant="bordered"
                  onPress={() => {
                    router.push(`/projects/${projectId}/audio`);
                  }}
                >
                  Continue to Audio
                </Button>
              </div>
            </div>
          </div>
        </div>
      </MainLayout>

      {/* Modal remains the same */}
      <Modal
        hideCloseButton
        className="bg-transparent"
        isOpen={isOpen}
        size="md"
        onClose={onClose}
      >
        <ModalContent className="bg-[#141414] rounded-xl p-4">
          <ModalHeader className="flex justify-between items-center mb-4">
            <h2 className={h7({ class: "font-semibold text-white" })}>
              Create New Scene
            </h2>
            <Button
              isIconOnly
              className="bg-transparent text-gray-400 hover:text-white"
              variant="light"
              onPress={onClose}
            >
              <FiX size={24} />
            </Button>
          </ModalHeader>

          <ModalBody>
            <div className="mb-6">
              <h3 className="text-white font-semibold mb-6">Title of scene</h3>
              <Input
                classNames={{
                  base: "max-w-full",
                  inputWrapper: `bg-black border-[#393939] rounded-lg h-14 ${
                    errors.title ? "border-red-500" : ""
                  }`,
                  input: "text-white text-base",
                }}
                errorMessage={errors.title}
                isInvalid={!!errors.title}
                placeholder="Enter your title"
                value={formData.title}
                variant="bordered"
                onChange={(e) => handleInputChange("title", e.target.value)}
              />
            </div>
            <div className="mb-4">
              <h3 className="text-white font-semibold mb-6">
                Describe your scene
              </h3>
              <div
                className={`flex flex-col w-full bg-black rounded-lg p-3 gap-2 items-end border ${
                  errors.description ? "border-red-500" : "border-[#393939]"
                } hover:border-[#71717a] focus-within:border-white`}
              >
                <Textarea
                  classNames={{
                    input: "text-white text-base",
                    base: "resize-none",
                    inputWrapper: "bg-black border-none p-0",
                  }}
                  isInvalid={!!errors.description}
                  maxRows={3}
                  minRows={3}
                  placeholder="Describe your scene..."
                  rows={3}
                  value={formData.description}
                  variant="bordered"
                  onChange={(e) =>
                    handleInputChange("description", e.target.value)
                  }
                />
                <div
                  className={`flex flex-row w-full ${
                    errors.description ? "justify-between" : "justify-end"
                  }`}
                >
                  {errors.description && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.description}
                    </p>
                  )}
                  <Tooltip content="Rewrite scene with AI">
                    <Button
                      isIconOnly
                      className="rounded-full w-8 h-8 min-w-8 p-0"
                    >
                      <GenerateSceneIcon size={16} />
                    </Button>
                  </Tooltip>
                </div>
              </div>
            </div>
          </ModalBody>
          <ModalFooter className="px-8 py-6 flex justify-center">
            <Button
              className="bg-[#9EFF3E] h-[42px] text-black font-semibold w-full py-6 rounded-full"
              isLoading={newSceneLoading}
            >
              {newSceneLoading ? "Creating a new scene..." : "Create New Scene"}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </main>
  );
}
