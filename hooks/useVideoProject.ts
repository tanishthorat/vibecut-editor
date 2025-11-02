import type { VideoProject } from "@/utils/videoProjectStorage";

import { useCallback, useEffect } from "react";

import { useAppDispatch, useAppSelector } from "@/store";
import {
  setProjects,
  setActiveProject,
  createNewUntitledProject,
  createNewProjectWithName,
  updateActiveProject,
  renameProject,
  deleteProject,
  updateProjectThumbnail,
  setLoading,
  setError,
} from "@/store/slices/videoProjectSlice";
import {
  getAllVideoProjects,
  saveVideoProject,
  deleteVideoProject as deleteProjectUtil,
  setActiveVideoProject,
  getActiveVideoProject,
  renameVideoProject,
  updateProjectThumbnail as updateThumbnailUtil,
  getVideoProject,
} from "@/utils/videoProjectStorage";
import { resetEditingState } from "@/store/slices/editingSlice";

export const useVideoProject = () => {
  const dispatch = useAppDispatch();
  const { projects, activeProject, isLoading, error } = useAppSelector(
    (state) => state.videoProject,
  );

  // Load projects on mount
  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = useCallback(() => {
    try {
      dispatch(setLoading(true));
      const allProjects = getAllVideoProjects();

      dispatch(setProjects(allProjects));

      // Load active project if exists
      const active = getActiveVideoProject();

      if (active) {
        dispatch(setActiveProject(active));
      }
    } catch (err) {
      dispatch(
        setError(
          err instanceof Error ? err.message : "Failed to load projects",
        ),
      );
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const createNewProject = useCallback(async () => {
    try {
      dispatch(setLoading(true));
      // Reset editing state before creating new project
      dispatch(resetEditingState());
      dispatch(createNewUntitledProject());

      // Persist to localStorage
      const projects = getAllVideoProjects();
      const newProject = projects[projects.length - 1];

      saveVideoProject(newProject);
      setActiveVideoProject(newProject.id);

      return newProject;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create project";

      dispatch(setError(message));
      throw err;
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const createProjectWithName = useCallback(
    async (name?: string) => {
      try {
        dispatch(setLoading(true));
        // Reset editing state before creating new project
        dispatch(resetEditingState());
        dispatch(createNewProjectWithName(name));

        // Persist to localStorage
        const projects = getAllVideoProjects();
        const newProject = projects[projects.length - 1];

        saveVideoProject(newProject);
        setActiveVideoProject(newProject.id);

        return newProject;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to create project";

        dispatch(setError(message));
        throw err;
      } finally {
        dispatch(setLoading(false));
      }
    },
    [dispatch],
  );

  const openProject = useCallback(
    async (projectId: string) => {
      try {
        dispatch(setLoading(true));
        const project = getVideoProject(projectId);

        if (!project) {
          throw new Error("Project not found");
        }

        dispatch(setActiveProject(project));
        setActiveVideoProject(projectId);

        return project;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to open project";

        dispatch(setError(message));
        throw err;
      } finally {
        dispatch(setLoading(false));
      }
    },
    [dispatch],
  );

  const saveProject = useCallback(
    async (updates?: Partial<VideoProject>) => {
      if (!activeProject) {
        throw new Error("No active project");
      }

      try {
        dispatch(setLoading(true));
        const updated = {
          ...activeProject,
          ...updates,
          updatedAt: Date.now(),
        };

        dispatch(updateActiveProject(updated));
        const success = saveVideoProject(updated);

        if (!success) {
          throw new Error("Failed to save project");
        }

        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to save project";

        dispatch(setError(message));
        throw err;
      } finally {
        dispatch(setLoading(false));
      }
    },
    [activeProject, dispatch],
  );

  const renameCurrentProject = useCallback(
    async (newName: string) => {
      if (!activeProject) {
        throw new Error("No active project");
      }

      try {
        dispatch(setLoading(true));
        const success = renameVideoProject(activeProject.id, newName);

        if (!success) {
          throw new Error("Failed to rename project");
        }

        dispatch(renameProject({ projectId: activeProject.id, name: newName }));

        return {
          ...activeProject,
          name: newName,
          isUntitled: false,
        };
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to rename project";

        dispatch(setError(message));
        throw err;
      } finally {
        dispatch(setLoading(false));
      }
    },
    [activeProject, dispatch],
  );

  const deleteCurrentProject = useCallback(async () => {
    if (!activeProject) {
      throw new Error("No active project");
    }

    try {
      dispatch(setLoading(true));
      const success = deleteProjectUtil(activeProject.id);

      if (!success) {
        throw new Error("Failed to delete project");
      }

      dispatch(deleteProject(activeProject.id));
      loadProjects();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete project";

      dispatch(setError(message));
      throw err;
    } finally {
      dispatch(setLoading(false));
    }
  }, [activeProject, dispatch, loadProjects]);

  const deleteProject_ = useCallback(
    async (projectId: string) => {
      try {
        dispatch(setLoading(true));
        const success = deleteProjectUtil(projectId);

        if (!success) {
          throw new Error("Failed to delete project");
        }

        dispatch(deleteProject(projectId));
        loadProjects();
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to delete project";

        dispatch(setError(message));
        throw err;
      } finally {
        dispatch(setLoading(false));
      }
    },
    [dispatch, loadProjects],
  );

  const updateThumbnail = useCallback(
    async (thumbnail: string) => {
      if (!activeProject) {
        throw new Error("No active project");
      }

      try {
        const success = updateThumbnailUtil(activeProject.id, thumbnail);

        if (!success) {
          throw new Error("Failed to update thumbnail");
        }

        dispatch(
          updateProjectThumbnail({
            projectId: activeProject.id,
            thumbnail,
          }),
        );
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to update thumbnail";

        dispatch(setError(message));
        throw err;
      }
    },
    [activeProject, dispatch],
  );

  return {
    projects,
    activeProject,
    isLoading,
    error,
    loadProjects,
    createNewProject,
    createProjectWithName,
    openProject,
    saveProject,
    renameCurrentProject,
    deleteCurrentProject,
    deleteProject: deleteProject_,
    updateThumbnail,
  };
};
