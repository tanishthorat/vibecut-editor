"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  Button,
  Spinner,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from "@heroui/react";
import ReactPlayer from "react-player";
import {
  TwitterIcon,
  FacebookIcon,
  LinkedinIcon,
  Share2Icon,
} from "lucide-react";
import { useParams } from "next/navigation";

import ProgressBar from "@/components/progressbar";
import MainLayout from "@/components/mainLayout";
import { b2, b3, h5 } from "@/components/primitives";
import { DownloadIcon, ShareIcon, LinkIcon } from "@/components/icons";
import { useMerge } from "@/hooks/useMerge";
import { useProject } from "@/hooks/useProject";
import { loadAssetsFromStorage } from "@/store/slices/projectSlice";
import FeedbackForm from "@/components/feedbackForm/FeedbackForm";
import ProjectNotFound from "@/components/error/ProjectNotFound";
import {
  markFeedbackSubmitted,
  hasUserEverGivenFeedback,
  markUserHasGivenFeedback,
  hasFeedbackForProject,
  markFinalVideoEditMode,
  getFinalVideoEditMode,
} from "@/utils/projectStorage";
import { setFinalTrailerVideo } from "@/store/services/scriptService";
import { useAppDispatch } from "@/store";

const ExportProject: React.FC = () => {
  const params = useParams();
  const projectId = params?.project_id as string;
  const [isLoading, setIsLoading] = useState(true);
  const [isCopied, setIsCopied] = useState(false);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [hasFeedbackForCurrentProject, setHasFeedbackForCurrentProject] =
    useState(false);

  const {
    lastMergedVideoUrl,
    mergeVideos,
    addAudioToVideo,
    addAudioToFinalVideo,
  } = useMerge();
  const {
    script,
    assets: { backgroundAudio, videoUrls },
    currentProject,
    fetchProjectData,
    projectNotFound,
  } = useProject();
  const startFinalRef = useRef(false);
  const dispatch = useAppDispatch();

  const [finalVideoUrl, setFinalVideoUrl] = useState(() => {
    if (typeof window !== "undefined") {
      const projectKey = `finalVideoUrl_${script?.id || "unknown"}`;

      return localStorage.getItem(projectKey) || "";
    }

    return "";
  });

  // Load saved settings from localStorage
  const [videoFormat, setVideoFormat] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("exportVideoFormat") || "MP4";
    }

    return "MP4";
  });

  const [resolution, setResolution] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("exportResolution") || "2K (60FPS)";
    }

    return "2K (60FPS)";
  });

  const [quality, setQuality] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("exportQuality") || "High";
    }

    return "High";
  });

  // Check feedback status when component mounts or script changes
  useEffect(() => {
    if (projectId) {
      // Check if user has ever given feedback (global)
      const hasEverGivenFeedback = hasUserEverGivenFeedback();

      // Check if user has given feedback for this specific project
      const hasProjectFeedback = hasFeedbackForProject(projectId);

      setHasFeedbackForCurrentProject(hasProjectFeedback);
      setIsFirstTime(!hasEverGivenFeedback);
    }
  }, [projectId]);

  // Save settings to localStorage when they change
  useEffect(() => {
    localStorage.setItem("exportVideoFormat", videoFormat);
  }, [videoFormat]);

  useEffect(() => {
    localStorage.setItem("exportResolution", resolution);
  }, [resolution]);

  useEffect(() => {
    localStorage.setItem("exportQuality", quality);
  }, [quality]);

  useEffect(() => {
    const finalizeVideo = async () => {
      if (script) {
        if (!startFinalRef.current) {
          startFinalRef.current = true;
          const allScenes = script.scenes.flatMap((scene) => {
            return scene.video_url
              ? scene.video_url
              : videoUrls[scene.id] || "";
          });

          const projectKey = `finalVideoUrl_${script.id}`;
          const isFinalVideoUrl =
            script.video_url || localStorage.getItem(projectKey);
          const finalVideoEditMode = getFinalVideoEditMode(projectId);

          setIsLoading(true);
          if (isFinalVideoUrl) {
            if (finalVideoEditMode === "auto") {
              setIsLoading(false);
              setFinalVideoUrl(isFinalVideoUrl);
              localStorage.setItem(projectKey, isFinalVideoUrl);

              return;
            }
          }

          try {
            let mergedVideo = lastMergedVideoUrl;

            if (!lastMergedVideoUrl) {
              mergedVideo = await mergeVideos(allScenes);
              if (currentProject?.trailer_id) {
                await dispatch(
                  setFinalTrailerVideo({
                    trailer_id: currentProject.trailer_id,
                    video_url: mergedVideo,
                  }),
                );
                markFinalVideoEditMode(currentProject.id, "auto");
              }
            }

            // const finalVideo = await addAudioToFinalVideo(
            //   mergedVideo || "",
            //   backgroundAudio || "",
            //   script?.id || "",
            //   "mp4",
            // );

            if (mergedVideo) {
              setFinalVideoUrl(mergedVideo);
              localStorage.setItem(projectKey, mergedVideo);
            }
          } catch (error) {
            localStorage.removeItem(projectKey);
            throw new Error("Error generating final video", { cause: error });
          } finally {
            setIsLoading(false);
          }
        }
      } else {
        const { script } = await fetchProjectData(projectId);

        if (script) {
          dispatch(loadAssetsFromStorage({ scriptId: script.id }));
        }
      }
    };

    finalizeVideo();
  }, [videoUrls, backgroundAudio, script?.id]);

  const [isExporting, setIsExporting] = useState(false);

  const formatOptions = ["MP4", "MOV"];
  const resolutionOptions = ["1080P", "2K (60FPS)", "4K (30FPS)", "4K (60FPS)"];
  const qualityOptions = ["Low", "Medium", "High"];

  const handleExport = async () => {
    setIsExporting(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    await handleDownload();
    setIsExporting(false);
  };

  const handleShare = async (platform?: string) => {
    if (!finalVideoUrl) return;

    const shareData = {
      title: script?.title || "My Video Project",
      text: "Check out this video I created!",
      url: finalVideoUrl,
    };

    switch (platform) {
      case "twitter":
        window.open(
          `https://twitter.com/intent/tweet?url=${encodeURIComponent(finalVideoUrl)}&text=${encodeURIComponent(shareData.text)}`,
          "_blank",
        );
        break;
      case "facebook":
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(finalVideoUrl)}`,
          "_blank",
        );
        break;
      case "linkedin":
        window.open(
          `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(finalVideoUrl)}`,
          "_blank",
        );
        break;
      default:
        if (navigator.share) {
          try {
            await navigator.share(shareData);
          } catch (err) {
            throw new Error("Error sharing", { cause: err });
          }
        } else {
          await navigator.clipboard.writeText(finalVideoUrl);
          setIsCopied(true);
          setTimeout(() => setIsCopied(false), 2000);
        }
    }
  };

  const handleCopyLink = async () => {
    if (finalVideoUrl) {
      try {
        await navigator.clipboard.writeText(finalVideoUrl);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      } catch (err) {
        throw new Error("Failed to copy link", { cause: err });
      }
    }
  };

  const handleDownload = async () => {
    if (!finalVideoUrl) return;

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
    } catch (err) {
      throw new Error("Failed to download video", { cause: err });
    }
  };

  const handleFeedbackSubmit = () => {
    if (projectId) {
      markFeedbackSubmitted(projectId);
      markUserHasGivenFeedback();
    }

    setHasFeedbackForCurrentProject(true);
    setIsFirstTime(false);
    setShowFeedbackForm(false);

    // Download after successful feedback submission
    performDownload();
  };

  const performDownload = async () => {
    if (!finalVideoUrl) return;

    const response = await fetch(finalVideoUrl);
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = `video-${script?.title || "project"}.mp4`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const handleFeedbackClose = () => {
    setShowFeedbackForm(false);
    // Don't download anything when user closes/cancels the modal
    // User must submit feedback to get the download
  };

  const handleFeedbackSkip = () => {
    setShowFeedbackForm(false);
    // Only allow skip download for returning users (who have given feedback before)
    if (!isFirstTime) {
      performDownload();
    }
    // First-time users get nothing when they skip
  };

  // Show project not found if project is not found
  if (projectNotFound) {
    return (
      <div className="min-h-screen bg-black text-white">
        <MainLayout>
          <ProjectNotFound />
        </MainLayout>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <MainLayout>
        <div className="flex flex-col items-center max-w-7xl mx-auto">
          <h1 className={h5({ class: "text-center font-medium mb-2" })}>
            Export Project
          </h1>
          <p className={b2({ class: "text-center text-gray-400 mb-10" })}>
            Create a high-quality video from your project Preview
          </p>
          <ProgressBar currentStep={5} isLoading={isLoading} />
          <div className="flex mt-8 justify-items-center">
            <div className="flex flex-col space-y-8 justify-center items-center">
              <div className="relative aspect-video h-96 rounded-2xl overflow-hidden flex items-center justify-center bg-[#141414]">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center">
                    <Spinner color="primary" size="lg" />
                    <p className="mt-4 text-gray-400">
                      Generating final video...
                    </p>
                  </div>
                ) : finalVideoUrl ? (
                  <ReactPlayer
                    controls
                    config={{
                      file: {
                        attributes: {
                          id: `video-player-${script?.id}`,
                        },
                      },
                    }}
                    height="100%"
                    url={finalVideoUrl}
                    width="100%"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center">
                    <p className="text-gray-400">No video available</p>
                  </div>
                )}
              </div>

              <div className="flex flex-nowrap justify-between gap-[24px] w-[672px]">
                <Button
                  className="h-[64px] px-3 py-0 flex flex-row justify-start items-center gap-2.5 flex-1 rounded-xl border border-[rgba(231,255,207,0.5)] bg-[#141414]"
                  isDisabled={isLoading || !finalVideoUrl}
                  onPress={handleDownload}
                >
                  <DownloadIcon className="min-w-6" color="white" size={20} />
                  <div className="text-left">
                    <div className={b2({ class: "font-medium" })}>Download</div>
                    <div className={b3({ class: "text-gray-400" })}>
                      Save to your device
                    </div>
                  </div>
                </Button>

                {/* Share dropdown */}
                <Dropdown>
                  <DropdownTrigger>
                    <Button
                      className="h-[64px] px-3 flex flex-row justify-start items-center gap-2.5 flex-1 rounded-xl border border-[rgba(231,255,207,0.5)] bg-[#141414]"
                      isDisabled={isLoading || !finalVideoUrl}
                    >
                      <ShareIcon className="min-w-6" color="white" size={20} />
                      <div className="text-left">
                        <div className={b2({ class: "font-medium" })}>
                          Share
                        </div>
                        <div className={b3({ class: "text-gray-400" })}>
                          Share Via Social Media
                        </div>
                      </div>
                    </Button>
                  </DropdownTrigger>
                  <DropdownMenu
                    aria-label="Share options"
                    className="bg-[#141414] border border-[rgba(231,255,207,0.5)] rounded-xl"
                  >
                    <DropdownItem
                      key="twitter"
                      startContent={<TwitterIcon size={20} />}
                      onPress={() => handleShare("twitter")}
                    >
                      Share on Twitter
                    </DropdownItem>
                    <DropdownItem
                      key="facebook"
                      startContent={<FacebookIcon size={20} />}
                      onPress={() => handleShare("facebook")}
                    >
                      Share on Facebook
                    </DropdownItem>
                    <DropdownItem
                      key="linkedin"
                      startContent={<LinkedinIcon size={20} />}
                      onPress={() => handleShare("linkedin")}
                    >
                      Share on LinkedIn
                    </DropdownItem>
                    <DropdownItem
                      key="native"
                      startContent={<Share2Icon size={20} />}
                      onPress={() => handleShare()}
                    >
                      Share via...
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>

                <Button
                  className="h-[64px] px-3 flex flex-row justify-start items-center gap-2.5 flex-1 rounded-xl border border-[rgba(231,255,207,0.5)] bg-[#141414]"
                  isDisabled={isLoading || !finalVideoUrl}
                  onPress={handleCopyLink}
                >
                  <LinkIcon className="min-w-6" color="white" size={20} />
                  <div className="text-left">
                    <div className={b2({ class: "font-medium" })}>
                      {isCopied ? "Copied!" : "Copy Link"}
                    </div>
                    <div className={b3({ class: "text-gray-400" })}>
                      Send to others with link
                    </div>
                  </div>
                </Button>
              </div>
            </div>
          </div>
        </div>

        <FeedbackForm
          isMandatory={isFirstTime} // Only mandatory for first-time users
          isOpen={showFeedbackForm}
          showSkipOption={!isFirstTime} // Only show skip for returning users
          onClose={handleFeedbackClose}
          onSkip={handleFeedbackSkip}
          onSubmit={handleFeedbackSubmit}
        />
      </MainLayout>
    </div>
  );
};

export default ExportProject;
