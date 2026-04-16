import React, { useState, useCallback, useEffect, useRef } from "react";
import { Button } from "@heroui/button";
import { Tooltip } from "@heroui/react";
import {
  Image,
  SquarePlay,
  ChevronLeft,
  Crop,
  Fullscreen,
  FlipHorizontal2,
  FlipVertical2,
  AudioWaveformIcon,
} from "lucide-react";
import { motion } from "framer-motion";

import { OpacityControl } from "./OpacityControl";
import { SpeedControl } from "./SpeedControl";
import { VolumeControl } from "./VolumeControl";
import { FadeControl } from "./FadeControl";
import { MediaContent } from "./MediaContent";

import RotateIcon from "@/public/svg/rotate-90.svg";
import { cn } from "@/utils/cn";
import {
  useAppSelector,
  useAppDispatch,
  setSelectedItem,
  setTracks,
  setIsCropping,
} from "@/store/slices/editingSlice";
import { useFileUpload } from "@/hooks/useFileUpload";
import { addUploadedMedia } from "@/store/slices/mediaSlice";

export type MediaMenuType = "video" | "audio" | "sticker" | "image" | null;
const mediaCategories = [
  {
    id: 1,
    label: "Videos",
    icon: SquarePlay,
    value: "video" as const,
  },
  {
    id: 4,
    label: "Images",
    icon: Image,
    value: "image" as const,
  },
  {
    id: 2,
    label: "Audio",
    icon: () => <AudioWaveformIcon />,
    value: "audio" as const,
  },
];

export default function MediaPropertiesPanel({
  onlyControls,
}: {
  onlyControls?: boolean;
}) {
  const [mediaMenu, setMediaMenu] = useState<MediaMenuType>(null);
  const [mediaPropertiesType, setMediaPropertiesType] = useState<
    "video" | "audio"
  >("video");
  const { selectedItem, tracks, isCropping } = useAppSelector(
    (state) => state.editing,
  );
  const { width: canvasWidth, height: canvasHeight } = useAppSelector(
    (state) => state.editing.canvasProperties,
  );
  const dispatch = useAppDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { isUploading, error, uploadFile, clearError } = useFileUpload();
  const reduxDispatch = useAppDispatch();

  useEffect(() => {
    if (selectedItem?.type === "video") {
      setMediaPropertiesType("video");
    } else if (selectedItem?.type === "audio") {
      setMediaPropertiesType("audio");
    }
  }, [selectedItem]);

  // Handle 90-degree rotation
  const handleRotate90 = useCallback(() => {
    if (!selectedItem) return;

    const currentRotation = selectedItem.rotation || 0;
    const newRotation = (currentRotation + 90) % 360;

    const updatedItem = { ...selectedItem, rotation: newRotation };

    const newTracks = tracks.map((track) => ({
      ...track,
      items: track.items.map((item) => {
        if (item.id === selectedItem.id) {
          return updatedItem;
        }

        return item;
      }),
    }));

    dispatch(setTracks(newTracks));
    dispatch(setSelectedItem({ item: updatedItem }));
  }, [selectedItem, tracks, dispatch]);

  // Handle horizontal flip
  const handleFlipHorizontal = useCallback(() => {
    if (!selectedItem) return;

    const updatedItem = {
      ...selectedItem,
      flip: {
        ...selectedItem.flip,
        flipHorizontal: !selectedItem.flip?.flipHorizontal,
        flipVertical: selectedItem.flip?.flipVertical,
      },
    };

    const newTracks = tracks.map((track) => ({
      ...track,
      items: track.items.map((item) => {
        if (item.id === selectedItem.id) {
          return updatedItem;
        }

        return item;
      }),
    }));

    dispatch(setTracks(newTracks));
    dispatch(setSelectedItem({ item: updatedItem }));
  }, [selectedItem, tracks, dispatch]);

  // Handle vertical flip
  const handleFlipVertical = useCallback(() => {
    if (!selectedItem) return;

    const updatedItem = {
      ...selectedItem,
      flip: {
        ...selectedItem.flip,
        flipHorizontal: selectedItem.flip?.flipHorizontal,
        flipVertical: !selectedItem.flip?.flipVertical,
      },
    };

    const newTracks = tracks.map((track) => ({
      ...track,
      items: track.items.map((item) => {
        if (item.id === selectedItem.id) {
          return updatedItem;
        }

        return item;
      }),
    }));

    dispatch(setTracks(newTracks));
    dispatch(setSelectedItem({ item: updatedItem }));
  }, [selectedItem, tracks, dispatch]);

  const handleCategoryClick = (value: MediaMenuType) => {
    if (mediaMenu === value) {
      setMediaMenu(null); // Close if clicking the same category
    } else {
      setMediaMenu(value); // Open the selected category
    }
  };

  const handleBackClick = () => {
    setMediaMenu(null);
  };

  const handleFileSelect = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];

      if (!file || !mediaMenu) return;

      const uploadedFile = await uploadFile(file, mediaMenu);

      if (uploadedFile) {
        reduxDispatch(addUploadedMedia(uploadedFile));
        // Reset file input
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    },
    [mediaMenu, uploadFile, reduxDispatch],
  );

  const triggerFileInput = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFullscreenVideo = useCallback(() => {
    if (!selectedItem || selectedItem.type !== "video") return;

    // Reset video item to fill canvas and clear crop settings
    const updatedItem = {
      ...selectedItem,
      left: 0,
      top: 0,
      width: canvasWidth,
      height: canvasHeight,
      rotation: 0,
      scale: 1,
      cropSettings: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
      },
    };

    const newTracks = tracks.map((track) => ({
      ...track,
      items: track.items.map((item) =>
        item.id === selectedItem.id ? updatedItem : item,
      ),
    }));

    dispatch(setTracks(newTracks));
    dispatch(setSelectedItem({ item: updatedItem }));

    // Exit cropping mode if currently active
    if (isCropping) {
      dispatch(setIsCropping({ isCropping: false, itemId: selectedItem.id }));
    }
  }, [selectedItem, tracks, dispatch, canvasWidth, canvasHeight, isCropping]);

  const renderActiveMenuContent = () => {
    if (!mediaMenu) return null;

    const activeCategory = mediaCategories.find(
      (cat) => cat.value === mediaMenu,
    );

    return (
      <motion.div
        key="active-menu"
        // animate={{ x: 0, opacity: 1 }}
        className="absolute inset-0 bg-black z-10 flex flex-col"
        // exit={{ x: "100%", opacity: 0 }}
        // initial={{ x: "100%", opacity: 0 }}
        // transition={{
        //   type: "spring",
        //   stiffness: 300,
        //   damping: 30,
        //   duration: 0.3,
        // }}
      >
        {/* Header with back button - Fixed height */}
        <div className="flex items-center justify-between p-4 bg-[#141414] border-b border-neutral-800 h-16 flex-shrink-0">
          <div className="flex items-center gap-3 w-full">
            <Button
              className="text-white hover:bg-neutral-700 w-auto p-0 gap-1 items-center font-xs"
              variant="flat"
              onPress={handleBackClick}
            >
              <ChevronLeft size={20} /> <span>Back</span>
            </Button>
            <div className="flex items-center gap-2 ml-12">
              <h3 className="text-white font-medium font-rubik">
                {activeCategory?.label}
              </h3>
            </div>
          </div>
        </div>

        {/* Content area - Takes remaining space */}
        <div className="flex-1 p-4 overflow-y-auto custom-scrollbar min-h-0">
          <motion.div
            animate={{ y: 0, opacity: 1 }}
            className="text-center text-white space-y-4"
            initial={{ y: 20, opacity: 0 }}
            transition={{ delay: 0.1, duration: 0.3 }}
          >
            {/* Content based on media type */}
            <div className="">
              <MediaContent
                className="grid grid-cols-2 gap-4"
                contentType={mediaMenu}
                delay={0.2}
              />
            </div>
          </motion.div>
        </div>
      </motion.div>
    );
  };

  const renderMainMenu = () => (
    <motion.div
      key="main-menu"
      animate={{ x: 0, opacity: 1 }}
      className="space-y-4 h-full flex flex-col"
      exit={{ x: "-100%", opacity: 0 }}
      initial={{ x: mediaMenu ? "-100%" : 0, opacity: mediaMenu ? 0 : 1 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 30,
        duration: 0.3,
      }}
    >
      {mediaCategories.map((category) => {
        const IconComponent = category.icon;
        const isActive = mediaMenu === category.value;

        return (
          <motion.div
            key={category.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button
              className={`rounded-xl w-full justify-start h-auto py-3 transition-all duration-200 ${
                isActive
                  ? "bg-neutral-700/70 border border-neutral-600"
                  : "bg-neutral-900/50 hover:bg-neutral-800/70"
              }`}
              onPress={() => handleCategoryClick(category.value)}
            >
              <IconComponent size={20} />
              <span className="ml-2">{category.label}</span>
            </Button>
          </motion.div>
        );
      })}
    </motion.div>
  );

  const renderMediaProperties = (type: "video" | "audio") => {
    return (
      <motion.div key={`media-properties-${type}`}>
        {/* Tab Headers - Fixed height */}
        <div className="flex items-center gap-3 bg-[#141414] flex-shrink-0">
          <h3
            className={cn(
              "text-white font-medium font-rubik transition-colors duration-200",
              type === "video" && "bg-black rounded-t-lg",
            )}
          >
            <button
              className="p-4 transition-colors duration-200"
              onClick={() => setMediaPropertiesType("video")}
            >
              Video
            </button>
          </h3>
          {/* <h3
            className={cn(
              "text-white font-medium font-rubik transition-colors duration-200",
              type === "audio" && "bg-black rounded-t-lg",
            )}
          >
            <button
              className="p-4 transition-colors duration-200"
              onClick={() => setMediaPropertiesType("audio")}
            >
              Audio
            </button>
          </h3> */}
        </div>

        {/* Content - Animated based on tab */}
        {/* <AnimatePresence mode="wait"> */}
        {mediaPropertiesType === "video" && (
          <motion.div
            key="video-content"
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 p-4 bg-black border-r border-neutral-950 overflow-y-auto min-h-0 custom-scrollbar"
            exit={{ opacity: 0, x: -20 }}
            initial={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
          >
            <div className="grid grid-cols-5 gap-2 mb-6">
              <Tooltip content={isCropping ? "Exit crop" : "Enable crop"}>
                <Button
                  isIconOnly
                  className={cn(
                    "bg-neutral-900/50 hover:bg-neutral-800/70 text-white hover:bg-neutral-700",
                    isCropping && "bg-blue-600/50 border border-blue-500",
                  )}
                  size="lg"
                  variant="flat"
                  onPress={() => {
                    if (selectedItem?.type === "video") {
                      dispatch(
                        setIsCropping({
                          isCropping: !isCropping,
                          itemId: selectedItem.id,
                        }),
                      );
                    }
                  }}
                >
                  <Crop size={20} />
                </Button>
              </Tooltip>

              <Tooltip content="Fit to fullscreen">
                <Button
                  isIconOnly
                  className="bg-neutral-900/50 hover:bg-neutral-800/70 text-white hover:bg-neutral-700"
                  disabled={!selectedItem || selectedItem.type !== "video"}
                  size="lg"
                  variant="flat"
                  onPress={handleFullscreenVideo}
                >
                  <Fullscreen size={20} />
                </Button>
              </Tooltip>

              {/* Rotation Button */}
              <Tooltip content="Rotate 90°">
                <Button
                  isIconOnly
                  className="bg-neutral-900/50 hover:bg-neutral-800/70 text-white hover:bg-neutral-700"
                  disabled={!selectedItem}
                  size="lg"
                  variant="flat"
                  onPress={handleRotate90}
                >
                  <RotateIcon className={"text-current stroke-[1.5px]"} />
                </Button>
              </Tooltip>

              {/* Horizontal Flip Button */}
              <Tooltip content="Flip horizontal">
                <Button
                  isIconOnly
                  className={cn(
                    "bg-neutral-900/50 hover:bg-neutral-800/70 text-white hover:bg-neutral-700",
                    selectedItem?.flip?.flipHorizontal &&
                      "bg-blue-600/50 border border-blue-500",
                  )}
                  disabled={!selectedItem}
                  size="lg"
                  variant="flat"
                  onPress={handleFlipHorizontal}
                >
                  <FlipHorizontal2 size={20} />
                </Button>
              </Tooltip>

              {/* Vertical Flip Button */}
              <Tooltip content="Flip vertical">
                <Button
                  isIconOnly
                  className={cn(
                    "bg-neutral-900/50 hover:bg-neutral-800/70 text-white hover:bg-neutral-700",
                    selectedItem?.flip?.flipVertical &&
                      "bg-blue-600/50 border border-blue-500",
                  )}
                  disabled={!selectedItem}
                  size="lg"
                  variant="flat"
                  onClick={handleFlipVertical}
                >
                  <FlipVertical2 size={20} />
                </Button>
              </Tooltip>
            </div>

            {/* Control Options */}
            <div className="space-y-3">
              <SpeedControl />
              <OpacityControl />
              <VolumeControl />
              <FadeControl />
            </div>
          </motion.div>
        )}

        {mediaPropertiesType === "audio" && (
          <motion.div
            key="audio-content"
            // animate={{ opacity: 1, x: 0 }}
            className="flex-1 p-4 bg-black border-r border-neutral-950 overflow-y-auto min-h-0"
            // exit={{ opacity: 0, x: -20 }}
            // initial={{ opacity: 0, x: 20 }}
            // transition={{ duration: 0.2 }}
          >
            <div className="space-y-3">
              <SpeedControl />
              <VolumeControl />
              <FadeControl />
            </div>
          </motion.div>
        )}
        {/* </AnimatePresence> */}
      </motion.div>
    );
  };

  const showSelectedVideoContent =
    selectedItem?.type === "video" || selectedItem?.type === "audio";

  // If onlyControls is true, only show the media properties without menu and content
  if (onlyControls) {
    return (
      <div className="h-full flex flex-col">
        <div className="relative h-full bg-black border-r border-neutral-950 overflow-hidden flex flex-col">
          {/* Content area - Takes remaining space */}
          <div className="flex-1 relative overflow-hidden">
            {renderMediaProperties(mediaPropertiesType)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="relative h-full bg-black border-r border-neutral-950 overflow-hidden flex flex-col">
        {/* Header - Fixed height */}
        <h3 className="text-white font-medium font-rubik bg-[#141414] p-4 h-16 flex items-center flex-shrink-0">
          Media
        </h3>

        {/* Content area - Takes remaining space */}
        <div className="flex-1 relative overflow-hidden">
          {/* <AnimatePresence mode="wait"> */}

          <motion.div
            key="media-browser"
            // animate={{ opacity: 1 }}
            className="h-full"
            // exit={{ opacity: 0 }}
            // initial={{ opacity: 0 }}
            // transition={{ duration: 0.2 }}
          >
            <div className="p-4 h-full overflow-y-auto min-h-0 custom-scrollbar font-rubik font-normal">
              {/* <AnimatePresence mode="wait"> */}
              {!mediaMenu ? renderMainMenu() : null}
              {/* </AnimatePresence> */}
            </div>

            {/* <AnimatePresence> */}
            {mediaMenu && renderActiveMenuContent()}
            {/* </AnimatePresence> */}
          </motion.div>

          {/* </AnimatePresence> */}
        </div>
      </div>
    </div>
  );
}
