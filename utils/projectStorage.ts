import Script from "@/models/script";

export interface CharacterChangeData {
  characterId: string;
  isDescriptionChanged: boolean;
  lastUpdated: string;
}

export interface ProjectStorageData {
  projectId: string;
  projectPoster?: string;
  projectDuration?: number;
  scriptId?: string;
  projectName?: string;
  currentStep?: number;
  scriptData?: Script;
  promptText?: string;
  lastUpdated: string;
  isPromptChanged?: boolean;
  videoProgress?: Record<number, number>;
  isCharacterChanged?: boolean;
  isSceneChanged?: boolean;
  characterChanges?: Record<string, CharacterChangeData>;
  feedbackSubmitted?: boolean;
  editMode?: "auto" | "manual";
  finalVideoGeneratedWith?: "auto" | "manual";
  renderData?: {
    lastRenderedProjectHash: string;
    lastRenderedVideoUrl: string;
    lastRenderTimestamp: number;
    outputSettings: {
      format: string;
      quality: string;
      resolution: string;
    };
  };
}

/**
 * Check if we're running in the browser
 */
const isBrowser = typeof window !== "undefined";

/**
 * Stores project data in localStorage
 * @param projectId The unique identifier for the project
 * @param data The project data to store
 * @returns boolean indicating success
 */
export const storeProjectDataLocal = (
  projectId: string,
  data: Partial<ProjectStorageData>,
): boolean => {
  if (!isBrowser) {
    console.warn("localStorage not available in server environment");

    return false;
  }

  try {
    const projectsStorageKey = "ascension_studio_projects";
    const storedProjects = localStorage.getItem(projectsStorageKey);
    let projectsData: Record<string, ProjectStorageData> = storedProjects
      ? JSON.parse(storedProjects)
      : {};

    // Update or create data for this specific project
    projectsData[projectId] = {
      ...(projectsData[projectId] || { projectId }),
      ...data,
      lastUpdated: new Date().toISOString(),
    };

    localStorage.setItem(projectsStorageKey, JSON.stringify(projectsData));

    return true;
  } catch (error) {
    console.error("Failed to store project data:", error);

    return false;
  }
};

/**
 * Retrieves project data from localStorage
 * @param projectId The unique identifier for the project
 * @returns The project data or null if not found
 */
export const getProjectData = (
  projectId: string,
): ProjectStorageData | null => {
  if (!isBrowser) {
    console.warn("localStorage not available in server environment");

    return null;
  }

  try {
    const projectsStorageKey = "ascension_studio_projects";
    const storedProjects = localStorage.getItem(projectsStorageKey);

    if (!storedProjects) return null;

    const projectsData = JSON.parse(storedProjects);

    return projectsData[projectId] || null;
  } catch (error) {
    console.error("Failed to retrieve project data:", error);

    return null;
  }
};

/**
 * Gets all stored projects
 * @returns Record of all projects
 */
export const getAllProjects = (): Record<string, ProjectStorageData> => {
  if (!isBrowser) {
    console.warn("localStorage not available in server environment");

    return {};
  }

  try {
    const projectsStorageKey = "ascension_studio_projects";
    const storedProjects = localStorage.getItem(projectsStorageKey);

    return storedProjects ? JSON.parse(storedProjects) : {};
  } catch (error) {
    console.error("Failed to retrieve all projects:", error);

    return {};
  }
};

/**
 * Mark script as changed (client-side only)
 */
export function markScriptChanged(projectId: string) {
  if (!isBrowser) {
    console.warn("markScriptChanged called on server-side");

    return;
  }

  const savedProject = getProjectData(projectId) || {};

  storeProjectDataLocal(projectId, {
    ...savedProject,
    isPromptChanged: true,
    isCharacterChanged: true, // Script changes affect both characters and scenes
    isSceneChanged: true,
  });
}

/**
 * Mark character as changed (client-side only)
 */
export function markCharacterChanged(projectId: string) {
  if (!isBrowser) {
    console.warn("markCharacterChanged called on server-side");

    return;
  }

  const savedProject = getProjectData(projectId) || {};

  storeProjectDataLocal(projectId, {
    ...savedProject,
    isCharacterChanged: true,
    isSceneChanged: true,
  });
}

// Add new functions for character description tracking
export const markCharacterDescriptionChanged = (
  projectId: string,
  characterId: string,
): boolean => {
  if (!isBrowser) {
    console.warn("localStorage not available in server environment");

    return false;
  }

  try {
    const savedProject = getProjectData(projectId) || {
      projectId,
      lastUpdated: new Date().toISOString(),
    };

    const characterChanges = savedProject.characterChanges || {};

    characterChanges[characterId] = {
      characterId,
      isDescriptionChanged: true,
      lastUpdated: new Date().toISOString(),
    };

    return storeProjectDataLocal(projectId, {
      ...savedProject,
      characterChanges,
      isCharacterChanged: true,
    });
  } catch (error) {
    console.error("Failed to mark character description as changed:", error);

    return false;
  }
};

export const clearCharacterDescriptionChange = (
  projectId: string,
  characterId: string,
): boolean => {
  if (!isBrowser) {
    console.warn("localStorage not available in server environment");

    return false;
  }

  try {
    const savedProject = getProjectData(projectId);

    if (!savedProject || !savedProject.characterChanges) {
      return true; // Nothing to clear
    }

    const characterChanges = { ...savedProject.characterChanges };

    delete characterChanges[characterId];

    return storeProjectDataLocal(projectId, {
      ...savedProject,
      characterChanges,
    });
  } catch (error) {
    console.error("Failed to clear character description change:", error);

    return false;
  }
};

export const isCharacterDescriptionChanged = (
  projectId: string,
  characterId: string,
): boolean => {
  if (!isBrowser) {
    return false;
  }

  try {
    const savedProject = getProjectData(projectId);

    return (
      savedProject?.characterChanges?.[characterId]?.isDescriptionChanged ||
      false
    );
  } catch (error) {
    console.error("Failed to check character description change:", error);

    return false;
  }
};

export const markFeedbackSubmitted = (projectId: string): boolean => {
  if (!isBrowser) {
    console.warn("localStorage not available in server environment");

    return false;
  }

  try {
    const savedProject = getProjectData(projectId) || {
      projectId,
      lastUpdated: new Date().toISOString(),
    };

    return storeProjectDataLocal(projectId, {
      ...savedProject,
      feedbackSubmitted: true,
    });
  } catch (error) {
    console.error("Failed to mark feedback as submitted:", error);

    return false;
  }
};

export const hasFeedbackForProject = (projectId: string): boolean => {
  if (!isBrowser) return false;

  try {
    const savedProject = getProjectData(projectId);

    return savedProject?.feedbackSubmitted || false;
  } catch (error) {
    console.error("Failed to check feedback status:", error);

    return false;
  }
};

export const markUserHasGivenFeedback = (): boolean => {
  if (!isBrowser) return false;

  try {
    localStorage.setItem("userHasEverGivenFeedback", "true");

    return true;
  } catch (error) {
    console.error("Failed to mark user feedback status:", error);

    return false;
  }
};

export const hasUserEverGivenFeedback = (): boolean => {
  if (!isBrowser) return false;

  try {
    return localStorage.getItem("userHasEverGivenFeedback") === "true";
  } catch (error) {
    console.error("Failed to check user feedback status:", error);

    return false;
  }
};

/**
 * Mark the edit mode used for generating the final video
 */
export const markFinalVideoEditMode = (
  projectId: string,
  editMode: "auto" | "manual",
): boolean => {
  if (!isBrowser) {
    console.warn("localStorage not available in server environment");

    return false;
  }

  try {
    const savedProject = getProjectData(projectId) || {
      projectId,
      lastUpdated: new Date().toISOString(),
    };

    return storeProjectDataLocal(projectId, {
      ...savedProject,
      finalVideoGeneratedWith: editMode,
      editMode: editMode,
    });
  } catch (error) {
    console.error("Failed to mark final video edit mode:", error);

    return false;
  }
};

/**
 * Get the edit mode used for the final video
 */
export const getFinalVideoEditMode = (
  projectId: string,
): "auto" | "manual" | null => {
  if (!isBrowser) return null;

  try {
    const savedProject = getProjectData(projectId);

    return savedProject?.finalVideoGeneratedWith || null;
  } catch (error) {
    console.error("Failed to get final video edit mode:", error);

    return null;
  }
};

/**
 * Check if project was last edited using manual edit
 */
export const wasLastEditManual = (projectId: string): boolean => {
  if (!isBrowser) return false;

  try {
    const savedProject = getProjectData(projectId);

    return savedProject?.editMode === "manual";
  } catch (error) {
    console.error("Failed to check last edit mode:", error);

    return false;
  }
};
