"use client";

import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
  Spinner,
  Tooltip,
} from "@heroui/react";
import React, { useEffect, useRef, useState } from "react";
import { HiArrowLeft, HiArrowRight } from "react-icons/hi2";
import { useParams, useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { RiClapperboardAiFill } from "react-icons/ri";
import { ClapperboardIcon } from "lucide-react";
import { useNextStep } from "nextstepjs";

import { GenerateSceneIcon } from "@/components/icons";
import MainLayout from "@/components/mainLayout";
import { b2, b3, h5, h6, h7 } from "@/components/primitives";
import ProgressBar from "@/components/progressbar";
import Scene from "@/models/scene";
import AudioPlayer from "@/components/AudioPlayer";
import { useProject } from "@/hooks/useProject";
import {
  loadAssetsFromStorage,
  setWebTourActive,
} from "@/store/slices/projectSlice";
import CardList from "@/components/cards/CardList";
import ProjectNotFound from "@/components/error/ProjectNotFound";

export default function AudioIntegration() {
  const [currentView, setCurrentView] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("audioViewMode") || "List";
    }

    return "List";
  });

  const [selectedScene, setSelectedScene] = useState<Scene | null>(null);
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [generationProgress, setGenerationProgress] = useState<
    Record<number, number>
  >({});
  const params = useParams();
  const projectId = (params?.project_id as string) || "default-project";
  const [isGeneratingBackground, setIsGeneratingBackground] = useState(false);
  const [showEditOptions, setShowEditOptions] = useState(false);
  const [backgroundProgress, setBackgroundProgress] = useState(0);
  const {
    currentProject,
    script,
    generateAllAudio,
    assets,
    isLoading: { audio: isAudioLoading },
    generateAudio,
    fetchProjectData,
    errors,
    isWebTourActive,
    projectNotFound,
  } = useProject();
  const router = useRouter();
  const {
    startNextStep,
    setCurrentStep,
    currentStep,
    currentTour,
    closeNextStep,
  } = useNextStep();
  const sceneFetchRef = useRef(false);
  const dispatch = useDispatch();
  const { backgroundAudio, voiceoverUrls, videoUrls } = assets;
  const localScenes = script?.scenes;
  const isSceneGeneratingAudio = localScenes?.find(
    (scene) => scene.id === selectedScene?.id,
  )?.isgeneratingAudio;

  // Add this useEffect to handle page reload warning
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (isAudioLoading) {
        const message =
          "Audio generation is in progress. If you reload the page, your progress will be lost. Are you sure you want to leave?";

        event.preventDefault();
        event.returnValue = message;

        return message;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isAudioLoading]);

  useEffect(() => {
    localStorage.setItem("audioViewMode", currentView);
  }, [currentView]);

  useEffect(() => {
    if (selectedScene) {
      localStorage.setItem("selectedScene", JSON.stringify(selectedScene));
    }
  }, [selectedScene]);

  useEffect(() => {
    const initializeAudioPage = async () => {
      if (!projectId) return;

      try {
        if (projectId !== currentProject?.id && !script) {
          setIsPageLoading(true);
          const { project, script, shortfilm } =
            await fetchProjectData(projectId);

          if (script) {
            dispatch(loadAssetsFromStorage({ scriptId: script.id }));
          }
          const selectedScene = localStorage.getItem("selectedScene");

          if (selectedScene) {
            setSelectedScene(JSON.parse(selectedScene));
          }
        }
      } catch (error) {
        console.error("Error initializing audio page:", error);
      } finally {
        setIsPageLoading(false);
      }
    };

    // Run initialization when component mounts or when key dependencies change
    if (!sceneFetchRef.current) {
      sceneFetchRef.current = true;
      initializeAudioPage();
    }
  }, [projectId, currentProject, script]);

  useEffect(() => {
    if (isWebTourActive) {
      startNextStep("trailer-audio-tour");
    }
  }, [isWebTourActive]);

  // useEffect(() => {
  //   if (isGeneratingAudio) {
  //     // Set generating state when audio generation starts
  //     setIsGeneratingBackground(true);
  //     setBackgroundProgress(0);

  //     // Simulate progress for background soundtrack
  //     const interval = setInterval(() => {
  //       setBackgroundProgress((prev) => {
  //         if (prev >= 95) {
  //           clearInterval(interval);

  //           return 95;
  //         }

  //         return prev + 5;
  //       });
  //     }, 2000);

  //     return () => clearInterval(interval);
  //   } else if (backgroundAudio) {
  //     // When we have a URL, generation is complete
  //     setBackgroundProgress(100);
  //     setIsGeneratingBackground(false);
  //   }
  // }, [isGeneratingAudio, backgroundAudio]);

  // Add this useEffect to handle the final state when generation completes
  // useEffect(() => {
  //   if (backgroundProgress >= 95 && backgroundAudio) {
  //     setBackgroundProgress(100);
  //     setIsGeneratingBackground(false);
  //   }
  // }, [backgroundProgress, backgroundAudio]);

  const handleRegenerateVoiceOver = async () => {
    if (!selectedScene || !script) return;
    setIsGeneratingAudio(true);

    setGenerationProgress((prev) => ({
      ...prev,
      [selectedScene.scene_number]: 0,
    }));

    // Simulate progress for the selected scene
    const interval = setInterval(() => {
      setGenerationProgress((prev) => {
        const currentProgress = prev[selectedScene.scene_number] || 0;

        if (currentProgress >= 95) {
          clearInterval(interval);

          return prev;
        }

        return {
          ...prev,
          [selectedScene.scene_number]: currentProgress + 5,
        };
      });
    }, 5000);

    try {
      await generateAudio(script, selectedScene);
      setIsGeneratingAudio(false);
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const handleGenerateAllAudio = async () => {
    if (!script) return;

    setIsGeneratingAudio(true);
    setGenerationProgress({});

    try {
      await generateAllAudio(script);
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const handleEditing = () => {
    setShowEditOptions(true);
    currentTour && setCurrentStep(currentStep + 1);
  };

  const handleAutoEdit = () => {
    setShowEditOptions(false);
    router.push(`/projects/${projectId}/export`);
    closeNextStep();
    dispatch(setWebTourActive(false));
  };

  const handleManualEdit = () => {
    setShowEditOptions(false);
    router.push(`/video-edit/${projectId}`);
    closeNextStep();
    dispatch(setWebTourActive(false));
  };

  // Show project not found if project is not found
  if (projectNotFound) {
    return (
      <div className="bg-black min-h-screen text-white">
        <MainLayout>
          <ProjectNotFound />
        </MainLayout>
      </div>
    );
  }

  return (
    <div className="bg-black min-h-screen text-white">
      <MainLayout>
        <div className="mx-auto pt-4">
          <h1 className={h5({ class: "text-center text-white mb-2" })}>
            Audio Integration
          </h1>
          <p className="text-center text-neutral-400 mb-8">
            Add voiceovers, sound effects and music to your scenes.
          </p>
          <ProgressBar
            currentStep={4}
            isLoading={localScenes?.some((scene) => scene.isgeneratingAudio)}
          />
        </div>

        <div className="flex flex-row items-start w-full gap-5 pb-8">
          <CardList
            cardTitle="Scene List"
            headerBtn={
              <Tooltip
                showArrow
                content="Generate audio only for scenes not yet generated"
              >
                <Button
                  id="trailer-audio-step-1"
                  isDisabled={!script || isAudioLoading || isGeneratingAudio}
                  onPress={handleGenerateAllAudio}
                >
                  Generate All Audios
                </Button>
              </Tooltip>
            }
            isLoadingScript={isPageLoading}
            scenes={localScenes}
            selectedScene={selectedScene}
            setSelectedScene={setSelectedScene}
            // viewModeStorageKey="audioViewMode"
            // selectedSceneStorageKey="selectedScene"
          />

          <div className="flex w-full h-[66vh] flex-col gap-6">
            <Card
              className="w-full h-full border border-white border-opacity-25 bg-black rounded-[36px] p-2 lg:p-8 flex flex-col gap-4"
              style={{
                background:
                  "linear-gradient(black, black) padding-box, linear-gradient(0deg, #9EFF3E -56.49%, rgba(158, 255, 62, 0.25) 156.85%) border-box",
                border: "1px solid transparent",
                boxShadow: "0px 4px 4px 0px rgba(158, 255, 62, 0.25)",
              }}
            >
              {isPageLoading ? (
                <div className="mx-auto pt-8 flex items-center justify-center h-full min-h-[30vh]">
                  <Spinner color="primary" size="md" />
                </div>
              ) : (
                <>
                  <CardHeader className="w-full justify-between">
                    <h6
                      className={h7({
                        class: "text-white font-semibold text-xl p-1.5",
                      })}
                    >
                      {`Scene ${selectedScene?.scene_number} Voice Over: ${selectedScene?.title}`}
                    </h6>
                  </CardHeader>
                  <Divider className="bg-white bg-opacity-25" />
                  <CardBody className="w-full flex flex-col gap-4 custom-scrollbar">
                    <h6
                      className={h6({
                        class: "text-white font-semibold text-lg mb-6",
                      })}
                    >
                      Audio Preview
                    </h6>
                    <AudioPlayer
                      key={`voiceover-player-${selectedScene?.id}`}
                      audioFile={
                        selectedScene?.id && voiceoverUrls[selectedScene.id]
                          ? voiceoverUrls[selectedScene.id]
                          : ""
                      }
                      buttonSize="md"
                      error={selectedScene && errors.audio[selectedScene.id]}
                      estimatedTime="This may take 1-3 minutes"
                      generationMessage={`Generating voice over for Scene ${selectedScene?.scene_number}...`}
                      generationProgress={backgroundProgress}
                      height={60}
                      isGenerating={isSceneGeneratingAudio}
                      progressColor="#9EFF3E"
                      waveColor="#333333"
                    />
                    <div className="flex flex-row gap-4 justify-end">
                      {/* <Button
                    key="save-voiceover"
                    className="max-w-10 bg-white text-black rounded-[36px]"
                    isDisabled={isGeneratingAudio}
                  >
                    Save
                  </Button> */}
                      {!selectedScene?.is_title_scene && (
                        <Button
                          key="regenerate-voiceover"
                          className="text-black px-6 py-2 rounded-[36px] font-medium bg-primary-500 disabled:cursor-not-allowed disabled:bg-primary-500/50"
                          endContent={
                            <GenerateSceneIcon className="text-black" />
                          }
                          isDisabled={
                            selectedScene?.is_title_scene ||
                            isSceneGeneratingAudio
                          }
                          isLoading={isGeneratingAudio}
                          onPress={handleRegenerateVoiceOver}
                        >
                          {(() => {
                            const hasAudioExist =
                              selectedScene?.id &&
                              voiceoverUrls[selectedScene.id];

                            const hasVoiceover = selectedScene?.voiceover?.text;

                            if (hasVoiceover) {
                              return hasAudioExist
                                ? "Regenerate Voice Over"
                                : "Generate Voice Over";
                            } else {
                              return hasAudioExist
                                ? "Regenerate Sound Effects"
                                : "Generate Sound Effects";
                            }
                          })()}
                        </Button>
                      )}
                    </div>
                    <h6
                      className={h6({
                        class: "text-white font-semibold text-lg",
                      })}
                    >
                      Scene Voice Over
                    </h6>
                    <div className="border border-[#393939] bg-[#141414] rounded-xl p-6">
                      {selectedScene?.voiceover?.text ? (
                        <p className={b3({ class: "text-white" })}>
                          {selectedScene.voiceover.text}
                        </p>
                      ) : (
                        <p className={b3({ class: "text-white" })}>
                          No voice over for this scene
                        </p>
                      )}
                    </div>
                  </CardBody>
                </>
              )}
            </Card>

            {/* removed due to model issue */}
            {/* <Card
              className="w-full border border-white border-opacity-25 bg-black rounded-[36px] p-8 flex flex-col gap-8"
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
                    class: "text-white font-semibold text-xl",
                  })}
                >
                  Background Soundtrack
                </h6>
              </CardHeader>
              <Divider className="bg-white bg-opacity-25" />
              <CardBody className="w-full flex flex-col gap-4">
                <h6
                  className={h6({
                    class: "text-white font-semibold text-lg mb-6",
                  })}
                >
                  Background Preview
                </h6>
                {isGeneratingBackground || isLoading || isAudioLoading ? (
                  <div className="flex flex-col items-center justify-center gap-4 h-[120px]">
                    <div className="relative">
                      <div className="flex items-center justify-center p-6">
                        <CircularProgress color="primary" size="md" />
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-white mb-2 animate-pulse">
                        Generating background soundtrack...
                      </p>
                      <Progress
                        aria-label="Background soundtrack generation progress"
                        className="max-w-md"
                        color="primary"
                        size="sm"
                        value={backgroundProgress}
                      />
                      <div className="flex items-center justify-center gap-2 mt-2">
                        <span className="text-neutral-400 text-sm">
                          Processing
                        </span>
                        <span className="animate-bounce">.</span>
                        <span className="animate-bounce delay-100">.</span>
                        <span className="animate-bounce delay-200">.</span>
                      </div>
                      <p className="text-neutral-400 text-sm mt-2">
                        This may take 2-3 minutes
                      </p>
                    </div>
                  </div>
                ) : (
                  <AudioPlayer
                    audioFile={backgroundAudio}
                    buttonSize="md"
                    height={60}
                    progressColor="#9EFF3E"
                    waveColor="#333333"
                  />
                )}
                <h6
                  className={h6({
                    class: "text-white font-semibold text-lg mb-6",
                  })}
                >
                  Scene Background Soundtrack Description
                </h6>
                <div className="border border-[#393939] bg-[#141414] rounded-xl p-6">
                  {script?.sound_effect}
                </div>
              </CardBody>
            </Card> */}

            <div className="flex flex-row justify-between w-full gap-12">
              <Button
                className={b2({
                  class: "rounded-[36px] w-full h-12 py-3 border-secondary-100",
                })}
                startContent={<HiArrowLeft />}
                variant="bordered"
                onPress={() => {
                  router.push(`/projects/${projectId}/scene`);
                }}
              >
                Back to Scenes
              </Button>
              <Button
                className={b2({
                  class:
                    "rounded-[36px] w-full h-12 py-3 bg-primary-500 text-black disabled:bg-primary-800",
                })}
                disabled={
                  isGeneratingAudio ||
                  isPageLoading ||
                  isGeneratingBackground ||
                  isAudioLoading
                }
                endContent={<HiArrowRight />}
                id="trailer-audio-step-2"
                variant="bordered"
                onPress={handleEditing}
              >
                Continue to Editing
              </Button>
            </div>
          </div>
        </div>
      </MainLayout>
      <Modal
        className="bg-transparent"
        isDismissable={isWebTourActive ? false : true}
        isOpen={showEditOptions}
        size="xl"
        onClose={() => setShowEditOptions(false)}
      >
        <ModalContent className="bg-[#141414] rounded-xl p-4 py-6">
          <ModalHeader className="flex justify-between items-center">
            <h2 className={h7({ class: "font-semibold text-white" })}>
              Choose Editing Option
            </h2>
          </ModalHeader>

          <ModalBody className="flex flex-col gap-4">
            <p className={b2({ class: "text-gray-300 text-center mb-4" })}>
              How do you want to edit? <br /> Quick auto mode or detailed manual
              mode.
            </p>

            <div className="flex  gap-3" id="trailer-audio-step-3">
              <Button
                className="w-full bg-primary-500 text-black rounded-xl p-4 h-auto flex flex-col gap-2 items-start hover:bg-primary-600"
                variant="shadow"
                onPress={handleAutoEdit}
              >
                <div className="flex items-center gap-3 w-full">
                  <RiClapperboardAiFill className="text-black h-6 w-6" />
                  <span className="text-lg font-semibold">Auto Edit</span>
                </div>
                <div className="bg-white bg-opacity-90 text-black text-sm px-3 py-1 rounded-lg w-full text-left text-wrap">
                  Auto mode, quick edits.
                </div>
              </Button>

              <Button
                className="w-full bg-blue-500 text-white rounded-xl p-4 h-auto flex flex-col gap-2 items-start hover:bg-blue-600"
                variant="shadow"
                onPress={handleManualEdit}
              >
                <div className="flex items-center gap-3 w-full">
                  <ClapperboardIcon className="text-white h-6 w-6" />
                  <span className="text-lg font-semibold">Manual Edit</span>
                </div>
                <div className="bg-white bg-opacity-90 text-black text-sm px-3 py-1 rounded-lg w-full text-left text-wrap">
                  Full control, custom settings
                </div>
              </Button>
            </div>
          </ModalBody>
        </ModalContent>
      </Modal>
    </div>
  );
}
