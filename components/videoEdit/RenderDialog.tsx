import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Select,
  SelectItem,
  Progress,
  Spinner,
  Card,
  CardBody,
  Divider,
  Chip,
} from "@heroui/react";
import { Download, X, Clock, Video, FilePenIcon } from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/store";
import { startRender, checkRenderStatus } from "@/store/services/renderService";
import { resetRender, addToHistory } from "@/store/slices/renderSlice";
import FeedbackForm from "@/components/feedbackForm/FeedbackForm";
import {
  markFeedbackSubmitted,
  hasFeedbackForProject,
  storeProjectDataLocal,
  getProjectData,
  markFinalVideoEditMode,
  getFinalVideoEditMode,
} from "@/utils/projectStorage";
import { setFinalShortfilmVideo } from "@/store/services/shortfilmService";
import { setFinalTrailerVideo } from "@/store/services/scriptService";
import { useVideoProject } from "@/hooks/useVideoProject";

interface RenderDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

// Add interface for render storage data
interface RenderStorageData {
  lastRenderedProjectHash: string;
  lastRenderedVideoUrl: string;
  lastRenderTimestamp: number;
  outputSettings: {
    format: string;
    quality: string;
    resolution: string;
  };
}

export const RenderDialog: React.FC<RenderDialogProps> = ({
  isOpen,
  onClose,
}) => {
  const dispatch = useAppDispatch();
  const { tracks, canvasProperties, compositionDurationInFrames } =
    useAppSelector((state) => state.editing);
  const { currentProject } = useAppSelector((state) => state.project);
  const renderState = useAppSelector((state) => state.render);
  const storyboard = useAppSelector((state) => state.project.storyboard);
  const script = useAppSelector((state) => state.project.script);
  const renderCompletionProcessedRef = useRef<string | null>(null);
  const { activeProject, saveProject } = useVideoProject();

  const [outputSettings, setOutputSettings] = useState({
    format: "mp4" as const,
    quality: "medium" as const,
    resolution: "1080p" as const,
  });

  // Feedback form states
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [hasFeedbackForCurrentProject, setHasFeedbackForCurrentProject] =
    useState(false);

  // Persisted render state
  const [persistedRenderData, setPersistedRenderData] =
    useState<RenderStorageData | null>(null);

  // Load persisted render data when component mounts or project changes
  useEffect(() => {
    if (currentProject?.id) {
      const projectData = getProjectData(currentProject.id);

      if (projectData?.renderData) {
        setPersistedRenderData(projectData.renderData as RenderStorageData);
        // Restore output settings from last render
        if (projectData.renderData.outputSettings) {
          setOutputSettings(projectData.renderData.outputSettings as any);
        }
      }
    }
  }, [currentProject?.id]);

  // Check feedback status when component mounts or project changes
  useEffect(() => {
    if (currentProject?.id) {
      // Check if user has given feedback for this specific project
      const hasProjectFeedback = hasFeedbackForProject(currentProject.id);

      setHasFeedbackForCurrentProject(hasProjectFeedback);
    }
  }, [currentProject?.id]);

  // Create a hash of the current project state to detect changes
  const getCurrentProjectHash = useCallback(() => {
    return JSON.stringify({
      tracks,
      canvasProperties,
      compositionDurationInFrames,
      outputSettings,
    });
  }, [tracks, canvasProperties, compositionDurationInFrames, outputSettings]);

  // Store render data in localStorage
  const storeRenderData = useCallback(
    (
      projectHash: string,
      videoUrl: string,
      settings: typeof outputSettings,
    ) => {
      if (!currentProject?.id) return;

      const renderData: RenderStorageData = {
        lastRenderedProjectHash: projectHash,
        lastRenderedVideoUrl: videoUrl,
        lastRenderTimestamp: Date.now(),
        outputSettings: settings,
      };

      // Store in project data
      const existingProjectData = getProjectData(currentProject.id) || {
        projectId: currentProject.id,
        lastUpdated: new Date().toISOString(),
      };

      storeProjectDataLocal(currentProject.id, {
        ...existingProjectData,
        renderData,
      });

      setPersistedRenderData(renderData);
    },
    [currentProject?.id],
  );

  // Get the final video URL (prioritize current render, then persisted, then storyboard)
  const finalVideoUrl = useMemo(() => {
    if (currentProject?.project_type === "SHORTFILM") {
      return (
        storyboard?.video_url ||
        renderState.renderedVideoUrl ||
        persistedRenderData?.lastRenderedVideoUrl
      );
    } else {
      return (
        script?.video_url ||
        renderState.renderedVideoUrl ||
        persistedRenderData?.lastRenderedVideoUrl
      );
    }
  }, [
    renderState.renderedVideoUrl,
    persistedRenderData?.lastRenderedVideoUrl,
    storyboard?.video_url,
    script?.video_url,
  ]);

  // Check if project has been modified since last render
  const hasProjectChanged = useMemo(() => {
    // If no persisted render data, no changes to compare
    if (!persistedRenderData?.lastRenderedProjectHash) {
      return false;
    }

    // If currently rendering, don't show changes
    if (renderState.isRendering) {
      return false;
    }

    const finalVideoEditMode = getFinalVideoEditMode(currentProject?.id || "");

    if (finalVideoEditMode === "auto") {
      return true;
    }

    // Compare current hash with persisted hash
    const currentHash = getCurrentProjectHash();

    return currentHash !== persistedRenderData.lastRenderedProjectHash;
  }, [
    getCurrentProjectHash,
    persistedRenderData?.lastRenderedProjectHash,
    renderState.isRendering,
  ]);

  // Determine if we have a completed render (either current or persisted)
  const hasCompletedRender = useMemo(() => {
    return (
      (renderState.status === "completed" && renderState.renderedVideoUrl) ||
      (persistedRenderData?.lastRenderedVideoUrl && !renderState.isRendering)
    );
  }, [
    renderState.status,
    renderState.renderedVideoUrl,
    persistedRenderData?.lastRenderedVideoUrl,
    renderState.isRendering,
  ]);

  // Poll render status when rendering
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (renderState.currentTaskId && renderState.isRendering) {
      interval = setInterval(() => {
        dispatch(checkRenderStatus(renderState.currentTaskId!));
      }, 3000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [renderState.currentTaskId, renderState.isRendering, dispatch]);

  // Handle render completion
  useEffect(() => {
    if (
      renderState.status === "completed" &&
      renderState.currentTaskId &&
      renderState.renderedVideoUrl &&
      currentProject &&
      // Only process if we haven't already processed this specific render
      renderCompletionProcessedRef.current !== renderState.currentTaskId
    ) {
      // Check if this render has already been stored in localStorage
      const existingProjectData = getProjectData(currentProject.id);
      const isAlreadyStored =
        existingProjectData?.renderData?.lastRenderedVideoUrl ===
          renderState.renderedVideoUrl &&
        existingProjectData?.renderData?.lastRenderTimestamp;

      // Only process if not already stored
      if (!isAlreadyStored) {
        // Mark this render as processed
        renderCompletionProcessedRef.current = renderState.currentTaskId;

        // Store the render data in localStorage
        storeRenderData(
          getCurrentProjectHash(),
          renderState.renderedVideoUrl,
          outputSettings,
        );

        // Set final video in DB for shortfilms
        if (
          currentProject.project_type === "SHORTFILM" &&
          currentProject.shortfilm_id
        ) {
          dispatch(
            setFinalShortfilmVideo({
              shortfilm_id: currentProject.shortfilm_id,
              video_url: renderState.renderedVideoUrl,
            }),
          );
        } else if (currentProject.trailer_id) {
          dispatch(
            setFinalTrailerVideo({
              trailer_id: currentProject.trailer_id,
              video_url: renderState.renderedVideoUrl,
            }),
          );
          markFinalVideoEditMode(currentProject.id, "manual");
        }

        // Add to render history
        dispatch(
          addToHistory({
            taskId: renderState.currentTaskId,
            projectId: currentProject.id,
            status: renderState.status,
            url: renderState.renderedVideoUrl,
          }),
        );
      } else {
        // Mark as processed even if already stored to prevent future checks
        renderCompletionProcessedRef.current = renderState.currentTaskId;
      }
    }
  }, [
    renderState.status,
    renderState.currentTaskId,
    renderState.renderedVideoUrl,
    currentProject,
    dispatch,
    storeRenderData,
    getCurrentProjectHash,
    outputSettings,
  ]);

  // Reset the processed ref when starting a new render or when dialog opens
  useEffect(() => {
    if (renderState.status === "rendering" && renderState.currentTaskId) {
      renderCompletionProcessedRef.current = null;
    }
  }, [renderState.status, renderState.currentTaskId]);

  const handleStartRender = async () => {
    if (!currentProject) return;

    // Validate required settings
    if (
      !outputSettings.format ||
      !outputSettings.quality ||
      !outputSettings.resolution
    ) {
      return;
    }

    const renderRequest = {
      projectId: currentProject.id,
      projectData: currentProject,
      composition: {
        tracks,
        canvasProperties: {
          ...canvasProperties,
          durationInFrames: compositionDurationInFrames,
        },
      },
      outputSettings,
    };

    dispatch(startRender(renderRequest));
    renderCompletionProcessedRef.current = null;
  };

  const handleRenderAgain = () => {
    // Reset render state to show settings again
    dispatch(resetRender());
    setPersistedRenderData(null);
  };

  const handleClose = () => {
    // Don't reset if there's a completed render and no changes
    if (!renderState.isRendering && renderState.status !== "completed") {
      dispatch(resetRender());
      const projectData = getProjectData(currentProject?.id || "");

      setPersistedRenderData(projectData?.renderData as RenderStorageData);
    }
    onClose();
  };

  const handleDownload = useCallback(async () => {
    if (!finalVideoUrl || !currentProject) return;

    try {
      // Check if user has already given feedback for this specific project
      if (hasFeedbackForCurrentProject) {
        // User has already given feedback for this project, download directly
        await performDownload();

        return;
      }

      // User hasn't given feedback for this project, show feedback form
      setShowFeedbackForm(true);
      // Don't proceed with download until feedback is handled
    } catch (error) {
      console.error("Download failed:", error);
    }
  }, [finalVideoUrl, currentProject, hasFeedbackForCurrentProject]);

  const performDownload = useCallback(async () => {
    if (!finalVideoUrl || !currentProject) return;

    try {
      const a = document.createElement("a");

      a.href = finalVideoUrl;
      a.download = `${currentProject.name || "video"}.${outputSettings.format}`;
      a.target = "_blank";
      a.rel = "noopener noreferrer";

      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (error) {
      console.error("Download failed:", error);
      window.open(finalVideoUrl, "_blank", "noopener,noreferrer");
    }
  }, [finalVideoUrl, currentProject, outputSettings.format]);

  const handleFeedbackSubmit = () => {
    if (currentProject?.id) {
      // Mark feedback as submitted for this specific project
      markFeedbackSubmitted(currentProject.id);
    }

    setHasFeedbackForCurrentProject(true);
    setShowFeedbackForm(false);

    // Download after successful feedback submission
    performDownload();
  };

  const handleFeedbackClose = () => {
    setShowFeedbackForm(false);
  };

  const handleFeedbackSkip = () => {
    if (currentProject?.id) {
      markFeedbackSubmitted(currentProject.id);
    }

    setHasFeedbackForCurrentProject(true);
    setShowFeedbackForm(false);

    // Download after skipping
    performDownload();
  };

  const getEstimatedTime = () => {
    if (renderState.estimatedTime) {
      const minutes = Math.ceil(renderState.estimatedTime / 60);

      return `~${minutes} minute${minutes !== 1 ? "s" : ""}`;
    }

    return "Calculating...";
  };

  const getQualitySettings = () => {
    const settings = {
      low: { crf: 28, description: "Fast render, smaller file" },
      medium: { crf: 23, description: "Balanced quality and size" },
      high: { crf: 18, description: "Best quality, larger file" },
    };

    return settings[outputSettings.quality] || settings.medium;
  };

  // When render completes:
  useEffect(() => {
    if (renderState.renderedVideoUrl && activeProject) {
      // Save the render data to the video project
      saveProject({
        projectData: {
          ...activeProject.projectData,
          // Include any render-specific data
        },
      });
    }
  }, [renderState.renderedVideoUrl, activeProject, saveProject]);

  return (
    <>
      <Modal
        closeButton={!renderState.isRendering}
        isDismissable={!renderState.isRendering}
        isOpen={isOpen}
        size="lg"
        onClose={handleClose}
      >
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Video className="w-5 h-5" />
              Export Video
              {hasProjectChanged && (
                <Chip color="warning" size="sm" variant="flat">
                  Project Modified
                </Chip>
              )}
            </div>
          </ModalHeader>

          <ModalBody>
            {/* Show completed render (current or persisted) */}
            {hasCompletedRender && (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary-100/5 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Video className="w-8 h-8 text-primary-600" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">
                    {hasProjectChanged ? "Previous Render" : "Render Complete!"}
                  </h3>
                  <p className="text-neutral-400">
                    {hasProjectChanged
                      ? "This video was rendered with previous project settings."
                      : "Your video has been successfully rendered."}
                  </p>
                </div>

                {finalVideoUrl && (
                  <Card>
                    <CardBody className="p-4">
                      <video
                        controls
                        className="w-full rounded-lg"
                        controlsList="nodownload"
                        src={finalVideoUrl}
                        style={{ maxHeight: "300px" }}
                        onContextMenu={(e) => e.preventDefault()}
                      >
                        <track
                          kind="captions"
                          src={finalVideoUrl}
                          srcLang="en"
                        />
                      </video>
                    </CardBody>
                  </Card>
                )}

                {hasProjectChanged && (
                  <Card>
                    <CardBody className="p-2 bg-amber-900/20 border-neutral-200">
                      <div className="flex items-center gap-3 text-amber-500">
                        <FilePenIcon className="text-amber-500 w-5 h-5" />
                        <div>
                          <p className="font-medium text-white-800">
                            Please render again for updated version.
                          </p>
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                )}
              </div>
            )}

            {renderState.status === "idle" && !hasCompletedRender && (
              <div className="space-y-4">
                {/* Project Info */}
                <Card>
                  <CardBody className="p-4">
                    <div className="flex justify-between items-center text-sm">
                      <span>Duration:</span>
                      <span>
                        {Math.round(
                          compositionDurationInFrames / canvasProperties.fps,
                        )}
                        s
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span>Resolution:</span>
                      <span>{outputSettings.resolution}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span>Frame Rate:</span>
                      <span>{canvasProperties.fps} FPS</span>
                    </div>
                  </CardBody>
                </Card>

                <Divider />

                {/* Output Settings */}
                <div className="space-y-3">
                  <Select
                    label="Format"
                    selectedKeys={[outputSettings.format]}
                    onSelectionChange={(keys) => {
                      const selectedFormat = Array.from(keys)[0] as string;

                      if (selectedFormat) {
                        setOutputSettings((prev) => ({
                          ...prev,
                          format: selectedFormat as any,
                        }));
                      }
                    }}
                  >
                    <SelectItem key="mp4">MP4 (H.264)</SelectItem>
                    <SelectItem key="webm">WebM (VP8)</SelectItem>
                  </Select>

                  <Select
                    label="Resolution"
                    selectedKeys={[outputSettings.resolution]}
                    onSelectionChange={(keys) => {
                      const selectedResolution = Array.from(keys)[0] as string;

                      if (selectedResolution) {
                        setOutputSettings((prev) => ({
                          ...prev,
                          resolution: selectedResolution as any,
                        }));
                      }
                    }}
                  >
                    <SelectItem key="720p">720p (1280x720)</SelectItem>
                    <SelectItem key="1080p">1080p (1920x1080)</SelectItem>
                    <SelectItem key="4k">4K (3840x2160)</SelectItem>
                  </Select>

                  <Select
                    description={getQualitySettings().description}
                    label="Quality"
                    selectedKeys={[outputSettings.quality]}
                    onSelectionChange={(keys) => {
                      const selectedQuality = Array.from(keys)[0] as string;

                      if (selectedQuality) {
                        setOutputSettings((prev) => ({
                          ...prev,
                          quality: selectedQuality as any,
                        }));
                      }
                    }}
                  >
                    <SelectItem key="low">Low</SelectItem>
                    <SelectItem key="medium">Medium</SelectItem>
                    <SelectItem key="high">High</SelectItem>
                  </Select>
                </div>
              </div>
            )}

            {(renderState.status === "queued" ||
              renderState.status === "rendering") && (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Spinner size="sm" />
                    <span className="font-medium">
                      {renderState.status === "queued"
                        ? "Preparing render..."
                        : "Rendering video..."}
                    </span>
                  </div>
                  <Progress
                    showValueLabel
                    className="w-full"
                    color="primary"
                    value={renderState.progress}
                  />
                </div>

                {renderState.estimatedTime && (
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                    <Clock className="w-4 h-4" />
                    <span>Estimated time: {getEstimatedTime()}</span>
                  </div>
                )}

                <Card>
                  <CardBody className="p-4 text-center">
                    <p className="text-sm text-gray-600">
                      Your video is being rendered in the cloud. You can close
                      this dialog and continue working. We&apos;ll notify you
                      when it&apos;s ready.
                    </p>
                  </CardBody>
                </Card>
              </div>
            )}

            {renderState.status === "failed" && (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="w-16 h-16 bg-red-100/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <X className="w-8 h-8 text-red-600" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Render Failed</h3>
                  <p className="text-neutral-500">
                    Something went wrong while creating your video. Please try
                    again or contact support if the problem continues.
                  </p>
                  <Button
                    className="text-black mt-4"
                    color="primary"
                    isDisabled={
                      !outputSettings.format ||
                      !outputSettings.quality ||
                      !outputSettings.resolution
                    }
                    onPress={handleStartRender}
                  >
                    Try again
                  </Button>
                </div>
              </div>
            )}
          </ModalBody>

          <ModalFooter>
            <Button variant="flat" onPress={handleClose}>
              Close
            </Button>

            {renderState.status === "idle" && !hasCompletedRender && (
              <Button
                className="text-black"
                color="primary"
                isDisabled={
                  !outputSettings.format ||
                  !outputSettings.quality ||
                  !outputSettings.resolution
                }
                onPress={handleStartRender}
              >
                Start Render
              </Button>
            )}

            {hasCompletedRender && (
              <div className="flex gap-2">
                {hasProjectChanged && (
                  <Button
                    color="primary"
                    variant="flat"
                    onPress={handleRenderAgain}
                  >
                    Render Updated Version
                  </Button>
                )}

                {!hasProjectChanged && (
                  <Button
                    color="primary"
                    variant="flat"
                    onPress={handleRenderAgain}
                  >
                    Render Again
                  </Button>
                )}

                <Button
                  className="text-black"
                  color="primary"
                  startContent={<Download className="w-4 h-4" />}
                  onPress={handleDownload}
                >
                  Download
                </Button>
              </div>
            )}
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Feedback Form Modal - Only shown once per project */}
      <FeedbackForm
        isMandatory={false}
        isOpen={showFeedbackForm}
        onClose={handleFeedbackClose}
        onSkip={handleFeedbackSkip}
        onSubmit={handleFeedbackSubmit}
      />
    </>
  );
};
