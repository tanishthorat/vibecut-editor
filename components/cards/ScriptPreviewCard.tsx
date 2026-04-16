import {
  addToast,
  Button,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Spinner,
} from "@heroui/react";
import React, { useState, useCallback } from "react";
import { CircleAlertIcon } from "lucide-react";

import { b2, h7 } from "../primitives";
import EditableField from "../Input/EditableField";

import { useAppDispatch } from "@/store";
import { modifyScene } from "@/store/services/scriptService";
import { useProject } from "@/hooks/useProject";
import Scene from "@/models/scene";

interface ScriptPreviewCardProps {
  selectedScene: Scene | null;
  isLoading: boolean;
  onFieldUpdate: (sceneNumber: number, fieldName: string, value: any) => void;
  onSceneSaved: (savedScene: Scene) => void;
  scriptId?: string;
  originalScene: Scene | null;
  selectedSceneHasChanges: boolean;
  otherScenesHaveChanges: boolean;
  id?: string;
}

export default function ScriptPreviewCard({
  selectedScene,
  isLoading,
  onFieldUpdate,
  onSceneSaved,
  scriptId,
  selectedSceneHasChanges,
  otherScenesHaveChanges,
  originalScene,
  id,
}: ScriptPreviewCardProps) {
  const dispatch = useAppDispatch();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { isScriptEditing } = useProject();

  // Validation function
  const validateScene = useCallback((scene: Scene): string[] => {
    const errors: string[] = [];

    if (!scene.title?.trim()) {
      errors.push("Scene title is required");
    }

    if (!scene.description?.trim()) {
      errors.push("Scene description is required");
    }

    if (!scene.setting?.trim()) {
      errors.push("Scene setting is required");
    }

    if (scene.title && scene.title.trim().length > 100) {
      errors.push("Scene title must be less than 100 characters");
    }

    if (scene.description && scene.description.trim().length > 500) {
      errors.push("Scene description must be less than 500 characters");
    }

    if (scene.setting && scene.setting.trim().length > 200) {
      errors.push("Scene setting must be less than 200 characters");
    }

    return errors;
  }, []);

  const handleFormSubmit = useCallback(async () => {
    if (!selectedScene || !scriptId) {
      addToast({
        color: "default",
        description: "Missing required data to update scene",
      });

      return;
    }

    const validationErrors = validateScene(selectedScene);

    if (validationErrors.length > 0) {
      addToast({ color: "default", description: validationErrors[0] });

      return;
    }

    setIsSubmitting(true);

    try {
      const sceneData = {
        title: selectedScene.title,
        description: selectedScene.description,
        setting: selectedScene.setting,
        sound_effect: selectedScene.sound_effect || "",
        is_title_scene: selectedScene.is_title_scene || false,
        voiceover: selectedScene.voiceover || undefined,
      };

      const result = await dispatch(
        modifyScene({
          scriptId,
          sceneNumber: selectedScene.scene_number,
          sceneData,
        }),
      );

      if (modifyScene.fulfilled.match(result)) {
        addToast({
          color: "success",
          description: "Scene updated successfully!",
        });
      } else {
        addToast({
          color: "danger",
          description: "Failed to update scene",
        });
      }

      onSceneSaved(selectedScene);
    } catch (error: any) {
      console.error("Failed to update scene:", error);
      addToast({
        color: "default",
        description: error || "Failed to update scene",
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [selectedScene, scriptId, dispatch, validateScene, onSceneSaved]);

  // Helper function to safely get original scene field value
  const getOriginalSceneFieldValue = (field: string): string => {
    if (!originalScene) return "";

    // Type-safe field access with explicit typing
    switch (field) {
      case "title":
        return originalScene.title || "";
      case "description":
        return originalScene.description || "";
      case "setting":
        return originalScene.setting || "";
      case "sound_effect":
        return originalScene.sound_effect || "";
      default:
        return "";
    }
  };

  // Form reset handler
  const handleFormReset = useCallback(() => {
    if (!selectedScene) {
      addToast({ color: "default", description: "No scene selected" });

      return;
    }

    if (!selectedSceneHasChanges) {
      addToast({ color: "default", description: "No changes to reset" });

      return;
    }

    const confirmReset = window.confirm(
      "Are you sure you want to reset all changes? This action cannot be undone.",
    );

    if (!confirmReset) {
      return;
    }

    try {
      const fieldsToReset = ["title", "description", "setting", "sound_effect"];

      fieldsToReset.forEach((field) => {
        const originalValue = getOriginalSceneFieldValue(field);

        onFieldUpdate(selectedScene.scene_number, field, originalValue);
      });

      addToast({ color: "success", description: "Changes reset successfully" });
    } catch (error) {
      console.error("Failed to reset changes:", error);
      addToast({ color: "default", description: "Failed to reset changes" });
    }
  }, [selectedScene, selectedSceneHasChanges, onFieldUpdate]);

  if (isLoading) {
    return (
      <Card className="w-full min-h-[66vh] max-h-[calc(100vh-18rem)] border border-white border-opacity-25 bg-black rounded-[36px] p-8 flex flex-col gap-8">
        <div className="flex items-center justify-center h-full">
          <Spinner color="primary" size="lg" />
        </div>
      </Card>
    );
  }

  if (!selectedScene) {
    return (
      <Card className="w-full min-h-[66vh] max-h-[calc(100vh-18rem)] border border-white border-opacity-25 bg-black rounded-[36px] p-8 flex flex-col gap-8">
        <div className="flex items-center justify-center h-full">
          <p className={b2({ class: "text-white/50" })}>
            Select a scene to preview
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="w-full min-h-[66vh] max-h-[calc(100vh-16rem)] border border-white border-opacity-25 bg-black rounded-[36px] p-2 lg:p-8 flex flex-col gap-4 relative z-10">
      <CardHeader className="flex flex-wrap gap-4 w-full justify-between">
        <h6 className={h7({ class: "text-white font-semibold text-xl" })}>
          Preview - Scene {selectedScene.scene_number}
        </h6>
        {/* Main Form Controls */}
        <div className="flex justify-center gap-4">
          <Button
            className={`px-6 py-2 rounded-[36px] font-medium transition-all duration-200 ${
              selectedSceneHasChanges
                ? "bg-primary-400 text-black hover:bg-primary-500"
                : "bg-neutral-700 text-neutral-100 cursor-not-allowed"
            }`}
            id="trailer-script-edit-step-2"
            isDisabled={
              !selectedSceneHasChanges ||
              isSubmitting ||
              !scriptId ||
              isScriptEditing
            }
            isLoading={isSubmitting}
            onPress={handleFormSubmit}
          >
            {isSubmitting ? "Saving..." : "Save Scene"}
          </Button>
          <Button
            className={`px-6 py-2 rounded-[36px] font-medium transition-all duration-200 ${
              selectedSceneHasChanges
                ? "bg-neutral-700 text-white hover:bg-neutral-800"
                : "bg-neutral-700 text-neutral-100 cursor-not-allowed"
            }`}
            isDisabled={!selectedSceneHasChanges || isSubmitting}
            onPress={handleFormReset}
          >
            Reset Changes
          </Button>
        </div>
      </CardHeader>

      {/* Other scenes changes indicator - only show if OTHER scenes have changes */}
      {otherScenesHaveChanges && !selectedSceneHasChanges && (
        <div className="px-4 py-2 bg-blue-500/20 border border-blue-500/30 rounded-lg">
          <p
            className={b2({
              class: "text-blue-300 text-sm flex gap-2 items-center",
            })}
          >
            <CircleAlertIcon /> You have unsaved changes in other scenes
          </p>
        </div>
      )}

      {/* Current scene changes indicator */}
      {selectedSceneHasChanges && (
        <div className="px-4 py-2 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
          <p
            className={b2({
              class: "text-yellow-300 text-sm flex gap-2 items-center",
            })}
          >
            <CircleAlertIcon /> You have unsaved changes in this scene
          </p>
        </div>
      )}

      <Divider className="bg-white bg-opacity-25" />

      <CardBody
        className="flex flex-col gap-4 w-full p-0 overflow-y-auto flex-1 custom-scrollbar relative"
        id="scrollable-viewport-script"
      >
        {/* Video Preview Section */}
        {/* <div className="w-full hidden">
            {selectedScene.originalScene?.video_url ? (
              <div className="w-full h-[337px] rounded-3xl overflow-hidden">
                <ReactPlayer
                  controls
                  config={{
                    file: {
                      attributes: {
                        id: `video-player-${selectedScene.id}`,
                        crossOrigin: "anonymous",
                      },
                    },
                  }}
                  height="100%"
                  url={selectedScene.originalScene.video_url}
                  width="100%"
                />
              </div>
            ) : (
              <div className="relative w-full h-[337px] bg-[#141414] rounded-3xl overflow-hidden flex items-center justify-center">
                <p className={b2({ class: "text-white/50" })}>No video yet</p>
              </div>
            )}
          </div> */}

        {/* Editable Fields Section */}
        <div className="flex flex-col justify-evenly h-full">
          <EditableField
            key={`title-${selectedScene.scene_number}`}
            className="pb-1"
            label="Scene Title"
            maxLength={100}
            placeholder="Enter scene title..."
            value={selectedScene.title}
            onSave={(value) =>
              onFieldUpdate(selectedScene.scene_number, "title", value)
            }
          />

          <EditableField
            key={`setting-${selectedScene.scene_number}`}
            className="pb-1"
            label="Scene Setting"
            maxLength={200}
            placeholder="Enter scene setting..."
            value={selectedScene.setting}
            onSave={(value) =>
              onFieldUpdate(selectedScene.scene_number, "setting", value)
            }
          />

          <EditableField
            key={`description-${selectedScene.scene_number}`}
            shouldStartTour
            className="pb-1"
            containerId="trailer-script-edit-step-1"
            editButtonId="trailer-script-step-2"
            isTextarea={true}
            label="Scene Description"
            maxLength={500}
            placeholder="Enter scene description..."
            selectedSceneHasChanges={selectedSceneHasChanges}
            value={selectedScene.description}
            onSave={(value) =>
              onFieldUpdate(selectedScene.scene_number, "description", value)
            }
          />

          <EditableField
            key={`sound-${selectedScene.scene_number}`}
            className="pb-1"
            label="Sound Effect"
            maxLength={100}
            placeholder="Enter sound effect..."
            value={selectedScene?.sound_effect ?? ""}
            onSave={(value) =>
              onFieldUpdate(selectedScene.scene_number, "sound_effect", value)
            }
          />
        </div>
      </CardBody>
    </Card>
  );
}
