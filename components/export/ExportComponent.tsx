"use client";
import React, { useState } from "react";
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

import { b1, b2, b3, h5, h7 } from "@/components/primitives";
import {
  DownloadIcon,
  ShareIcon,
  LinkIcon,
  FormatIcon,
} from "@/components/icons";
import { ProjectType } from "@/models/project";

export interface ExportSettings {
  videoFormat: string;
  resolution: string;
  quality: string;
}

export interface ExportComponentProps {
  projectType: ProjectType;
  isLoading: boolean;
  finalVideoUrl: string | null;
  script?: {
    id: string;
    title?: string;
  };
  exportSettings: ExportSettings;
  onExportSettingsChange: (settings: Partial<ExportSettings>) => void;
  onExport: () => Promise<void>;
  onDownload: () => Promise<void>;
  showExportOptions?: boolean;
}

const ExportComponent: React.FC<ExportComponentProps> = ({
  projectType,
  isLoading,
  finalVideoUrl,
  script,
  exportSettings,
  onExportSettingsChange,
  onExport,
  onDownload,
  showExportOptions = true,
}) => {
  const [isCopied, setIsCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const formatOptions = ["MP4", "MOV"];
  const resolutionOptions = ["1080P", "2K (60FPS)", "4K (30FPS)", "4K (60FPS)"];
  const qualityOptions = ["Low", "Medium", "High"];

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await onExport();
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async (platform?: string) => {
    if (!finalVideoUrl) return;

    const shareData = {
      title: script?.title || `My ${projectType.toLowerCase()} Project`,
      text: `Check out this ${projectType.toLowerCase()} I created!`,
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
          // Fallback to copying link if Web Share API is not available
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

  const getProjectTitle = () => {
    return projectType === "TRAILER" ? "Export Trailer" : "Export Short Film";
  };

  const getProjectDescription = () => {
    return projectType === "TRAILER"
      ? "Create a high-quality trailer from your project"
      : "Create a high-quality video from your project Preview";
  };

  return (
    <>
      <h1 className={h5({ class: "text-center font-medium my-2" })}>
        {getProjectTitle()}
      </h1>
      <p className={b2({ class: "text-center text-gray-400 mb-2" })}>
        {getProjectDescription()}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-[94px] mt-8 justify-items-center">
        {/* Video Preview */}
        <div className="flex flex-col space-y-8 justify-center items-center">
          <div className="relative w-[672px] h-[365px] rounded-2xl overflow-hidden flex items-center justify-center bg-[#141414]">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center">
                <Spinner color="primary" size="lg" />
                <p className="mt-4 text-gray-400">Generating final video...</p>
              </div>
            ) : finalVideoUrl ? (
              <ReactPlayer
                controls
                config={{
                  file: {
                    attributes: {
                      id: `video-player-${script?.id}`,
                      crossOrigin: "anonymous",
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
              onPress={onDownload}
            >
              <DownloadIcon className="min-w-6" color="white" size={20} />
              <div className="text-left">
                <div className={b2({ class: "font-medium" })}>Download</div>
                <div className={b3({ class: "text-gray-400" })}>
                  Save to your device
                </div>
              </div>
            </Button>

            <Dropdown>
              <DropdownTrigger>
                <Button
                  className="h-[64px] px-3 flex flex-row justify-start items-center gap-2.5 flex-1 rounded-xl border border-[rgba(231,255,207,0.5)] bg-[#141414]"
                  isDisabled={isLoading || !finalVideoUrl}
                >
                  <ShareIcon className="min-w-6" color="white" size={20} />
                  <div className="text-left">
                    <div className={b2({ class: "font-medium" })}>Share</div>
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

        {/* Export Options Panel */}
        {showExportOptions && (
          <div
            className="h-[665px] w-[527px] rounded-[36px] p-[36px] bg-black mb-16"
            style={{
              borderRadius: "36px",
              border: "1px solid var(--Linear-2, #9EFF3E)",
              background: "#000",
              boxShadow: "0px 4px 4px 0px rgba(158, 255, 62, 0.25)",
            }}
          >
            <h3 className={h7({ class: "font-medium" })}>Export Options</h3>
            <div className="w-[455px] h-[1px] my-[29px] bg-[rgba(255,255,255,0.25)]" />

            {/* Video Format */}
            <div className="mb-6">
              <p className={b1({ class: "mb-[24px]" })}>Video Format</p>
              <div className="flex gap-[12px] mb-[32px] w-[455px]">
                {formatOptions.map((option) => (
                  <Button
                    key={option}
                    className={`flex items-center justify-center gap-2 py-3 px-6 rounded-[36px] ${
                      exportSettings.videoFormat === option
                        ? "text-[#9EFF3E] [&_svg]:text-[#9EFF3E]"
                        : "border-[1px] border-solid border-[rgba(231,255,207,0.5)] bg-[rgba(10,10,10,0.00)] backdrop-blur-[5.8px] text-white [&_svg]:text-white"
                    }`}
                    isDisabled={isLoading}
                    style={
                      exportSettings.videoFormat === option
                        ? {
                            background:
                              "linear-gradient(#1A1A1A, #1A1A1A) padding-box, linear-gradient(180deg, rgba(158, 255, 62, 0.75) 25%, rgba(158, 255, 62, 0.25) 85%) border-box",
                            border: "1px solid transparent",
                            backdropFilter: "blur(5.800000190734863px)",
                          }
                        : {}
                    }
                    onPress={() =>
                      onExportSettingsChange({ videoFormat: option })
                    }
                  >
                    <FormatIcon />
                    {option}
                  </Button>
                ))}
              </div>
            </div>

            {/* Resolution */}
            <div className="mb-6">
              <p className={b1({ class: "mb-[24px]" })}>Resolution</p>
              <div className="flex flex-wrap gap-[12px] mb-[32px]">
                {resolutionOptions.map((option) => (
                  <Button
                    key={option}
                    className={`py-3 px-6 rounded-[36px] ${
                      exportSettings.resolution === option
                        ? "text-[#9EFF3E]"
                        : "border-[1px] border-solid border-[rgba(231,255,207,0.5)] bg-[rgba(10,10,10,0.00)] backdrop-blur-[5.8px] text-white"
                    }`}
                    isDisabled={isLoading}
                    style={
                      exportSettings.resolution === option
                        ? {
                            background:
                              "linear-gradient(#1A1A1A, #1A1A1A) padding-box, linear-gradient(180deg, rgba(158, 255, 62, 0.75) 25%, rgba(158, 255, 62, 0.25) 85%) border-box",
                            border: "1px solid transparent",
                            backdropFilter: "blur(5.800000190734863px)",
                          }
                        : {}
                    }
                    onPress={() =>
                      onExportSettingsChange({ resolution: option })
                    }
                  >
                    {option}
                  </Button>
                ))}
              </div>
            </div>

            {/* Quality */}
            <div className="mb-auto">
              <p className={b1({ class: "mb-[24px]" })}>Quality</p>
              <div className="flex gap-[12px] mb-[32px]">
                {qualityOptions.map((option) => (
                  <Button
                    key={option}
                    className={`py-3 px-6 rounded-[36px] ${
                      exportSettings.quality === option
                        ? "text-[#9EFF3E]"
                        : "border-[1px] border-solid border-[rgba(231,255,207,0.5)] bg-[rgba(10,10,10,0.00)] backdrop-blur-[5.8px] text-white"
                    }`}
                    isDisabled={isLoading}
                    style={
                      exportSettings.quality === option
                        ? {
                            background:
                              "linear-gradient(#1A1A1A, #1A1A1A) padding-box, linear-gradient(180deg, rgba(158, 255, 62, 0.75) 25%, rgba(158, 255, 62, 0.25) 85%) border-box",
                            border: "1px solid transparent",
                            backdropFilter: "blur(5.800000190734863px)",
                          }
                        : {}
                    }
                    onPress={() => onExportSettingsChange({ quality: option })}
                  >
                    {option}
                  </Button>
                ))}
              </div>
            </div>

            {/* Export Button */}
            <Button
              className="h-[48px] py-3 px-6 mt-[54px] flex justify-center items-center gap-2.5 rounded-[36px] bg-[#9EFF3E] text-black w-full"
              isDisabled={isLoading || !finalVideoUrl}
              isLoading={isExporting}
              onPress={handleExport}
            >
              {isExporting ? (
                <div className="flex items-center gap-2">
                  <span>Exporting...</span>
                </div>
              ) : (
                "Export Project"
              )}
            </Button>
          </div>
        )}
      </div>
    </>
  );
};

export default ExportComponent;
