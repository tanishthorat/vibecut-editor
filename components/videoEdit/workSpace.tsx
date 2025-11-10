"use client";

import React, {
  useRef,
  useCallback,
  useMemo,
  useEffect,
  SetStateAction,
} from "react";
import { Player, PlayerRef } from "@remotion/player";
import { Skeleton, Spinner } from "@heroui/react";

import ProjectNotFound from "../error/ProjectNotFound";

import ToolPanel from "./toolsPanel";
import PlayerControls from "./PlayerControls";
import { TextPropertiesPanel } from "./TextPropertiesPanel";
import MediaPropertiesPanel from "./MediaPropertiesPanel";

import { MyComposition } from "@/remotion/composition";
import Timeline from "@/remotion/Timeline";
import { type Track, type Item, isTextItem } from "@/types/remotionType";
import { useAppSelector, useAppDispatch } from "@/store";
import {
  setTracks,
  setSelectedItem,
  setIsTextEditing as setIsTextEditingAction,
  setCurrentFrameRedux,
  deleteSelectedItem,
  setIsSplitting,
  setCompositionDuration,
  setIsCropping,
} from "@/store/slices/editingSlice";
import { DragProvider } from "@/contexts/DragContext";
import { useVideoProject } from "@/hooks/useVideoProject";
import { useDrag } from "@/contexts/DragContext";
import {
  generateId,
  createTextItem,
  createVideoItem,
  createImageItem,
  createAudioItem,
} from "@/utils/itemFactory";

export const DURATION_IN_FRAMES = 500;
export const VIDEO_FPS = 30;

// Inner component that uses the drag context
function WorkSpaceContent() {
  const dispatch = useAppDispatch();
  const { activeProject } = useVideoProject();
  const { dragData, isDragging, setIsDragging, setDragData } = useDrag();

  const playerRef = useRef<PlayerRef>(null);
  // Get state from Redux
  const tracks = useAppSelector((state) => state.editing.tracks);
  const selectedItemId = useAppSelector(
    (state) => state.editing.selectedItemId,
  );
  const {
    currentTool,
    selectedItem: selectedItemData,
    isTextEditing,
    isSplitting,
    canvasProperties,
    compositionDurationInFrames,
    isCropping,
  } = useAppSelector((state) => state.editing);
  const currentFrame = useAppSelector((state) => state.editing.currentFrame);

  // Initialize untitled project if no active project exists
  // useEffect(() => {
  //   if (!activeProject) {
  //     // If there's an active project in storage, don't auto-create — wait for it to be loaded
  //     const storedActive = getActiveVideoProject();

  //     if (storedActive) return;

  //     createNewProject().catch((error) => {
  //       // eslint-disable-next-line no-console
  //       console.error("Failed to create untitled project:", error);
  //     });
  //   }
  // }, [activeProject, createNewProject]);

  // Load project data into editing state when active project changes
  useEffect(() => {
    const projectData = activeProject?.projectData;

    // Only load if we have project data AND current tracks are empty
    // This prevents overwriting tracks when project updates (like render data changes)
    if (projectData && "tracks" in projectData && tracks.length === 0) {
      // Load tracks if they exist
      if (projectData.tracks && Array.isArray(projectData.tracks)) {
        dispatch(setTracks(projectData.tracks));
      }

      // Load composition duration if it exists
      if (
        "compositionDurationInFrames" in projectData &&
        projectData.compositionDurationInFrames
      ) {
        dispatch(
          setCompositionDuration(projectData.compositionDurationInFrames),
        );
      }
    }
  }, [activeProject?.id, dispatch]); // Only depend on project ID, not the entire project object

  const setIsTextEditing = useCallback(
    (isTextEditing: boolean) => {
      dispatch(setIsTextEditingAction(isTextEditing));
    },
    [dispatch],
  );

  const setCurrentFrame = useCallback(
    (currentFrame: number) => {
      dispatch(setCurrentFrameRedux(currentFrame));
    },
    [dispatch],
  );

  const changeItem = useCallback(
    (itemId: string, updater: (item: Item) => Item) => {
      const newTracks = tracks.map((track) => ({
        ...track,
        items: track.items.map((item) => {
          if (item.id === itemId) {
            const updatedItem = updater(item);

            if (itemId === selectedItemId) {
              dispatch(setSelectedItem({ item: updatedItem }));
            }

            return updatedItem;
          }

          return item;
        }),
      }));

      dispatch(setTracks(newTracks));
    },
    [tracks, selectedItemId, dispatch],
  );

  const handleSetSelectedItem = useCallback(
    (itemId: SetStateAction<string | null>) => {
      if (!itemId) {
        dispatch(setSelectedItem({ item: null }));

        return;
      }

      // Find the item in tracks
      for (const track of tracks) {
        const item = track.items.find((item) => item.id === itemId);

        if (item) {
          dispatch(setSelectedItem({ item }));

          return;
        }
      }
    },
    [tracks, dispatch],
  );

  // Handle creating new text item immediately on click
  // const handleCreateTextItem = useCallback(
  //   (x: number, y: number) => {
  //     if (currentTool === "text") {
  //       const newItemId = generateId("text");

  //       // Calculate initial dimensions based on default text properties
  //       const defaultWidth = 200;
  //       const defaultHeight = Math.max(40, textProperties.fontSize * 1.5);

  //       // Handle the background properties correctly
  //       const backgroundEnabled = textProperties.background?.enabled || false;

  //       const newItem: TextItem = {
  //         id: newItemId,
  //         type: "text",
  //         text: "",
  //         color: textProperties.color,
  //         // Use background structure from textProperties correctly
  //         background: textProperties.background,

  //         fontSize: textProperties.fontSize,
  //         fontFamily: textProperties.fontFamily,
  //         fontWeight: textProperties.fontWeight,
  //         fontStyle: textProperties.fontStyle,
  //         textDecoration: textProperties.textDecoration,
  //         textAlign: textProperties.textAlign,
  //         lineHeight: textProperties.lineHeight,
  //         letterSpacing: textProperties.letterSpacing,
  //         from: currentFrame,
  //         durationInFrames: 150, // Default duration
  //         left: x,
  //         top: y,
  //         width: defaultWidth,
  //         height: defaultHeight,
  //         opacity: 1,
  //         rotation: 0,
  //         scale: 1,
  //         zIndex:
  //           Math.max(
  //             ...tracks.flatMap((t) => t.items.map((i) => i.zIndex || 1)),
  //             0,
  //           ) + 1,
  //         isDragging: false,
  //       };

  //       // Add the item using Redux action
  //       dispatch(addTextItem({ item: newItem }));
  //       dispatch(setSelectedItem({ item: newItem }));
  //       // setIsTextEditing(true); // Immediately enable text editing for new items
  //     }
  //   },
  //   [
  //     currentTool,
  //     textProperties,
  //     currentFrame,
  //     tracks,
  //     dispatch,
  //     setIsTextEditing,
  //   ],
  // );

  const inputProps = useMemo(() => {
    return {
      tracks,
      setSelectedItem: handleSetSelectedItem,
      selectedItem: selectedItemId,
      changeItem,
      currentTool: currentTool || "",
      isTextEditing,
      setIsTextEditing,
      id: 123456789,
    };
  }, [tracks, changeItem, currentTool, isTextEditing, handleSetSelectedItem]);

  const handleFrameChange = useCallback((frame: number) => {
    setCurrentFrame(frame);
    if (playerRef.current) {
      playerRef.current.seekTo(frame);
    }
  }, []);

  const handleTracksChange = useCallback(
    (newTracks: Track[]) => {
      dispatch(setTracks(newTracks));
    },
    [dispatch],
  );

  // Use useEffect to set up event listener for frame updates
  useEffect(() => {
    if (!playerRef.current) return;

    const handleFrameUpdate = (e: { detail: { frame: number } }) => {
      setCurrentFrame(e.detail.frame);
    };

    playerRef.current.addEventListener("frameupdate", handleFrameUpdate);

    return () => {
      if (playerRef.current) {
        playerRef.current.removeEventListener("frameupdate", handleFrameUpdate);
      }
    };
  }, []);

  // Handle global escape key to cancel text editing
  useEffect(() => {
    const handleEscapeKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isTextEditing) {
        // If text editing is cancelled and the selected item has empty text, remove it
        if (
          selectedItemData &&
          isTextItem(selectedItemData) &&
          selectedItemData.text === ""
        ) {
          const newTracks = tracks.map((track) => ({
            ...track,
            items: track.items.filter((item) => item.id !== selectedItemId),
          }));

          dispatch(setTracks(newTracks));
          dispatch(setSelectedItem({ item: null }));
        }
        setIsTextEditing(false);
      }
    };

    document.addEventListener("keydown", handleEscapeKey);

    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, [isTextEditing, selectedItemData, selectedItemId, tracks, dispatch]);

  // useEffect for keyboard handlers:
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default behavior for these keys when not in text editing mode
      if (!isTextEditing) {
        switch (e.key) {
          case "Escape":
            if (isSplitting) {
              dispatch(setIsSplitting(false));
            } else if (selectedItemData) {
              dispatch(setSelectedItem({ item: null }));
            }
            break;

          case "Delete":
            e.preventDefault();
            if (selectedItemData) {
              // Add confirmation for delete
              dispatch(deleteSelectedItem());
            }
            break;

          case "c":
          case "C":
            if (e.ctrlKey || e.metaKey) {
              e.preventDefault();
              if (selectedItemData) {
                navigator.clipboard.writeText(JSON.stringify(selectedItemData));
              }
            }
            break;

          case "s":
          case "S":
            if (e.ctrlKey || e.metaKey) {
              e.preventDefault();
              if (selectedItemData) {
                dispatch(setIsSplitting(!isSplitting));
              }
            }
            break;
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isTextEditing, isSplitting, selectedItemData, dispatch]);

  useEffect(() => {
    let maxEndFrame = 0;

    tracks.forEach((track) => {
      track.items.forEach((item) => {
        const endFrame = item.from + item.durationInFrames;

        if (endFrame > maxEndFrame) maxEndFrame = endFrame;
      });
    });

    const actualDuration = maxEndFrame > 0 ? maxEndFrame : DURATION_IN_FRAMES;

    if (actualDuration !== compositionDurationInFrames) {
      dispatch(setCompositionDuration(actualDuration));
    }
  }, [tracks, dispatch, compositionDurationInFrames]);

  // useEffect(() => {
  //   if (currentProject) {
  //     // Clear any existing state first when switching projects
  //     dispatch(setIsLoading(true));

  //     dispatch(setCompositionDuration(500));

  //     // Then load the stored data for the current project
  //     dispatch(loadStoredData(currentProject.id));
  //   }
  // }, [dispatch, currentProject]);

  // Handle clicking on the container div to deselect
  const handleContainerClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      // Only trigger if clicking directly on the container, not its children
      if (e.target === e.currentTarget) {
        // Deselect the selected item
        if (selectedItemData) {
          dispatch(setSelectedItem({ item: null }));
        }

        // Disable cropping if active
        if (isCropping && selectedItemData) {
          dispatch(
            setIsCropping({ isCropping: false, itemId: selectedItemData.id }),
          );
        }

        // Exit text editing mode if active
        if (isTextEditing) {
          dispatch(setIsTextEditingAction(false));
        }

        // Exit splitting mode if active
        if (isSplitting) {
          dispatch(setIsSplitting(false));
        }
      }
    },
    [selectedItemData, isCropping, isTextEditing, isSplitting, dispatch],
  );

  // Handle keyboard events for container
  const handleContainerKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleContainerClick(e as any);
      }
    },
    [handleContainerClick],
  );

  // Handle clicks on the player wrapper to prevent bubbling
  const handlePlayerWrapperClick = useCallback((e: React.MouseEvent) => {
    // Stop the click from bubbling up to the container
    e.stopPropagation();
  }, []);

  // Handle keyboard events for player wrapper
  const handlePlayerWrapperKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    [],
  );

  // Handle drag over preview area
  const handlePreviewDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      // Show drop indicator
    },
    [],
  );

  // Handle drop on preview area
  const handlePreviewDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();

      if (!dragData) return;

      // Create a new track for the dropped item
      const newTrackId = generateId("track");
      const maxZIndex =
        Math.max(
          ...tracks.flatMap((t) => t.items.map((i) => i.zIndex || 1)),
          0,
        ) + 1;

      let newItem: Item | null = null;

      switch (dragData.type) {
        case "video":
          newItem = createVideoItem(
            {
              src: dragData.src || "",
              from: currentFrame,
              durationInFrames: dragData.duration || 150, // dragData.duration is already in frames
            },
            canvasProperties,
            maxZIndex,
          );
          break;

        case "image":
          newItem = createImageItem(
            {
              src: dragData.src || "",
              from: currentFrame,
              durationInFrames: dragData.duration || 150, // Default 5 seconds (150 frames)
            },
            canvasProperties,
            maxZIndex,
          );
          break;

        case "audio":
          newItem = createAudioItem(
            {
              src: dragData.src || "",
              from: currentFrame,
              durationInFrames: dragData.duration || 150, // dragData.duration is already in frames
            },
            canvasProperties,
            maxZIndex,
          );
          break;

        case "text":
          newItem = createTextItem(
            {
              text: dragData.title || "New Text",
              from: currentFrame,
              durationInFrames: 150,
            },
            canvasProperties,
            maxZIndex,
          );
          break;
      }

      if (newItem) {
        // Create new track with the item
        const newTrack: Track = {
          id: newTrackId,
          name: `Track ${tracks.length + 1}`,
          items: [newItem],
          zIndex: maxZIndex,
        };

        // Add the new track to tracks
        dispatch(setTracks([...tracks, newTrack]));

        // Select the newly created item
        dispatch(setSelectedItem({ item: newItem }));
      }

      // Clear drag data
      setDragData(null);
      setIsDragging(false);
    },
    [
      dragData,
      currentFrame,
      tracks,
      canvasProperties,
      dispatch,
      setDragData,
      setIsDragging,
    ],
  );

  if (false) {
    return (
      <div className="w-full h-screen bg-black flex items-center justify-center">
        <ProjectNotFound message="The video editing project you're looking for doesn't exist or has been deleted." />
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col h-screen overflow-hidden">
      <div className="flex flex-1 min-h-0">
        <ToolPanel />
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 flex min-h-0 max-h-[60vh]  mr-6">
            <div className="w-[355px] h-full bg-neutral-950 flex-shrink-0 select-none">
              {/* Text Properties Panel */}
              {currentTool === "text" && (
                <TextPropertiesPanel changeItem={changeItem} />
              )}
              {currentTool === "media" && <MediaPropertiesPanel />}
              {currentTool === "controls" && (
                <MediaPropertiesPanel onlyControls />
              )}
            </div>
            <div className="relative flex-1 flex flex-col min-h-0 ml-2">
              <div className="absolute top-2 right-2 z-10 bg-black/80 backdrop-blur-sm border border-neutral-700 rounded-md px-2 py-0.5 select-none">
                <div className="flex items-center gap-2 text-xs text-white/80">
                  <span className="text-white/60">Canvas:</span>
                  <span className="font-medium text-white/60">
                    {canvasProperties.width} × {canvasProperties.height}
                  </span>
                </div>
              </div>
              <div
                aria-label="Click to deselect current layer"
                className="flex-1 p-6 py-8 min-h-0 flex items-center justify-center cursor-default"
                role="button"
                tabIndex={0}
                onClick={handleContainerClick}
                onKeyDown={handleContainerKeyDown}
              >
                {false && (
                  <div className="absolute flex items-center justify-center h-full p-1 max-h-[460px] w-[820px] mx-auto">
                    <Skeleton className="h-full w-full" />
                    <div className="absolute text-xl text-white/50">
                      <Spinner
                        color="primary"
                        size="md"
                        style={{
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                        }}
                      />
                      <p>loading...</p>
                    </div>
                  </div>
                )}
                <div
                  aria-label="Video player container"
                  className={`w-full max-w-[820px] h-full max-h-[460px] bg-black cursor-default ${
                    isDragging ? "ring-2 ring-amber-500/50 ring-offset-0" : ""
                  }`}
                  role="button"
                  tabIndex={0}
                  onClick={handlePlayerWrapperClick}
                  onDragOver={handlePreviewDragOver}
                  onDrop={handlePreviewDrop}
                  onKeyDown={handlePlayerWrapperKeyDown}
                >
                  <Player
                    ref={playerRef}
                    autoPlay={false}
                    clickToPlay={false}
                    component={MyComposition}
                    compositionHeight={canvasProperties.height}
                    compositionWidth={canvasProperties.width}
                    controls={false}
                    doubleClickToFullscreen={true}
                    durationInFrames={compositionDurationInFrames}
                    fps={VIDEO_FPS}
                    inputProps={inputProps}
                    loop={false}
                    overflowVisible={true}
                    showVolumeControls={false}
                    style={{
                      width: "100%",
                      height: "100%",
                      // display: isLoading ? "none" : "",
                    }}
                  />
                </div>
              </div>

              <PlayerControls
                currentFrame={currentFrame}
                durationInFrames={compositionDurationInFrames}
                fps={VIDEO_FPS}
                playerRef={playerRef}
                onFrameChange={handleFrameChange}
              />
            </div>
          </div>

          <Timeline
            currentFrame={currentFrame}
            durationInFrames={compositionDurationInFrames}
            fps={VIDEO_FPS}
            tracks={tracks}
            onFrameChange={handleFrameChange}
            onTracksChange={handleTracksChange}
          />
        </div>
      </div>
    </div>
  );
}

// Wrapper component that provides DragContext
export default function WorkSpace() {
  return (
    <DragProvider>
      <WorkSpaceContent />
    </DragProvider>
  );
}
