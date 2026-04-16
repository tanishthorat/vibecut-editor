export function formatTimeForMarker(seconds: number, totalSeconds: number) {
  // Show hours if total duration is >= 1 hour
  if (totalSeconds >= 3600) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}`;
  }
  // Show mm:ss if total duration >= 1 minute
  if (totalSeconds >= 60) {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${minutes.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }

  // Show only seconds for short durations
  return `${Math.floor(seconds)}s`;
}
