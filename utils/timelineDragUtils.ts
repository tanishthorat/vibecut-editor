import { Item, Track, isVideoItem } from "@/types/remotionType";

export interface DragState {
  type: "move" | "resize-left" | "resize-right";
  trackIndex: number;
  itemIndex: number;
  startX: number;
  originalItem: Item;
  preview: { from: number; durationInFrames: number } | null;
}

export interface DragPreview {
  from: number;
  durationInFrames: number;
}

/**
 * Calculates the drag preview with collision detection and video content limits
 * @param originalItem - The item being dragged
 * @param deltaFrames - The frame delta from the original position
 * @param dragType - The type of drag operation
 * @param timelineDurationInFrames - Total timeline duration
 * @param tracks - All tracks in the timeline
 * @param dragState - Current drag state
 * @returns DragPreview object or null if invalid
 */
export function calculateDragPreview(
  originalItem: Item,
  deltaFrames: number,
  dragType: "move" | "resize-left" | "resize-right",
  timelineDurationInFrames: number,
  tracks: Track[],
  dragState: DragState | null,
): DragPreview | null {
  // Get the current track
  const currentTrack = tracks[dragState?.trackIndex || 0];

  if (!currentTrack) return null;

  // Helper function to check for collisions with other items
  const checkCollision = (newFrom: number, newDuration: number): boolean => {
    return currentTrack.items.some((item, index) => {
      // Skip the item being dragged
      if (index === dragState?.itemIndex) return false;

      const itemEnd = item.from + item.durationInFrames;
      const newEnd = newFrom + newDuration;

      // Check if ranges overlap
      return newFrom < itemEnd && newEnd > item.from;
    });
  };

  // Helper function to find the nearest valid position
  const findNearestValidPosition = (
    preferredFrom: number,
    duration: number,
  ): number => {
    // Sort other items by start time
    const otherItems = currentTrack.items
      .map((item, index) => ({ ...item, originalIndex: index }))
      .filter((item) => item.originalIndex !== dragState?.itemIndex)
      .sort((a, b) => a.from - b.from);

    // Try the preferred position first
    if (!checkCollision(preferredFrom, duration)) {
      return preferredFrom;
    }

    // Find gaps between items
    let candidatePosition = preferredFrom;

    // Try to place before the first conflicting item
    for (const otherItem of otherItems) {
      if (otherItem.from >= preferredFrom) {
        const spaceBeforeItem = otherItem.from;

        if (spaceBeforeItem >= duration) {
          candidatePosition = Math.max(0, spaceBeforeItem - duration);
          if (!checkCollision(candidatePosition, duration)) {
            return candidatePosition;
          }
        }
        break;
      }
    }

    // Try to place after conflicting items
    for (const otherItem of otherItems) {
      if (
        otherItem.from + otherItem.durationInFrames <=
        preferredFrom + duration
      ) {
        candidatePosition = otherItem.from + otherItem.durationInFrames;
        if (!checkCollision(candidatePosition, duration)) {
          return candidatePosition;
        }
      }
    }

    // If no valid position found, return the original position
    return originalItem.from;
  };

  if (dragType === "move") {
    const preferredFrom = Math.max(
      0,
      Math.min(
        originalItem.from + deltaFrames,
        timelineDurationInFrames - originalItem.durationInFrames,
      ),
    );

    const validFrom = findNearestValidPosition(
      preferredFrom,
      originalItem.durationInFrames,
    );

    return {
      from: validFrom,
      durationInFrames: originalItem.durationInFrames,
    };
  } else if (dragType === "resize-left") {
    let newFrom = originalItem.from + deltaFrames;

    // For video items, check video start frame limits ONLY when extending (deltaFrames < 0)
    if (
      isVideoItem(originalItem) &&
      originalItem.originalDurationInFrames &&
      deltaFrames < 0 // Only check limits when extending left (negative delta)
    ) {
      const currentVideoStart = originalItem.videoStartFrame || 0;
      const maxLeftExtension = currentVideoStart;
      const requestedExtension = -deltaFrames; // positive value for extension

      if (requestedExtension > maxLeftExtension) {
        // Limit the extension to available video content
        newFrom = originalItem.from - maxLeftExtension;
      }
    }

    // Apply general constraints
    newFrom = Math.max(
      0,
      Math.min(newFrom, originalItem.from + originalItem.durationInFrames - 10),
    );

    const framesChanged = newFrom - originalItem.from;
    const newDuration = originalItem.durationInFrames - framesChanged;

    // Check for collision when resizing left
    if (checkCollision(newFrom, newDuration)) {
      // Find the rightmost item that would conflict
      const conflictingItems = currentTrack.items.filter((item, index) => {
        if (index === dragState?.itemIndex) return false;

        return (
          item.from + item.durationInFrames > newFrom &&
          item.from < originalItem.from
        );
      });

      if (conflictingItems.length > 0) {
        const rightmostConflict = conflictingItems.reduce((max, item) =>
          item.from + item.durationInFrames > max.from + max.durationInFrames
            ? item
            : max,
        );

        // Adjust newFrom to not overlap
        const adjustedFrom =
          rightmostConflict.from + rightmostConflict.durationInFrames;
        const adjustedFramesChanged = adjustedFrom - originalItem.from;
        const adjustedDuration =
          originalItem.durationInFrames - adjustedFramesChanged;

        if (adjustedDuration >= 10) {
          return { from: adjustedFrom, durationInFrames: adjustedDuration };
        }
      }

      // If can't resize without collision, return original
      return {
        from: originalItem.from,
        durationInFrames: originalItem.durationInFrames,
      };
    }

    return { from: newFrom, durationInFrames: newDuration };
  } else if (dragType === "resize-right") {
    // For video items, calculate limits based on available video content and playback rate
    let maxDuration = timelineDurationInFrames - originalItem.from;

    if (
      isVideoItem(originalItem) &&
      originalItem.originalDurationInFrames &&
      deltaFrames > 0 // Only check limits when extending right (positive delta)
    ) {
      const currentVideoStart = originalItem.videoStartFrame || 0;
      const playbackRate = originalItem.playbackRate || 1;

      // Calculate how much video content is available from the current start point
      const availableVideoFrames =
        originalItem.originalDurationInFrames - currentVideoStart;

      // Calculate the maximum timeline duration based on available video content and speed
      const maxTimelineDuration = Math.floor(
        availableVideoFrames / playbackRate,
      );

      maxDuration = Math.min(maxDuration, maxTimelineDuration);
    }

    const requestedDuration = originalItem.durationInFrames + deltaFrames;
    let newDuration = Math.max(10, Math.min(requestedDuration, maxDuration));

    // Check for collision when resizing right
    if (checkCollision(originalItem.from, newDuration)) {
      // Find the leftmost item that would conflict
      const conflictingItems = currentTrack.items.filter((item, index) => {
        if (index === dragState?.itemIndex) return false;

        return (
          item.from < originalItem.from + newDuration &&
          item.from >= originalItem.from + originalItem.durationInFrames
        );
      });

      if (conflictingItems.length > 0) {
        const leftmostConflict = conflictingItems.reduce((min, item) =>
          item.from < min.from ? item : min,
        );

        // Adjust duration to not overlap
        const maxAllowedDuration = leftmostConflict.from - originalItem.from;

        newDuration = Math.max(10, Math.min(newDuration, maxAllowedDuration));
      }
    }

    return { from: originalItem.from, durationInFrames: newDuration };
  }

  return null;
}

/**
 * Helper function to check if an item can be moved to a specific position
 * @param item - The item to check
 * @param newFrom - The new starting position
 * @param tracks - All tracks in the timeline
 * @param currentTrackIndex - The track index where the item currently is
 * @param currentItemIndex - The item index within the track
 * @returns boolean indicating if the move is valid
 */
export function canMoveItemToPosition(
  item: Item,
  newFrom: number,
  tracks: Track[],
  currentTrackIndex: number,
  currentItemIndex: number,
): boolean {
  const track = tracks[currentTrackIndex];

  if (!track) return false;

  const newEnd = newFrom + item.durationInFrames;

  return !track.items.some((otherItem, index) => {
    // Skip the item being moved
    if (index === currentItemIndex) return false;

    const otherEnd = otherItem.from + otherItem.durationInFrames;

    // Check for overlap
    return newFrom < otherEnd && newEnd > otherItem.from;
  });
}

/**
 * Helper function to find the next available position for an item
 * @param item - The item to find position for
 * @param preferredFrom - The preferred starting position
 * @param tracks - All tracks in the timeline
 * @param trackIndex - The track to place the item in
 * @returns The next available starting position
 */
export function findNextAvailablePosition(
  item: Item,
  preferredFrom: number,
  tracks: Track[],
  trackIndex: number,
): number {
  const track = tracks[trackIndex];

  if (!track) return preferredFrom;

  // Sort items by start time
  const sortedItems = [...track.items].sort((a, b) => a.from - b.from);

  // Check if preferred position is available
  if (canMoveItemToPosition(item, preferredFrom, tracks, trackIndex, -1)) {
    return preferredFrom;
  }

  // Find the first gap that can fit the item
  for (let i = 0; i < sortedItems.length; i++) {
    const currentItem = sortedItems[i];
    const nextItem = sortedItems[i + 1];

    if (nextItem) {
      const gapStart = currentItem.from + currentItem.durationInFrames;
      const gapEnd = nextItem.from;
      const gapSize = gapEnd - gapStart;

      if (gapSize >= item.durationInFrames && gapStart >= preferredFrom) {
        return gapStart;
      }
    } else {
      // Last item, place after it
      return currentItem.from + currentItem.durationInFrames;
    }
  }

  // If no gap found, place at the end
  const lastItem = sortedItems[sortedItems.length - 1];

  return lastItem ? lastItem.from + lastItem.durationInFrames : preferredFrom;
}
