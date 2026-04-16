import { debounce } from "lodash";
import type { Track } from "@/types/remotionType";

export const STORAGE_KEY = "ascension-studio-tracks";
const SAVE_DEBOUNCE_MS = 1000;

// Interface for the storage structure
interface StorageData {
  [projectId: string]: {
    tracks: Track[];
    timestamp: number;
    compositionDurationInFrames?: number;
    canvasProperties?: any;
  };
}

// Get all stored data
const getAllStoredData = (): StorageData => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error("Failed to load stored data:", error);
    return {};
  }
};

// Create debounced save function that saves the entire storage object
const debouncedSave = debounce((allData: StorageData) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allData));
  } catch (error) {
    console.error("Failed to save tracks to localStorage:", error);
  }
}, SAVE_DEBOUNCE_MS);

export const saveTracksToStorage = (
  projectId: string | undefined,
  tracks: Track[],
  additionalData?: any,
) => {
  if (!projectId) {
    console.warn("Cannot save tracks: No project ID provided");
    return;
  }

  // Get existing data
  const allData = getAllStoredData();

  // Update data for this project
  allData[projectId] = {
    tracks,
    timestamp: Date.now(),
    ...additionalData,
  };

  // Save all data
  debouncedSave(allData);
};

export const loadTracksFromStorage = (
  projectId: string,
): {
  tracks: Track[] | null;
  timestamp?: number;
} => {
  if (!projectId) {
    console.warn("Cannot load tracks: No project ID provided");
    return { tracks: null };
  }

  try {
    const allData = getAllStoredData();
    const projectData = allData[projectId];

    if (projectData) {
      return {
        tracks: projectData.tracks || null,
        timestamp: projectData.timestamp,
      };
    }
  } catch (error) {
    console.error(`Failed to load tracks for project ${projectId}:`, error);
  }

  return { tracks: null };
};

export const clearStoredTracks = (projectId: string) => {
  if (!projectId) {
    console.warn("Cannot clear tracks: No project ID provided");
    return;
  }

  try {
    const allData = getAllStoredData();
    delete allData[projectId];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allData));
  } catch (error) {
    console.error(`Failed to clear tracks for project ${projectId}:`, error);
  }
};

// Utility functions
export const listStoredProjects = (): string[] => {
  const allData = getAllStoredData();
  return Object.keys(allData);
};

export const clearAllStoredTracks = () => {
  localStorage.removeItem(STORAGE_KEY);
};

export const getStorageStats = () => {
  const allData = getAllStoredData();
  const projects = Object.keys(allData);

  return {
    totalProjects: projects.length,
    projects: projects.map((projectId) => ({
      projectId,
      tracksCount: allData[projectId]?.tracks?.length || 0,
      lastUpdated: allData[projectId]?.timestamp
        ? new Date(allData[projectId].timestamp)
        : null,
    })),
    totalSize: new Blob([JSON.stringify(allData)]).size,
  };
};

// Clean up old projects (older than specified days)
export const cleanupOldProjects = (daysOld: number = 30) => {
  const allData = getAllStoredData();
  const cutoffTime = Date.now() - daysOld * 24 * 60 * 60 * 1000;

  let cleaned = 0;
  Object.keys(allData).forEach((projectId) => {
    if (allData[projectId].timestamp < cutoffTime) {
      delete allData[projectId];
      cleaned++;
    }
  });

  if (cleaned > 0) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allData));
  }

  return cleaned;
};
