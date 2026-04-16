import { type Track } from "@/types/remotionType";

export const getNextLayerNumber = (tracks: Track[]): number => {
  const existingNumbers = tracks
    .map((track) => {
      const match = track.name.match(/layer (\d+)$/i);

      return match ? parseInt(match[1], 10) : 0;
    })
    .filter((num) => num > 0)
    .sort((a, b) => a - b);

  for (let i = 1; i <= existingNumbers.length + 1; i++) {
    if (!existingNumbers.includes(i)) {
      return i;
    }
  }

  return existingNumbers.length + 1;
};
