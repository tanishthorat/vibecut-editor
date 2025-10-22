"use client";

import { Button } from "@heroui/button";
import { Tooltip } from "@heroui/react";
import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { HiArrowLeft } from "react-icons/hi2";
import { useNextStep } from "nextstepjs";

import CardList from "@/components/cards/CardList";
import ScriptPreviewCard from "@/components/cards/ScriptPreviewCard";
import MainLayout from "@/components/mainLayout";
import { b2, h5 } from "@/components/primitives";
import { useProject } from "@/hooks/useProject";
import Scene from "@/models/scene";
import { setHasUnsavedChanges } from "@/store/slices/projectSlice";
import { useAppDispatch } from "@/store";

export interface LocalScene {
  // id: string;
  title: string;
  description: string;
  setting: string;
  sound_effect: string;
  scene_number: number;
  originalScene: Scene;
}

export default function ScriptManager() {
  const {
    script,
    isLoading,
    getScript,
    getProject,
    isScriptEditing,
    fetchProjectData,
    isWebTourActive,
  } = useProject();
  const [localScenes, setLocalScenes] = useState<Scene[]>([]);
  const dispatch = useAppDispatch();
  const [originalScenesMap, setOriginalScenesMap] = useState<
    Map<number, LocalScene>
  >(new Map());
  const [sceneChangesMap, setSceneChangesMap] = useState<Map<number, boolean>>(
    new Map(),
  );
  const [selectedScene, setSelectedScene] = useState<Scene | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const params = useParams();
  const router = useRouter();
  const projectId = params.project_id as string;
  const { startNextStep, setCurrentStep, currentStep } = useNextStep();

  const hasAnyUnsavedChanges = useMemo(() => {
    return sceneChangesMap.size > 0;
  }, [sceneChangesMap]);

  useEffect(() => {
    dispatch(setHasUnsavedChanges(hasAnyUnsavedChanges));

    return () => {
      dispatch(setHasUnsavedChanges(false));
    };
  }, [hasAnyUnsavedChanges, dispatch]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (hasAnyUnsavedChanges) {
        event.preventDefault();
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [hasAnyUnsavedChanges]);

  useEffect(() => {
    if (script?.scenes && script.scenes.length > 0 && !isInitialized) {
      const scenesData: LocalScene[] = script.scenes.map((scene: Scene) => ({
        id: scene.id,
        title: scene.title || "",
        description: scene.description || "",
        setting: scene.setting || "",
        sound_effect: scene.sound_effect || "",
        scene_number: scene.scene_number,
        originalScene: scene,
      }));

      setLocalScenes(script.scenes);

      const originalMap = new Map<number, LocalScene>();

      scenesData.forEach((scene) => {
        // Create the original scene data with the current values as baseline
        const originalSceneData: LocalScene = {
          // id: scene.id,
          title: scene.title,
          description: scene.description,
          setting: scene.setting,
          sound_effect: scene.sound_effect,
          scene_number: scene.scene_number,
          originalScene: scene.originalScene,
        };

        originalMap.set(scene.scene_number, originalSceneData);
      });
      setOriginalScenesMap(originalMap);

      // Initialize empty changes map since all scenes are "fresh"
      setSceneChangesMap(new Map());
      setIsInitialized(true);

      // Set first scene as selected
      if (script.scenes.length > 0) {
        setSelectedScene(script.scenes[0]);
      }
    }
  }, [script, isInitialized]);

  useEffect(() => {
    const fetchProjectAndScript = async () => {
      if (!projectId || script) return;

      try {
        setError(null);

        const projectData = await fetchProjectData(projectId);

        if (projectData.script) {
          const scriptData = projectData.script;

          if (!scriptData?.scenes || scriptData.scenes.length === 0) {
            setError("No scenes found in this script");
          }
        } else {
          setError("No script found for this project");
        }
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Failed to load project data",
        );
      }
    };

    fetchProjectAndScript();
  }, [projectId]);

  const checkSceneHasChanges = useCallback(
    (scene: Scene): boolean => {
      const originalScene = originalScenesMap.get(scene.scene_number);

      if (!originalScene) return false;

      const fieldsToCheck = ["title", "description", "setting", "sound_effect"];

      return fieldsToCheck.some((field) => {
        const currentValue = scene[field as keyof Scene];
        const originalValue = originalScene[field as keyof LocalScene];

        // Handle null/undefined/empty string comparisons
        const normalizedCurrent = currentValue?.toString().trim() || "";
        const normalizedOriginal = originalValue?.toString().trim() || "";

        return normalizedCurrent !== normalizedOriginal;
      });
    },
    [originalScenesMap],
  );

  useEffect(() => {
    if (localScenes.length > 0 && originalScenesMap.size > 0) {
      const newChangesMap = new Map<number, boolean>();

      localScenes.forEach((scene) => {
        const hasChanges = checkSceneHasChanges(scene);

        if (hasChanges) {
          newChangesMap.set(scene.scene_number, true);
        }
      });

      setSceneChangesMap(newChangesMap);
    }
  }, [localScenes, originalScenesMap, checkSceneHasChanges]);

  useEffect(() => {
    if (isWebTourActive) {
      startNextStep("trailer-script-tour");
    }
  }, [isWebTourActive]);

  const selectedSceneHasChanges = useMemo(() => {
    return selectedScene
      ? sceneChangesMap.has(selectedScene.scene_number)
      : false;
  }, [selectedScene, sceneChangesMap]);

  const otherScenesHaveChanges = useMemo(() => {
    if (!selectedScene) return sceneChangesMap.size > 0;

    // Convert Map entries to array to avoid iteration issues
    const sceneChangesEntries = Array.from(sceneChangesMap.entries());

    // Check if any scene other than the selected one has changes
    return sceneChangesEntries.some(
      ([sceneNumber]) => sceneNumber !== selectedScene.scene_number,
    );
  }, [selectedScene, sceneChangesMap]);

  const handleSceneSelection = (scene: Scene) => {
    setSelectedScene(scene);
  };

  const updateSceneField = useCallback(
    (sceneNumber: number, fieldName: string, value: any) => {
      setLocalScenes((prevScenes) => {
        const updatedScenes = prevScenes.map((scene) => {
          if (scene.scene_number === sceneNumber) {
            return {
              ...scene,
              [fieldName]: value,
            };
          }

          return scene;
        });

        return updatedScenes;
      });

      // Update selected scene if it's the one being modified
      if (selectedScene?.scene_number === sceneNumber) {
        setSelectedScene((prev) =>
          prev ? { ...prev, [fieldName]: value } : null,
        );
      }
    },
    [selectedScene],
  );

  // Handle when a scene is successfully saved
  const handleSceneSaved = useCallback((savedScene: Scene) => {
    setCurrentStep(currentStep + 1);
    // Update the original scenes map to reflect the saved state
    setOriginalScenesMap((prev) => {
      const newMap = new Map(prev);

      newMap.set(
        savedScene.scene_number,
        JSON.parse(JSON.stringify(savedScene)),
      );

      return newMap;
    });

    // Remove this scene from changes map since it's now saved
    setSceneChangesMap((prev) => {
      const newMap = new Map(prev);

      newMap.delete(savedScene.scene_number);

      return newMap;
    });
  }, []);

  const handleNavigation = (path: string) => {
    if (hasAnyUnsavedChanges) {
      const confirmLeave = window.confirm(
        "You have unsaved changes. Are you sure you want to leave? All unsaved changes will be lost.",
      );

      if (confirmLeave) {
        router.push(path);
      }
    } else {
      router.push(path);
    }
  };

  return (
    <MainLayout>
      <section className="overflow-hidden">
        <div className="mx-auto mt-2 mb-8">
          <h1 className={h5({ class: "text-center text-white mb-0" })}>
            Script Manager
          </h1>
          <p className={b2({ class: "text-center text-neutral-400 mb-4" })}>
            Review and customize your Script here
          </p>
        </div>

        {error && (
          <div className="text-center text-red-500 mb-4">
            <p>{error}</p>
          </div>
        )}

        <div className="flex gap-4 h-full">
          <CardList
            id="trailer-script-step-1"
            isLoadingScript={isLoading.script || isLoading.projects}
            sceneChangesMap={sceneChangesMap}
            scenes={localScenes}
            selectedScene={selectedScene}
            setSelectedScene={handleSceneSelection}
          />
          <ScriptPreviewCard
            id="trailer-scene-step-2"
            isLoading={isLoading.script || isLoading.projects}
            originalScene={
              originalScenesMap.get(selectedScene?.scene_number || 0)
                ?.originalScene || null
            }
            otherScenesHaveChanges={otherScenesHaveChanges}
            scriptId={script?.id}
            selectedScene={selectedScene}
            selectedSceneHasChanges={selectedSceneHasChanges}
            onFieldUpdate={updateSceneField}
            onSceneSaved={handleSceneSaved}
          />
        </div>
        <div className="flex justify-end mt-4 ">
          <div className="w-1/2 flex gap-4 pl-2">
            <Tooltip
              showArrow
              color={hasAnyUnsavedChanges ? "warning" : "default"}
              content={
                <span className="text-center">
                  Save all changes or <br /> discard them
                </span>
              }
              isDisabled={
                !hasAnyUnsavedChanges && !(isLoading.script || isScriptEditing)
              }
              placement="top"
            >
              <Button
                className={b2({
                  class: "rounded-[36px] w-full h-12 py-3 border-secondary-100",
                })}
                disabled={
                  isLoading.script || isScriptEditing || hasAnyUnsavedChanges
                }
                startContent={<HiArrowLeft />}
                variant="bordered"
                onPress={() => {
                  if (!hasAnyUnsavedChanges) {
                    router.push(`/dashboard`);
                  } else {
                    handleNavigation(`/dashboard`);
                  }
                }}
              >
                Back to Dashboard
              </Button>
            </Tooltip>

            {/* Generate Characters Button with Tooltip */}
            <Tooltip
              showArrow
              color={hasAnyUnsavedChanges ? "warning" : "default"}
              content={
                <span className="text-center">
                  Save all changes or <br /> discard them
                </span>
              }
              isDisabled={
                !hasAnyUnsavedChanges && !(isLoading.script || isScriptEditing)
              }
              placement="top"
            >
              <Button
                className={b2({
                  class:
                    "rounded-[36px] w-full h-12 py-3 bg-primary-500 text-black disabled:bg-primary-800",
                })}
                disabled={
                  isLoading.script || isScriptEditing || hasAnyUnsavedChanges
                }
                id="trailer-script-step-3"
                onPress={() => {
                  if (!hasAnyUnsavedChanges) {
                    router.push(`/projects/${projectId}/character`);
                  } else {
                    handleNavigation(`/projects/${projectId}/character`);
                  }
                }}
              >
                Generate Characters
              </Button>
            </Tooltip>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
