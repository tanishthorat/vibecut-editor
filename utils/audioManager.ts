let currentAudioRef: HTMLAudioElement | null = null;
let currentAudioId: string | null = null;
let listeners: Map<string, (isPlaying: boolean) => void> = new Map();

export const audioManager = {
  play: (audioElement: HTMLAudioElement, audioId: string) => {
    // Pause current audio if different from the one being played
    if (currentAudioRef && currentAudioId !== audioId) {
      currentAudioRef.pause();
      // Notify the previous audio that it's no longer playing
      if (currentAudioId) {
        const prevListener = listeners.get(currentAudioId);
        if (prevListener) {
          prevListener(false);
        }
      }
    }

    // Set new current audio
    currentAudioRef = audioElement;
    currentAudioId = audioId;

    // Play the new audio
    audioElement.play().catch((error) => {
      console.warn("Failed to play audio:", error);
    });
  },

  pause: (audioId: string) => {
    if (currentAudioId === audioId) {
      currentAudioRef?.pause();
      currentAudioRef = null;
      currentAudioId = null;
    }
  },

  isPlaying: (audioId: string) => {
    return currentAudioId === audioId;
  },

  getCurrentlyPlaying: () => {
    return currentAudioId;
  },

  // Add listener for state changes
  addListener: (audioId: string, callback: (isPlaying: boolean) => void) => {
    listeners.set(audioId, callback);
  },

  // Remove listener
  removeListener: (audioId: string) => {
    listeners.delete(audioId);
  },
};
