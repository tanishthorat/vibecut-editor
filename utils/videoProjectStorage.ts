import { v4 as uuidv4 } from "uuid";

export interface VideoProject {
  id: string;
  name: string;
  description?: string;
  createdAt: number;
  updatedAt: number;
  thumbnail?: string;
  duration?: number;
  isUntitled: boolean;
  projectData?: {
    tracks: any[];
    canvasProperties: any;
    compositionDurationInFrames: number;
    outputSettings?: any;
  };
}

const STORAGE_KEY = "ascension_studio_video_projects";
const ACTIVE_PROJECT_KEY = "ascension_studio_active_video_project";

const isBrowser = typeof window !== "undefined";

/**
 * Create a new untitled video project
 */
export const createUntitledProject = (): VideoProject => {
  const projectId = uuidv4();
  const now = Date.now();

  const project: VideoProject = {
    id: projectId,
    name: "Untitled Project",
    description: "",
    createdAt: now,
    updatedAt: now,
    isUntitled: true,
    projectData: {
      tracks: [],
      canvasProperties: {},
      compositionDurationInFrames: 0,
    },
  };

  return project;
};

/**
 * Create a new video project with a custom name
 */
export const createProjectWithName = (name?: string): VideoProject => {
  const projectId = uuidv4();
  const now = Date.now();
  const projectName = name?.trim() || "Untitled Project";

  const project: VideoProject = {
    id: projectId,
    name: projectName,
    description: "",
    createdAt: now,
    updatedAt: now,
    isUntitled: !name?.trim(), // Only untitled if no name provided
    projectData: {
      tracks: [],
      canvasProperties: {},
      compositionDurationInFrames: 0,
    },
  };

  return project;
};

/**
 * Get all video projects from localStorage
 */
export const getAllVideoProjects = (): VideoProject[] => {
  if (!isBrowser) return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Failed to load video projects:", error);

    return [];
  }
};

/**
 * Get a specific video project by ID
 */
export const getVideoProject = (projectId: string): VideoProject | null => {
  if (!isBrowser) return null;

  try {
    const projects = getAllVideoProjects();

    return projects.find((p) => p.id === projectId) || null;
  } catch (error) {
    console.error("Failed to get video project:", error);

    return null;
  }
};

/**
 * Save or update a video project
 */
export const saveVideoProject = (project: VideoProject): boolean => {
  if (!isBrowser) return false;

  try {
    const projects = getAllVideoProjects();
    const existingIndex = projects.findIndex((p) => p.id === project.id);

    if (existingIndex >= 0) {
      projects[existingIndex] = {
        ...projects[existingIndex],
        ...project,
        updatedAt: Date.now(),
      };
    } else {
      projects.push({
        ...project,
        updatedAt: Date.now(),
      });
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));

    return true;
  } catch (error) {
    console.error("Failed to save video project:", error);

    return false;
  }
};

/**
 * Delete a video project
 */
export const deleteVideoProject = (projectId: string): boolean => {
  if (!isBrowser) return false;

  try {
    const projects = getAllVideoProjects();
    const filtered = projects.filter((p) => p.id !== projectId);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));

    // If deleted project was active, clear it
    const activeId = localStorage.getItem(ACTIVE_PROJECT_KEY);

    if (activeId === projectId) {
      localStorage.removeItem(ACTIVE_PROJECT_KEY);
    }

    return true;
  } catch (error) {
    console.error("Failed to delete video project:", error);

    return false;
  }
};

/**
 * Set the active video project
 */
export const setActiveVideoProject = (projectId: string): boolean => {
  if (!isBrowser) return false;

  try {
    const project = getVideoProject(projectId);

    if (!project) {
      console.warn(`Project ${projectId} not found`);

      return false;
    }

    localStorage.setItem(ACTIVE_PROJECT_KEY, projectId);

    return true;
  } catch (error) {
    console.error("Failed to set active video project:", error);

    return false;
  }
};

/**
 * Get the currently active video project
 */
export const getActiveVideoProject = (): VideoProject | null => {
  if (!isBrowser) return null;

  try {
    const projectId = localStorage.getItem(ACTIVE_PROJECT_KEY);

    if (!projectId) return null;

    return getVideoProject(projectId);
  } catch (error) {
    console.error("Failed to get active video project:", error);

    return null;
  }
};

/**
 * Rename a video project
 */
export const renameVideoProject = (
  projectId: string,
  newName: string,
): boolean => {
  if (!isBrowser) return false;

  try {
    const project = getVideoProject(projectId);

    if (!project) return false;

    project.name = newName;
    project.isUntitled = false;

    return saveVideoProject(project);
  } catch (error) {
    console.error("Failed to rename video project:", error);

    return false;
  }
};

/**
 * Update project thumbnail
 */
export const updateProjectThumbnail = (
  projectId: string,
  thumbnail: string,
): boolean => {
  if (!isBrowser) return false;

  try {
    const project = getVideoProject(projectId);

    if (!project) return false;

    project.thumbnail = thumbnail;

    return saveVideoProject(project);
  } catch (error) {
    console.error("Failed to update project thumbnail:", error);

    return false;
  }
};

/**
 * Clear all video projects
 */
export const clearAllVideoProjects = (): boolean => {
  if (!isBrowser) return false;

  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(ACTIVE_PROJECT_KEY);

    return true;
  } catch (error) {
    console.error("Failed to clear video projects:", error);

    return false;
  }
};

/**
 * Export project as JSON
 */
export const exportProjectAsJSON = (projectId: string): string | null => {
  try {
    const project = getVideoProject(projectId);

    if (!project) return null;

    return JSON.stringify(project, null, 2);
  } catch (error) {
    console.error("Failed to export project:", error);

    return null;
  }
};

/**
 * Import project from JSON
 */
export const importProjectFromJSON = (
  jsonString: string,
): VideoProject | null => {
  try {
    const project = JSON.parse(jsonString) as VideoProject;

    // Validate project structure
    if (!project.id || !project.name) {
      throw new Error("Invalid project format");
    }

    // Generate new ID to avoid conflicts
    project.id = uuidv4();

    return project;
  } catch (error) {
    console.error("Failed to import project:", error);

    return null;
  }
};
