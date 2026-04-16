import { createSelector } from "@reduxjs/toolkit";
import { useMemo, useRef, useCallback } from "react";
import Cookies from "js-cookie";

import { store, useAppDispatch, useAppSelector } from "@/store";
import { RootState } from "@/store";
import {
  createProject as createProjectAction,
  getProject as getProjectAction,
  listProjects as listProjectsAction,
  generatePoster as generatePosterAction,
  pollPosterStatus,
  stopPosterPolling,
  clearError,
  setPosterGenerationStatus,
  setCurrentProject,
  setScript,
  clearScript,
  setProgress,
  updateCharacter,
  setCharacterLoading,
  setSceneVideoGenerating,
  setScenesLoading,
  clearVideoTasksForScript,
  loadVideoTasksFromStorage,
  setIsScriptEditing,
  clearAssetsForScript,
  setStoryboard,
  clearStoryboard as clearStoryboardAction,
  clearShortfilmVideoTask,
  loadShortfilmVideoTasksFromStorage,
  setSegmentGeneration as setSegmentGenerationAction,
  setSegmentGeneration,
  setCurrentProjectData,
  selectAllScenes,
  clearStoryboard,
  loadAssetsFromStorage,
  clearErrors,
  setProjectNotFound,
  setAbortController,
  clearAbortController,
  setError,
  setVideoTask,
} from "@/store/slices/projectSlice";
import {
  getScript as getScriptAction,
  generateScript as generateScriptAction,
  optimizeScript as optimizeScriptAction,
} from "@/store/services/scriptService";
import Script from "@/models/script";
import Project, { ProjectType } from "@/models/project";
import {
  generateCharacterImage,
  uploadCharacterImage,
} from "@/store/services/characterService";
import Character from "@/models/character";
import Scene from "@/models/scene";
import {
  generateScenePrompt,
  generateVideo,
  startVideoStatusCheck,
} from "@/store/services/sceneService";
import {
  generateSceneWithAudio,
  startAudioGeneration,
} from "@/store/services/audioService";
import {
  DetailedScene,
  FilmScene,
  FramesRequest,
  generateCharacterImageForFilm as generateCharacterImageForFilmAction,
  generateCompleteShortfilmScene,
  generateSceneFrames,
  generateShortfilmVideo,
  generateShortfilmVideoPrompt,
  generateStoryboard as generateStoryboardAction,
  getScenesForSegment as getScenesForSegmentAction,
  getShortfilm,
  ShortfilmVideoRequest,
  Storyboard,
  VideoPromptRequest,
} from "@/store/services/shortfilmService";
import {
  addToQueue,
  removeFromQueue,
  clearQueue,
  setCurrentProcessingScene,
  initializeSceneStatuses,
  updateSceneStatus,
  stopSegmentGeneration,
} from "@/store/slices/filmGenerationSlice";
import { showInsufficientCreditsModal } from "@/store/slices/creditsSlice";
import projectSteps from "@/models/projectSteps";
import { isCharacterDescriptionChanged } from "@/utils/projectStorage";
import { globalAbortControllerManager } from "@/utils/abortControllerManager";
import { resetRender } from "@/store/slices/renderSlice";

// Optimized selector to prevent unnecessary re-renders
const selectProjectState = createSelector(
  [
    (state: RootState) => state.project,
    (state: RootState) => state.filmGeneration,
    selectAllScenes,
  ],
  (project, filmGeneration, allScenes) => ({
    // Project data
    projects: project.projects,
    currentProject: project.currentProject,
    currentProjectData: project.currentProjectData,
    storyboard: project.storyboard,
    allScenes,
    isMaintenanceMode: project.isMaintenanceMode,

    // Script data (single source of truth)
    isScriptEditing: project.isScriptEditing,
    isGeneratingStoryboard: project.isGeneratingStoryboard,
    script: project.script,
    characters: project.script?.characters || [],
    charactersFromStoryboard: project.storyboard?.characters || [],
    scenes: project.script?.scenes || [],

    // Loading states
    isLoading: project.isLoading,

    // Abort controllers
    abortControllers: project.abortControllers,

    // Poster generation
    isPosterGenerating: project.isPosterGenerating,
    posterGenerationStatus: project.posterGenerationStatus,

    // Errors - FIXED
    errors: project.errors,

    // Assets
    assets: project.assets,

    // Progress
    progress: project.progress,

    // Film generation state
    queueTasks: filmGeneration.queueTasks,
    sceneStatuses: filmGeneration.sceneStatuses,
    isFilmGenerating: filmGeneration.isGenerating,
    currentProcessingTask: filmGeneration.currentProcessingTask,
    currentProcessingScene: filmGeneration.currentProcessingScene,
    isWebTourActive: project.isWebTourActive,
    hasUnsavedChanges: project.hasUnsavedChanges,
    projectNotFound: project.projectNotFound,
  }),
);

export const useProject = () => {
  const dispatch = useAppDispatch();
  const projectState = useAppSelector(selectProjectState);
  const pollTimersRef = useRef<Record<string, NodeJS.Timeout>>({});

  // Polling management (keep existing implementation)
  const startPolling = useCallback(
    (projectId: string, taskId: string) => {
      const POLL_INTERVAL = 10000;
      const MAX_ATTEMPTS = 180;
      let attempts = 0;
      const token = Cookies.get("token");

      if (!token) {
        console.error("No token found for polling");

        return;
      }

      const poll = async () => {
        attempts++;

        try {
          const result = await dispatch(
            pollPosterStatus({ projectId, taskId, token }),
          );

          if (pollPosterStatus.fulfilled.match(result)) {
            const { status } = result.payload;

            if (status === "completed" || status === "failed") {
              if (pollTimersRef.current[projectId]) {
                clearTimeout(pollTimersRef.current[projectId]);
                delete pollTimersRef.current[projectId];
              }

              return;
            } else if (status === "processing" || status === "polling") {
              if (attempts < MAX_ATTEMPTS) {
                pollTimersRef.current[projectId] = setTimeout(
                  poll,
                  POLL_INTERVAL,
                );
              } else {
                dispatch(stopPosterPolling(projectId));
                dispatch(
                  setPosterGenerationStatus({ projectId, status: "failed" }),
                );
              }
            }
          } else {
            if (attempts < MAX_ATTEMPTS) {
              pollTimersRef.current[projectId] = setTimeout(
                poll,
                POLL_INTERVAL,
              );
            } else {
              dispatch(stopPosterPolling(projectId));
              dispatch(
                setPosterGenerationStatus({ projectId, status: "failed" }),
              );
            }
          }
        } catch (error) {
          console.error("Polling error:", error);
          if (attempts < MAX_ATTEMPTS) {
            pollTimersRef.current[projectId] = setTimeout(poll, POLL_INTERVAL);
          } else {
            dispatch(stopPosterPolling(projectId));
            dispatch(
              setPosterGenerationStatus({ projectId, status: "failed" }),
            );
          }
        }
      };

      pollTimersRef.current[projectId] = setTimeout(poll, POLL_INTERVAL);
    },
    [dispatch],
  );

  const cleanupPolling = useCallback(() => {
    Object.values(pollTimersRef.current).forEach((timer) => {
      if (timer) clearTimeout(timer);
    });
    pollTimersRef.current = {};
  }, []);

  const calculateProjectSteps = useCallback(
    (data: Script | Storyboard, type: ProjectType): projectSteps => {
      const isScript = type === "TRAILER";
      const scriptData = data as Script;
      const shortfilmData = data as Storyboard;

      const currentState = store.getState() as RootState;
      const currentAssets = currentState.project.assets;

      // Define steps based on project type
      const steps: Array<{
        id: string;
        name: string;
        status: "not_started" | "in_progress" | "completed";
      }> = isScript
        ? [
            { id: "script", name: "Script", status: "not_started" },
            {
              id: "character",
              name: "Character",
              status: "not_started",
            },
            { id: "scene", name: "Scene", status: "not_started" },
            { id: "audio", name: "Audio", status: "not_started" },
            { id: "export", name: "Export Video", status: "not_started" },
          ]
        : [
            { id: "script", name: "Script", status: "not_started" },
            {
              id: "storyboard",
              name: "Storyboard",
              status: "not_started",
            },
            {
              id: "character",
              name: "Character",
              status: "not_started",
            },
            { id: "scene", name: "Scene", status: "not_started" },
            { id: "export", name: "Export Video", status: "not_started" },
          ];

      // Calculate step statuses
      if (isScript) {
        // Script generation step
        if (
          scriptData.scenes &&
          scriptData.scenes.length > 0 &&
          scriptData.id
        ) {
          steps[0].status = "completed";
        }

        // Character generation step
        const characters = scriptData.characters || [];

        if (characters.length > 0) {
          const charactersWithImages = characters.filter(
            (char) => char.image_url,
          );

          if (charactersWithImages.length === characters.length) {
            const hasChanges = characters.some((character) =>
              isCharacterDescriptionChanged(
                shortfilmData.project_id,
                character.id,
              ),
            );

            if (hasChanges) {
              steps[1].status = "in_progress";
            } else {
              steps[1].status = "completed";
            }
          } else if (charactersWithImages.length > 0) {
            steps[1].status = "in_progress";
          }
        }

        // Scene generation step
        const scenes = scriptData.scenes || [];

        if (scenes.length > 0) {
          const scenesWithVideos = scenes.filter((scene) => scene.video_url);

          if (scenesWithVideos.length === scenes.length) {
            steps[2].status = "completed";
          } else if (scenesWithVideos.length > 0) {
            steps[2].status = "in_progress";
          }
        }

        // Audio generation step
        if (scenes.length > 0) {
          const scenesWithAudio = scenes.filter(
            (scene) => currentAssets.voiceoverUrls[scene.id],
          );

          if (scenesWithAudio.length === scenes.length) {
            steps[3].status = "completed";
          } else if (scenesWithAudio.length > 0) {
            steps[3].status = "completed";
          }
        }

        // Export video step

        const projectKey = `finalVideoUrl_${scriptData?.id || "unknown"}`;

        if (localStorage.getItem(projectKey)) {
          steps[4].status = "completed";
          if (steps[3].status === "not_started") {
            steps[3].status = "completed";
          }
        }
      } else {
        // Shortfilm steps

        if (shortfilmData.id && shortfilmData.title) {
          steps[0].status = "completed";
        }

        if (
          shortfilmData.segments &&
          shortfilmData.segments.length > 0 &&
          shortfilmData.id
        ) {
          const hasAllSegmentScenes = shortfilmData.segments.every(
            (segment) => segment.scenes && segment.scenes.length > 0,
          );

          if (hasAllSegmentScenes) {
            steps[1].status = "completed";
          } else {
            const hasAnyScenes = shortfilmData.segments.some(
              (segment) => segment.scenes && segment.scenes.length > 0,
            );

            if (hasAnyScenes) {
              steps[1].status = "in_progress";
            }
          }
        }

        // Character generation step
        const characters = shortfilmData.characters;

        if (characters.length > 0) {
          const charactersWithImages = characters.filter(
            (char) => char.image_url,
          );

          if (charactersWithImages.length === characters.length) {
            const hasChanges = characters.some((character) =>
              isCharacterDescriptionChanged(
                shortfilmData.project_id,
                character.id,
              ),
            );

            if (hasChanges) {
              steps[2].status = "in_progress";
            } else {
              steps[2].status = "completed";
            }
          } else if (charactersWithImages.length > 0) {
            steps[2].status = "in_progress";
          }
        }

        // Scene generation step
        if (shortfilmData.segments && shortfilmData.segments.length > 0) {
          const allScenes = shortfilmData.segments.flatMap(
            (segment) => segment.scenes || [],
          );

          if (allScenes.length > 0) {
            const scenesWithVideos = allScenes.filter(
              (scene) => scene.video_url,
            );

            if (scenesWithVideos.length === allScenes.length) {
              steps[3].status = "completed";
            } else if (scenesWithVideos.length > 0) {
              steps[3].status = "in_progress";
            }
          }
        }

        // Export video step
        if (projectState.assets.mergedVideo) {
          steps[4].status = "completed";
        }
      }

      const completedsteps = steps.filter(
        (step) => step.status === "completed",
      ).length;

      return {
        totalsteps: steps.length,
        completedsteps,
        currentstep:
          completedsteps === steps.length ? completedsteps : completedsteps + 1,
        steps,
      };
    },
    [projectState.assets],
  );

  // NEW: Fetch project data function
  const fetchProjectData = useCallback(
    async (
      projectId: string,
    ): Promise<{
      project: Project;
      script: Script | null;
      shortfilm: Storyboard | null;
    }> => {
      if (!projectId) {
        throw new Error("Project ID is required");
      }

      try {
        // Fetch project data
        dispatch(resetRender());
        const result = await dispatch(getProjectAction(projectId));

        if (!getProjectAction.fulfilled.match(result)) {
          dispatch(setProjectNotFound(true));
          throw new Error(result.payload as string);
        }

        const projectData = result.payload;

        dispatch(setCurrentProject(projectData));

        let scriptData = null;
        let shortfilmData = null;

        if (
          projectData.project_type === "SHORTFILM" &&
          projectData.shortfilm_id
        ) {
          try {
            const shortfilmResult = await dispatch(
              getShortfilm({ shortfilmId: projectData.shortfilm_id }),
            );

            if (getShortfilm.fulfilled.match(shortfilmResult)) {
              shortfilmData = shortfilmResult.payload;
              dispatch(
                loadAssetsFromStorage({ scriptId: shortfilmData.shortfilm.id }),
              );
              dispatch(setStoryboard(shortfilmData.shortfilm));
              const currentProjectData = calculateProjectSteps(
                shortfilmData.shortfilm,
                projectData.project_type,
              );

              dispatch(setCurrentProjectData(currentProjectData));
            } else {
              console.warn(
                "Failed to fetch shortfilm:",
                shortfilmResult.payload,
              );
            }
          } catch (error) {
            console.error("Error fetching shortfilm:", error);
          }
        } else {
          if (
            projectData.project_type === "TRAILER" &&
            projectData?.trailer_id
          ) {
            const currentScript = projectState.script;
            const shouldFetchScript =
              !currentScript || currentScript.id !== projectData.trailer_id;

            if (shouldFetchScript) {
              dispatch(clearScript());

              const scriptResult = await dispatch(
                getScriptAction(projectData.trailer_id),
              );

              if (getScriptAction.fulfilled.match(scriptResult)) {
                scriptData = scriptResult.payload;
                dispatch(loadAssetsFromStorage({ scriptId: scriptData.id }));
                dispatch(setScript(scriptData));
                const currentProjectData = calculateProjectSteps(
                  scriptData,
                  projectData.project_type,
                );

                dispatch(setCurrentProjectData(currentProjectData));
              } else {
                console.warn("Failed to fetch script:", scriptResult.payload);
              }
            } else {
              scriptData = currentScript;
            }
          } else {
            dispatch(setCurrentProjectData(null));
            dispatch(clearScript());
            dispatch(clearStoryboard());
          }
        }

        return {
          project: projectData,
          script: scriptData,
          shortfilm: shortfilmData?.shortfilm,
        };
      } catch (error) {
        console.error("Failed to fetch project data:", error);
        throw error;
      }
    },
    [dispatch, projectState.script],
  );

  // Memoized actions - ENHANCED
  const actions = useMemo(
    () => ({
      fetchProjectData,

      //recalculate steps
      recalculateProjectSteps: () => {
        const currentState = store.getState() as RootState;
        const { currentProject, script, storyboard } = currentState.project;

        if (!currentProject) return;

        const projectType = currentProject.project_type;

        if (projectType === "SHORTFILM" && storyboard) {
          const currentProjectData = calculateProjectSteps(
            storyboard,
            "SHORTFILM",
          );

          dispatch(setCurrentProjectData(currentProjectData));
        } else if (projectType === "TRAILER" && script) {
          const currentProjectData = calculateProjectSteps(script, "TRAILER");

          dispatch(setCurrentProjectData(currentProjectData));
        }
      },

      // Project actions
      createProject: async ({
        name,
        projectType,
      }: {
        name: string;
        projectType: ProjectType;
      }) => {
        const result = await dispatch(
          createProjectAction({ name, projectType }),
        );

        if (createProjectAction.fulfilled.match(result)) {
          return result.payload;
        }
        throw new Error(result.payload as string);
      },

      getProject: async (id: string) => {
        const result = await dispatch(getProjectAction(id));

        if (getProjectAction.fulfilled.match(result)) {
          return result.payload;
        }
        throw new Error(result.payload as string);
      },

      listProjects: async () => {
        const result = await dispatch(listProjectsAction());

        if (listProjectsAction.rejected.match(result)) {
          throw new Error(result.payload as string);
        }

        return result.payload;
      },

      // Script actions - ADDED
      getScript: async (scriptId: string) => {
        const result = await dispatch(getScriptAction(scriptId));

        if (getScriptAction.fulfilled.match(result)) {
          if (getScriptAction.fulfilled.match(result)) {
            dispatch(loadVideoTasksFromStorage({ scriptId }));
          }

          return result.payload;
        }
        throw new Error(result.payload as string);
      },

      generateScript: async (projectId: string, prompt: string) => {
        const result = await dispatch(
          generateScriptAction({ projectId, prompt }),
        );

        if (generateScriptAction.fulfilled.match(result)) {
          return result.payload;
        }
        throw new Error(result.payload as string);
      },

      optimizeScript: async (projectId: string, prompt: string) => {
        const result = await dispatch(
          optimizeScriptAction({ projectId, prompt }),
        );

        if (optimizeScriptAction.fulfilled.match(result)) {
          return result.payload;
        }
        throw new Error(result.payload as string);
      },

      // Poster actions
      generatePoster: async (projectId: string) => {
        const result = await dispatch(generatePosterAction(projectId));

        if (generatePosterAction.fulfilled.match(result)) {
          const { taskId } = result.payload as any;

          if (taskId) {
            startPolling(projectId, taskId);
          }
        } else if (generatePosterAction.rejected.match(result)) {
          if (result.payload !== "timeout") {
            throw new Error(result.payload as string);
          }
        }
      },

      stopPosterGeneration: (projectId: string) => {
        if (pollTimersRef.current[projectId]) {
          clearTimeout(pollTimersRef.current[projectId]);
          delete pollTimersRef.current[projectId];
        }
        dispatch(stopPosterPolling(projectId));
      },

      // Utility actions
      setCurrentProject: (project: Project) => {
        dispatch(setCurrentProject(project));
      },

      setScript: (script: Script) => {
        dispatch(setScript(script));
      },

      clearScript: () => {
        dispatch(clearScript());
      },

      clearStoryboard: () => {
        dispatch(clearStoryboardAction());
      },

      clearScriptAssets: ({ scriptId }: { scriptId?: string }) => {
        if (scriptId) {
          dispatch(clearAssetsForScript({ scriptId: scriptId }));
        }
      },

      clearError: () => dispatch(clearError()),

      cleanupPolling,

      updateCharacter: (character: Character, contentType: ProjectType) => {
        dispatch(updateCharacter({ character, contentType }));
      },

      // Charater actions
      generateCharacterImage: async (
        character: Character,
        scriptId: string,
      ) => {
        const result = await dispatch(
          generateCharacterImage({ character, scriptId }),
        );

        if (generateCharacterImage.fulfilled.match(result)) {
          return result.payload;
        }
        throw new Error(result.payload as string);
      },

      generateCharacterImageForFilm: async ({
        character,
        shortfilmId,
        projectId,
      }: {
        character: Character;
        shortfilmId: string;
        projectId: string;
      }) => {
        const result = await dispatch(
          generateCharacterImageForFilmAction({
            characterType: character.character_type || character.role,
            name: character.name,
            projectId: projectId,
            shortfilmId: shortfilmId,
            character: character,
          }),
        );

        if (generateCharacterImageForFilmAction.fulfilled.match(result)) {
          return result.payload;
        }
        throw new Error(result.payload as string);
      },

      uploadCharacterImage: async (
        character: Character,
        scriptId: string,
        file: File,
        projectType: ProjectType,
      ) => {
        const result = await dispatch(
          uploadCharacterImage({ character, scriptId, file, projectType }),
        );

        if (uploadCharacterImage.fulfilled.match(result)) {
          return result.payload;
        }
        throw new Error(result.payload as string);
      },

      generateAllCharacterImages: async (
        data: Script | Storyboard,
        contentType: ProjectType,
      ) => {
        // Determine characters and ID based on content type
        const characters = data.characters;
        const dataId = data.id;

        if (!characters || characters.length === 0) {
          console.warn("No characters found to generate images for");

          return {
            total: 0,
            successful: 0,
            failed: 0,
            results: [],
          };
        }

        const results = [];

        // Set loading state for all characters
        characters.forEach((character) => {
          dispatch(
            setCharacterLoading({
              characterId: character.id,
              loading: true,
              type: contentType,
            }),
          );
        });

        for (let i = 0; i < characters.length; i++) {
          const character = characters[i];

          // Skip characters that already have images
          if (character.image_url) {
            dispatch(
              setCharacterLoading({
                characterId: character.id,
                loading: false,
              }),
            );

            results.push({
              success: true,
              character,
              skipped: true,
            });
            continue;
          }

          try {
            let result;

            if (contentType === "SHORTFILM") {
              // Use shortfilm character generation service
              result = await dispatch(
                generateCharacterImageForFilmAction({
                  characterType:
                    character.character_type || character.role || "human",
                  name: character.name,
                  projectId: (data as Storyboard).project_id,
                  shortfilmId: dataId,
                  character: character,
                }),
              );

              if (generateCharacterImageForFilmAction.fulfilled.match(result)) {
                // Update the character with the new image URL
                const updatedCharacter = {
                  ...character,
                  image_url: result.payload.image_url,
                  isLoading: false,
                };

                // Update Redux store
                dispatch(
                  updateCharacter({ character: updatedCharacter, contentType }),
                );

                results.push({ success: true, character: updatedCharacter });
              } else {
                throw new Error(result.payload as string);
              }
            } else {
              // Use script character generation service (existing logic)
              result = await dispatch(
                generateCharacterImage({
                  character,
                  scriptId: dataId,
                }),
              );

              if (generateCharacterImage.fulfilled.match(result)) {
                results.push({ success: true, character: result.payload });
              } else {
                throw new Error(result.payload as string);
              }
            }

            // Update progress
            const progress = ((i + 1) / characters.length) * 100;

            dispatch(
              setProgress({
                type: "characters",
                id: character.id,
                progress: Math.round(progress),
              }),
            );
          } catch (error) {
            // Clear loading state on error
            dispatch(
              setCharacterLoading({
                characterId: character.id,
                loading: false,
              }),
            );

            results.push({
              success: false,
              character,
              error: error instanceof Error ? error.message : "Unknown error",
            });

            console.error(
              `❌ Error generating image for ${character.name}:`,
              error,
            );
          }

          // Add delay between generations to avoid overwhelming the API
          if (i < characters.length - 1) {
            await new Promise((resolve) => setTimeout(resolve, 1000));
          }
        }

        const successCount = results.filter(
          (r) => r.success && !r.skipped,
        ).length;
        const skippedCount = results.filter((r) => r.skipped).length;
        const failureCount = results.filter((r) => !r.success).length;

        return {
          total: characters.length,
          successful: successCount,
          skipped: skippedCount,
          failed: failureCount,
          results,
        };
      },
      waitForAllScenesComplete: async (
        scenes: Scene[],
        signal?: AbortSignal,
      ) => {
        const maxWaitTime = 30 * 60 * 1000; // 30 minutes max wait
        const checkInterval = 5000; // Check every 5 seconds
        const startTime = Date.now();

        return new Promise<void>((resolve) => {
          const checkCompletion = () => {
            if (signal?.aborted) {
              resolve();

              return;
            }

            const currentState = store.getState() as RootState;
            const currentScenes = currentState.project.script?.scenes || [];

            // Check if all scenes are either completed or failed (not generating)
            const allComplete = scenes.every((scene) => {
              const currentScene = currentScenes.find((s) => s.id === scene.id);

              return (
                currentScene &&
                (currentScene.video_url || // Has video
                  !currentScene.isgeneratingVideo) // Not generating (either failed or completed)
              );
            });

            const timeElapsed = Date.now() - startTime;

            if (allComplete || timeElapsed > maxWaitTime) {
              resolve();

              return;
            }

            // Continue checking
            setTimeout(checkCompletion, checkInterval);
          };

          checkCompletion();
        });
      },

      //scene actions
      generateAllSceneVideos: async (script: Script) => {
        const scenes = script.scenes;
        const scriptId = script.id;
        const projectId = script.project_id;
        const currentState = store.getState() as RootState;
        const generationKey = currentState.project.currentProject?.id;

        if (!generationKey) {
          return;
        }
        const localAbortController = new AbortController();

        globalAbortControllerManager.set(generationKey, localAbortController);
        dispatch(setAbortController({ key: generationKey, active: true }));

        const signal = globalAbortControllerManager.get(generationKey)?.signal;

        dispatch(loadVideoTasksFromStorage({ scriptId }));

        if (!scenes || scenes.length === 0) {
          console.warn("No scenes found to generate videos for");

          return {
            total: 0,
            successful: 0,
            failed: 0,
            results: [],
          };
        }

        // Filter scenes that need videos
        const { project, credits } = store.getState() as RootState;
        const isCreditAvailable = credits.lastKnownCredits > 0;
        const scenesWithExistingTasks = scenes.filter(
          (scene) => !scene.video_url && project.videoTasks[scene.id],
        );
        const scenesNeedingVideos = scenes.filter(
          (scene: Scene) => !scene.video_url && !project.videoTasks[scene.id],
        );

        if (scenesWithExistingTasks.length > 0) {
          scenesWithExistingTasks.forEach((scene) => {
            const taskId = project.videoTasks[scene.id];

            dispatch(
              setSceneVideoGenerating({ sceneId: scene.id, generating: true }),
            );

            dispatch(
              setProgress({
                type: "scenes",
                id: scene.id,
                progress: project.progress.scenes[scene.id] || 10,
              }),
            );

            dispatch(
              startVideoStatusCheck({
                taskId,
                sceneNumber: scene.scene_number,
                projectId,
                sceneId: scene.id,
                signal,
              }),
            );
          });
        }

        if (scenesNeedingVideos.length === 0) {
          return {
            total: 0,
            successful: 0,
            failed: 0,
            results: [],
          };
        }

        dispatch(setScenesLoading(true));

        const results: Array<{
          success: boolean;
          scene: Scene;
          taskId?: string;
          error?: string;
          skipped?: boolean;
        }> = [];

        if (!isCreditAvailable) {
          globalAbortControllerManager.abort(generationKey);
          dispatch(
            showInsufficientCreditsModal({
              taskType: "scene generation",
            }),
          );
          actions.stopAllSceneGeneration();

          return;
        }

        // Set loading state for all scenes that need videos
        scenesNeedingVideos.forEach((scene) => {
          dispatch(
            setSceneVideoGenerating({ sceneId: scene.id, generating: true }),
          );
          //in queue of progress is undefined
        });

        try {
          for (const scene of scenesNeedingVideos) {
            const { credits } = store.getState() as RootState;

            const isCreditAvailable = credits.lastKnownCredits > 0;

            if (!isCreditAvailable) {
              globalAbortControllerManager.abort(generationKey);
              dispatch(
                showInsufficientCreditsModal({
                  taskType: "scene generation",
                }),
              );
              actions.stopAllSceneGeneration();

              return;
            }
            if (signal?.aborted) {
              break;
            }

            dispatch(
              setProgress({
                type: "scenes",
                id: scene.id,
                progress: 1,
              }),
            );

            // start frames and prompt
            const promptResult = await dispatch(
              generateScenePrompt({
                scriptId: script.id,
                projectId: script.project_id,
                scene,
                signal,
              }),
            );

            //generate video
            if (generateScenePrompt.fulfilled.match(promptResult)) {
              const { prompt, subject_reference } = promptResult.payload;

              const videoResult = await dispatch(
                generateVideo({
                  prompt,
                  scriptId: script.id,
                  sceneNumber: scene.scene_number,
                  subjectReference: subject_reference,
                  sceneId: scene.id,
                  signal,
                }),
              );

              if (generateVideo.fulfilled.match(videoResult)) {
                const { task_id, status } = videoResult.payload;

                if (signal?.aborted) {
                  throw new Error("Operation was cancelled");
                }
                dispatch(
                  setProgress({
                    type: "scenes",
                    id: scene.id,
                    progress: 5,
                  }),
                );

                results.push({
                  success: true,
                  scene: scene,
                  taskId: task_id,
                });

                if (task_id) {
                  dispatch(
                    setVideoTask({
                      sceneId: scene.id,
                      taskId: task_id,
                    }),
                  );

                  // Start polling immediately (no delay)
                  dispatch(
                    startVideoStatusCheck({
                      taskId: task_id,
                      sceneNumber: scene.scene_number,
                      projectId,
                      sceneId: scene.id,
                      signal,
                    }),
                  );
                }
              } else {
                // Clear loading state for failed video generation
                dispatch(
                  setSceneVideoGenerating({
                    sceneId: scene.id,
                    generating: false,
                  }),
                );

                dispatch(
                  setError({
                    type: "scenes",
                    id: scene.id,
                    error: `Failed to start video generation: ${videoResult.payload}`,
                  }),
                );

                results.push({
                  success: false,
                  scene: scene,
                  error: videoResult.payload as string,
                });
              }
              await new Promise((resolve) => setTimeout(resolve, 30000));
            }
          }
        } catch (error) {
          console.error("❌ Error in video generation process:", error);

          // Clear loading states for all scenes on general error
          scenesNeedingVideos.forEach((scene) => {
            dispatch(
              setSceneVideoGenerating({ sceneId: scene.id, generating: false }),
            );
          });
          dispatch(setScenesLoading(false));

          throw error;
        } finally {
          dispatch(setScenesLoading(false));

          globalAbortControllerManager.cleanup(generationKey);
          dispatch(clearAbortController({ key: generationKey }));

          if (!signal?.aborted) {
            dispatch(clearVideoTasksForScript({ scriptId }));
          }
        }

        // Calculate final statistics
        const successCount = results.filter(
          (r) => r.success && !r.skipped,
        ).length;
        const skippedCount = results.filter((r) => r.skipped).length;
        const failureCount = results.filter((r) => !r.success).length;

        return {
          total: scenesNeedingVideos.length,
          successful: successCount,
          skipped: skippedCount,
          failed: failureCount,
          results,
        };
      },

      stopAllSceneGeneration: () => {
        const currentState = store.getState() as RootState;
        const scenes = currentState.project.script?.scenes || [];
        const generationKey = currentState.project.currentProject?.id;

        if (generationKey) {
          const success = globalAbortControllerManager.abort(generationKey);

          if (success) {
            dispatch(clearAbortController({ key: generationKey }));
          }
        }

        // Reset all scene generation states to default
        scenes.forEach((scene) => {
          // Only reset scenes that are currently generating or in progress
          if (scene.isgeneratingVideo) {
            dispatch(
              setSceneVideoGenerating({
                sceneId: scene.id,
                generating: false,
              }),
            );
          }

          // Reset progress for scenes that don't have videos
          if (!scene.video_url) {
            dispatch(
              setProgress({
                type: "scenes",
                id: scene.id,
                progress: 0,
              }),
            );
          }

          // Clear any existing errors (but don't set new ones)
          if (currentState.project.errors.scenes[scene.id]) {
            dispatch(clearErrors({ type: "scenes", id: scene.id }));
          }
        });

        // Set overall scenes loading to false
        dispatch(setScenesLoading(false));
      },

      // Regenerate scene
      regenrateScene: async (script: Script, scene: Scene) => {
        try {
          dispatch(
            setSceneVideoGenerating({ sceneId: scene.id, generating: true }),
          );

          dispatch(
            setProgress({
              type: "scenes",
              id: scene.id,
              progress: 1,
            }),
          );

          // Generate scene prompt
          const promptResult = await dispatch(
            generateScenePrompt({
              scriptId: script.id,
              projectId: script.project_id,
              scene,
            }),
          );

          if (!generateScenePrompt.fulfilled.match(promptResult)) {
            dispatch(
              setSceneVideoGenerating({
                sceneId: scene.id,
                generating: false,
              }),
            );

            throw new Error(
              `Failed to generate prompt: ${promptResult.payload}`,
            );
          }

          const { prompt, subject_reference } = promptResult.payload;

          // Generate video
          const videoResult = await dispatch(
            generateVideo({
              prompt,
              scriptId: script.id,
              sceneNumber: scene.scene_number,
              subjectReference: subject_reference,
              sceneId: scene.id,
            }),
          );

          if (!generateVideo.fulfilled.match(videoResult)) {
            dispatch(
              setSceneVideoGenerating({
                sceneId: scene.id,
                generating: false,
              }),
            );

            throw new Error(
              `Failed to start video generation: ${videoResult.payload}`,
            );
          }

          const { task_id } = videoResult.payload;

          dispatch(
            setProgress({
              type: "scenes",
              id: scene.id,
              progress: 5,
            }),
          );

          if (task_id) {
            dispatch(
              startVideoStatusCheck({
                taskId: task_id,
                sceneNumber: scene.scene_number,
                projectId: script.project_id,
                sceneId: scene.id,
              }),
            );
          }

          return {
            success: true,
            scene,
            taskId: task_id,
          };
        } catch (error) {
          dispatch(
            setSceneVideoGenerating({
              sceneId: scene.id,
              generating: false,
            }),
          );

          dispatch(
            setProgress({
              type: "scenes",
              id: scene.id,
              progress: 0,
            }),
          );

          throw error;
        }
      },

      // Audio Actions
      generateAllAudio: async (script: Script) => {
        dispatch(startAudioGeneration({ script }));
      },

      generateAudio: async (script: Script, scene: Scene) => {
        dispatch(generateSceneWithAudio({ scriptId: script.id, scene }));
      },

      EditScript: (isEditing: boolean) => {
        dispatch(setIsScriptEditing(isEditing));
      },

      //short film actions
      generateStoryboard: async (
        duration: number,
        project_id: string,
        script: string,
      ) => {
        const result = await dispatch(
          generateStoryboardAction({ duration, project_id, script }),
        );

        if (generateStoryboardAction.fulfilled.match(result)) {
          return result.payload;
        }
        throw new Error(result.payload as string);
      },

      getScenesForSegment: async (project_id: string, shortfilm_id: string) => {
        const result = await dispatch(
          getScenesForSegmentAction({ project_id, shortfilm_id }),
        );

        if (getScenesForSegmentAction.fulfilled.match(result)) {
          return result.payload;
        }
        throw new Error(result.payload as string);
      },

      generateDetailedSegmentScenes: async (
        project_id: string,
        shortfilm_id: string,
      ) => {
        const result = await dispatch(
          getScenesForSegmentAction({ project_id, shortfilm_id }),
        );

        if (getScenesForSegmentAction.fulfilled.match(result)) {
          return result.payload;
        }
        throw new Error(result.payload as string);
      },

      // Shortfilm scene generation actions

      generateShortfilmSceneFrames: async (
        framesData: FramesRequest & { scene: FilmScene },
      ) => {
        const result = await dispatch(generateSceneFrames(framesData));

        if (generateSceneFrames.fulfilled.match(result)) {
          return result.payload;
        }
        throw new Error(result.payload as string);
      },

      generateShortfilmVideoPrompt: async (promptData: VideoPromptRequest) => {
        const result = await dispatch(generateShortfilmVideoPrompt(promptData));

        if (generateShortfilmVideoPrompt.fulfilled.match(result)) {
          return result.payload;
        }
        throw new Error(result.payload as string);
      },

      generateShortfilmVideo: async (videoData: ShortfilmVideoRequest) => {
        const result = await dispatch(generateShortfilmVideo(videoData));

        if (generateShortfilmVideo.fulfilled.match(result)) {
          return result.payload;
        }
        throw new Error(result.payload as string);
      },

      generateCompleteShortfilmScene: async (sceneData: {
        shortfilm_id: string;
        segment_name: string;
        scene: FilmScene;
        setting_description: string;
        character_name: string;
        character_image_url: string;
      }) => {
        const result = await dispatch(
          generateCompleteShortfilmScene(sceneData),
        );

        if (generateCompleteShortfilmScene.fulfilled.match(result)) {
          return result.payload;
        }
        throw new Error(result.payload as string);
      },

      // Batch generate all scenes in a segment
      generateAllScenesInSegment: async ({
        shortfilm_id,
        segment_name,
        scenes,
      }: {
        shortfilm_id: string;
        segment_name: string;
        scenes: DetailedScene[];
      }) => {
        // Create a new AbortController for this generation session

        const generationKey = segment_name;

        if (!generationKey) {
          return;
        }
        const localAbortController = new AbortController();

        globalAbortControllerManager.set(generationKey, localAbortController);
        dispatch(setAbortController({ key: generationKey, active: true }));

        const signal = globalAbortControllerManager.get(generationKey)?.signal;

        const results: Array<{
          scene_number: number;
          success: boolean;
          data?: any;
          error?: string;
        }> = [];

        dispatch(
          loadShortfilmVideoTasksFromStorage({ shortfilmId: shortfilm_id }),
        );

        // Helper function to check if generation should stop
        const shouldStopGeneration = () => {
          const currentState = store.getState() as RootState;
          const currentTask = currentState.filmGeneration.queueTasks.find(
            (task) => task.segmentName === segment_name,
          );

          return (
            !currentTask || currentTask.status === "stopped" || signal?.aborted
          );
        };

        // Helper function to stop generation and clean up
        const stopGenerationAndCleanup = (reason: string) => {
          // Abort any ongoing requests
          globalAbortControllerManager.abort(generationKey);

          // Stop the segment generation
          dispatch(stopSegmentGeneration(segment_name));

          // Find and remove the task from queue
          const currentState = store.getState() as RootState;
          const task = currentState.filmGeneration.queueTasks.find(
            (t) => t.segmentName === segment_name,
          );

          if (task) {
            dispatch(removeFromQueue(task.id));
          }

          // Set segment generation to false
          dispatch(setSegmentGeneration(false));

          // Clear current processing scene
          dispatch(setCurrentProcessingScene(null));
        };

        const waitForSceneCompletion = async (
          sceneId: string,
          maxWaitTime = 5 * 60 * 1000,
        ) => {
          const startTime = Date.now();
          const checkInterval = 2000; // Check every 2 seconds

          return new Promise<{ completed: boolean; videoUrl?: string }>(
            (resolve) => {
              const checkCompletion = () => {
                if (shouldStopGeneration()) {
                  resolve({ completed: false });

                  return;
                }

                const currentState = store.getState() as RootState;
                const storyboard = currentState.project.storyboard;

                // Find the scene in the storyboard
                const existingScene = storyboard?.segments
                  ?.find((seg) => seg.name === segment_name)
                  ?.scenes?.find((s) => s.id === sceneId);

                // Check if scene has video URL (completed)
                if (existingScene?.video_url) {
                  resolve({
                    completed: true,
                    videoUrl: existingScene.video_url,
                  });

                  return;
                }

                // Check if scene status indicates failure
                const sceneStatus =
                  currentState.filmGeneration.sceneStatuses[sceneId];

                if (sceneStatus?.status === "failed") {
                  resolve({ completed: false });

                  return;
                }

                // Check timeout
                const timeElapsed = Date.now() - startTime;

                if (timeElapsed > maxWaitTime) {
                  resolve({ completed: false });

                  return;
                }

                // Continue checking
                setTimeout(checkCompletion, checkInterval);
              };

              checkCompletion();
            },
          );
        };

        try {
          for (let i = 0; i < scenes.length; i++) {
            // Check if generation should be stopped - BEFORE processing each scene
            if (shouldStopGeneration()) {
              break;
            }
            if (signal?.aborted) {
              break;
            }

            const currentState = store.getState() as RootState;
            const isCreditAvailable = currentState.credits.lastKnownCredits > 0;

            if (!isCreditAvailable) {
              dispatch(
                showInsufficientCreditsModal({ taskType: "scene_generation" }),
              );
              stopGenerationAndCleanup("Insufficient credits");
              break;
            }

            const scene = scenes[i];
            const sceneKey = scene.id;
            const sceneId = scene.id;

            // Update current processing scene
            dispatch(setCurrentProcessingScene(sceneKey));

            // Check if scene already has a video URL
            const storyboard = currentState.project.storyboard;
            const existingScene = storyboard?.segments
              ?.find((seg) => seg.name === segment_name)
              ?.scenes?.find((s) => s.scene_number === scene.scene_number);

            const hasExistingVideo = existingScene?.video_url;
            const existingTasks =
              currentState.filmGeneration.sceneStatuses[sceneId];
            const hasExistingTask = existingTasks?.status === "processing";

            // Skip if video already exists or task is already running
            // If scene already has video, mark as completed and continue
            if (hasExistingVideo) {
              results.push({
                scene_number: scene.scene_number,
                success: true,
              });

              dispatch(
                updateSceneStatus({
                  sceneKey,
                  status: {
                    sceneNumber: scene.scene_number,
                    status: "completed",
                    progress: 100,
                    sceneTitle: scene.title,
                    segmentName: segment_name,
                  },
                }),
              );

              continue;
            }

            // If scene is already in processing, wait for it to complete
            if (hasExistingTask) {
              dispatch(
                updateSceneStatus({
                  sceneKey,
                  status: {
                    sceneNumber: scene.scene_number,
                    status: "processing",
                    progress: 50,
                    sceneTitle: scene.title,
                    segmentName: segment_name,
                  },
                }),
              );

              // Wait for the scene to complete
              const { completed, videoUrl } =
                await waitForSceneCompletion(sceneId);

              if (completed && videoUrl) {
                results.push({
                  scene_number: scene.scene_number,
                  success: true,
                });

                dispatch(
                  updateSceneStatus({
                    sceneKey,
                    status: {
                      sceneNumber: scene.scene_number,
                      status: "completed",
                      progress: 100,
                      sceneTitle: scene.title,
                      segmentName: segment_name,
                    },
                  }),
                );
              } else {
                // Scene failed or timed out
                const errorMessage = "Scene generation failed or timed out";

                results.push({
                  scene_number: scene.scene_number,
                  success: false,
                  error: errorMessage,
                });

                dispatch(
                  updateSceneStatus({
                    sceneKey,
                    status: {
                      status: "failed",
                      error: errorMessage,
                    },
                  }),
                );

                // Stop generation on failure
                stopGenerationAndCleanup(
                  `Scene ${scene.scene_number} failed: ${errorMessage}`,
                );
                break;
              }

              continue;
            }

            try {
              // Check again before starting scene processing
              if (shouldStopGeneration()) {
                break;
              }

              // Update scene status to processing
              dispatch(
                updateSceneStatus({
                  sceneKey,
                  status: {
                    sceneNumber: scene.scene_number,
                    status: "processing",
                    progress: (i / scenes.length) * 100,
                    sceneTitle: scene.title,
                    segmentName: segment_name,
                  },
                }),
              );

              const characterId = scene.character.id;
              const characterFromStoryboard = scene.character;

              if (!characterFromStoryboard) {
                const errorMessage = `Character with ID ${characterId} not found in storyboard`;

                results.push({
                  scene_number: scene.scene_number,
                  success: false,
                  error: errorMessage,
                });

                dispatch(
                  updateSceneStatus({
                    sceneKey,
                    status: {
                      status: "failed",
                      error: errorMessage,
                    },
                  }),
                );

                // Stop generation on character not found error
                stopGenerationAndCleanup(
                  `Character not found: ${errorMessage}`,
                );
                break;
              }

              // Check one more time before the actual API call
              if (shouldStopGeneration()) {
                dispatch(
                  updateSceneStatus({
                    sceneKey,
                    status: {
                      status: "pending",
                      progress: 0,
                    },
                  }),
                );
                break;
              }

              const result = await dispatch(
                generateCompleteShortfilmScene({
                  shortfilm_id,
                  segment_name,
                  scene,
                  signal: signal, // Pass abort signal
                }),
              );

              // Check if the request was cancelled
              if (result.payload === "cancelled") {
                dispatch(
                  updateSceneStatus({
                    sceneKey,
                    status: {
                      status: "pending",
                      progress: 0,
                      error: undefined,
                    },
                  }),
                );
                break;
              }

              if (generateCompleteShortfilmScene.fulfilled.match(result)) {
                results.push({
                  scene_number: scene.scene_number,
                  success: true,
                  data: result.payload,
                });

                if (result.payload.video_task.url) {
                  dispatch(
                    updateSceneStatus({
                      sceneKey,
                      status: {
                        status: "completed",
                        progress: 100,
                      },
                    }),
                  );
                }
              } else {
                // Scene generation failed - stop the entire process
                const errorMessage = result.payload as string;

                results.push({
                  scene_number: scene.scene_number,
                  success: false,
                  error: errorMessage,
                });

                dispatch(
                  updateSceneStatus({
                    sceneKey,
                    status: {
                      status: "failed",
                      error: errorMessage,
                    },
                  }),
                );

                // Stop generation on scene failure
                stopGenerationAndCleanup(
                  `Scene ${scene.scene_number} failed: ${errorMessage}`,
                );
                break;
              }

              // Add delay between scenes but check for stop during delay
              if (i < scenes.length - 1) {
                const { completed, videoUrl } =
                  await waitForSceneCompletion(sceneId);

                if (!completed && !videoUrl) {
                  results.push({
                    scene_number: scene.scene_number,
                    success: false,
                    error: "Scene not completed",
                  });

                  dispatch(
                    updateSceneStatus({
                      sceneKey,
                      status: {
                        status: "failed",
                        error: "Scene not completed",
                      },
                    }),
                  );

                  // Stop generation on failure
                  stopGenerationAndCleanup(
                    `Scene ${scene.scene_number} failed: Scene not completed`,
                  );
                  break;
                }

                // If stopped during delay, exit the main loop
                if (shouldStopGeneration()) {
                  break;
                }
              }
            } catch (error) {
              const errorMessage =
                error instanceof Error ? error.message : "Unknown error";

              results.push({
                scene_number: scene.scene_number,
                success: false,
                error: errorMessage,
              });

              dispatch(
                updateSceneStatus({
                  sceneKey,
                  status: {
                    status: "failed",
                    error: errorMessage,
                  },
                }),
              );

              // Stop generation on any error
              stopGenerationAndCleanup(
                `Scene ${scene.scene_number} error: ${errorMessage}`,
              );
              break; // Exit the loop immediately on any error
            }
          }
        } catch (error) {
          // Handle any unexpected errors
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Unexpected error occurred";

          console.error(
            "Unexpected error in generateAllScenesInSegment:",
            error,
          );

          stopGenerationAndCleanup(`Unexpected error: ${errorMessage}`);

          throw error;
        } finally {
          // Always clear current processing scene
          dispatch(setCurrentProcessingScene(null));
        }

        return {
          total: scenes.length,
          successful: results.filter((r) => r.success).length,
          failed: results.filter((r) => !r.success).length,
          results,
        };
      },

      // Add shortfilm video management actions not used as of now
      // startShortfilmVideoPolling: (
      //   taskId: string,
      //   sceneId: string,
      //   segmentName: string,
      //   sceneNumber: number,
      // ) => {
      //   dispatch(
      //     startShortfilmVideoStatusCheck({
      //       taskId,
      //       sceneId,
      //       segmentName,
      //       sceneNumber,
      //     }),
      //   );
      // },

      clearShortfilmVideoTask: (sceneId: string) => {
        dispatch(clearShortfilmVideoTask({ sceneId }));
      },

      loadShortfilmVideoTasks: (shortfilmId: string) => {
        dispatch(loadShortfilmVideoTasksFromStorage({ shortfilmId }));
      },

      setSegmentGeneration: (isContinue: boolean) => {
        dispatch(setSegmentGenerationAction(isContinue));
      },

      // Add new actions for queue management
      addSegmentToQueue: (data: {
        segmentName: string;
        shortfilmId: string;
        scenes: DetailedScene[];
        // characters: any[];
      }) => {
        dispatch(addToQueue(data));
      },

      removeSegmentFromQueue: (taskId: string) => {
        dispatch(removeFromQueue(taskId));
      },

      stopSegmentGeneration: (segmentName: string) => {
        // Abort the specific segment's generation
        const shortfilm_id = store.getState().project.currentProject?.id;

        if (!shortfilm_id) return;
        const generationKey = segmentName;
        const success = globalAbortControllerManager.abort(generationKey);

        if (success) {
          dispatch(clearAbortController({ key: generationKey }));
        }

        // Set flag to indicate generation should stop
        dispatch(setSegmentGeneration(false));
      },

      clearGenerationQueue: () => {
        dispatch(clearQueue());
      },

      initializeSceneStatuses: (statuses: Record<string, any>) => {
        dispatch(initializeSceneStatuses(statuses));
      },

      updateSceneStatus: (sceneKey: string, status: any) => {
        dispatch(updateSceneStatus({ sceneKey, status }));
      },
    }),
    [dispatch, startPolling, cleanupPolling],
  );

  return useMemo(
    () => ({
      ...projectState,
      ...actions,
    }),
    [projectState, actions],
  );
};
