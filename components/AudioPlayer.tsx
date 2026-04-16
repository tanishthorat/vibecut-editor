import { useEffect, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";
import { FiPlay, FiPause } from "react-icons/fi";
import { Button, CircularProgress, Progress } from "@heroui/react";
import { Music } from "lucide-react";

import { b3, b4 } from "@/components/primitives";

interface AudioPlayerProps {
  audioFile: string | File | null;
  waveColor?: string;
  progressColor?: string;
  height?: number;
  buttonSize?: "sm" | "md" | "lg";
  isGenerating?: boolean;
  generationProgress?: number;
  generationMessage?: string;
  estimatedTime?: string;
  showWaveform?: boolean;
  error?: string | null;
}

const AudioPlayer = ({
  audioFile,
  waveColor = "#333333",
  progressColor = "#9EFF3E",
  height = 60,
  buttonSize = "md",
  isGenerating = false,
  generationProgress = 0,
  generationMessage = "Generating audio...",
  estimatedTime = "This may take 1-3 minutes",
  showWaveform = true,
  error = null,
}: AudioPlayerProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wavesurfer = useRef<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState("00:00");
  const [duration, setDuration] = useState("00:00");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(error);

  const fetchAudioAsBlob = async (url: string) => {
    try {
      setIsLoadingAudio(true);
      setAudioError(null);

      const response = await fetch(url, {
        mode: "cors",
        credentials: "omit",
        headers: {
          Accept: "audio/*",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      return blobUrl;
    } catch (error) {
      console.error("Error fetching audio blob:", error);
      setAudioError("Failed to load audio file");
      throw error;
    } finally {
      setIsLoadingAudio(false);
    }
  };

  useEffect(() => {
    const processAudioFile = async () => {
      if (audioUrl && audioUrl.startsWith("blob:")) {
        URL.revokeObjectURL(audioUrl);
        setAudioUrl(null);
      }

      if (!audioFile || isGenerating) {
        setAudioUrl(null);

        return;
      }

      try {
        if (audioFile instanceof File) {
          const url = URL.createObjectURL(audioFile);

          setAudioUrl(url);
        } else if (typeof audioFile === "string") {
          if (
            audioFile.includes("storage.googleapis.com") ||
            audioFile.includes("firebasestorage.app") ||
            (audioFile.startsWith("http") &&
              !audioFile.includes("ascensions.studio"))
          ) {
            try {
              const blobUrl = await fetchAudioAsBlob(audioFile);

              setAudioUrl(blobUrl);
            } catch (error) {
              console.warn("Blob fetch failed, trying direct URL:", error);
              setAudioUrl(audioFile);
            }
          } else {
            setAudioUrl(audioFile);
          }
        }
      } catch (error) {
        console.error("Error processing audio file:", error);
        setAudioError("Failed to process audio file");
      }
    };

    processAudioFile();

    return () => {
      if (audioUrl && audioUrl.startsWith("blob:")) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioFile, isGenerating]);

  useEffect(() => {
    if (!containerRef.current || !audioUrl || isGenerating) return;

    if (wavesurfer.current) {
      wavesurfer.current.destroy();
      wavesurfer.current = null;
    }

    try {
      wavesurfer.current = WaveSurfer.create({
        container: containerRef.current,
        waveColor: waveColor,
        progressColor: progressColor,
        cursorColor: "transparent",
        barWidth: 4,
        barRadius: 2,
        barGap: 2,
        height: height,
        normalize: true,
        // responsive: true,
        hideScrollbar: true,
        backend: "WebAudio",
        mediaControls: false,
      });

      wavesurfer.current.on("ready", () => {
        if (wavesurfer.current) {
          setDuration(formatTime(wavesurfer.current.getDuration()));
          setAudioError(null);
        }
      });

      wavesurfer.current.on("audioprocess", () => {
        if (wavesurfer.current) {
          setCurrentTime(formatTime(wavesurfer.current.getCurrentTime()));
        }
      });

      wavesurfer.current.on("seeking", () => {
        if (wavesurfer.current) {
          setCurrentTime(formatTime(wavesurfer.current.getCurrentTime()));
        }
      });

      wavesurfer.current.on("play", () => {
        setIsPlaying(true);
      });

      wavesurfer.current.on("pause", () => {
        setIsPlaying(false);
      });

      wavesurfer.current.on("finish", () => {
        setIsPlaying(false);
      });

      wavesurfer.current.on("error", (error) => {
        console.error("WaveSurfer error:", error);
        setAudioError("Audio playback error");
        setIsPlaying(false);
      });

      wavesurfer.current.load(audioUrl);
    } catch (error) {
      console.error("Error creating WaveSurfer:", error);
      setAudioError("Failed to initialize audio player");
    }

    return () => {
      if (wavesurfer.current) {
        wavesurfer.current.destroy();
        wavesurfer.current = null;
      }
    };
  }, [audioUrl, waveColor, progressColor, height, isGenerating]);

  const formatTime = (time: number) => {
    if (!time || isNaN(time)) return "00:00";
    const minutes = Math.floor(time / 60)
      .toString()
      .padStart(2, "0");
    const seconds = Math.floor(time % 60)
      .toString()
      .padStart(2, "0");

    return `${minutes}:${seconds}`;
  };

  const togglePlay = () => {
    if (!wavesurfer.current) return;

    try {
      if (isPlaying) {
        wavesurfer.current.pause();
      } else {
        wavesurfer.current.play();
      }
    } catch (error) {
      console.error("Play/pause error:", error);
      setAudioError("Playback control error");
    }
  };

  const getButtonClass = () => {
    switch (buttonSize) {
      case "sm":
        return "w-6 h-6";
      case "lg":
        return "w-10 h-10";
      default:
        return "w-8 h-8";
    }
  };

  // Show generation state (external generation process)
  if (isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center gap-2">
        <div className="flex items-center justify-center p-1">
          <CircularProgress color="primary" size="md" />
        </div>
        <div className="text-center">
          <p className="text-white mb-2">{generationMessage}</p>
          {generationProgress > 2 && (
            <Progress
              aria-label="Audio generation progress"
              className="max-w-md"
              color="primary"
              size="sm"
              value={generationProgress}
            />
          )}
          <p className="text-neutral-400 text-sm mt-2">{estimatedTime}</p>
        </div>
      </div>
    );
  }

  // Show loading state (internal audio loading)
  if (isLoadingAudio) {
    return (
      <div className="flex items-center justify-center w-full h-full">
        <span className={b3({ class: "text-gray-500 flex gap-2" })}>
          <Music className="animate-pulse" size={20} />
          <span>Loading audio...</span>
        </span>
      </div>
    );
  }

  // Show error state
  if (audioError) {
    return (
      <div className="flex items-center justify-center w-full h-full">
        <span className={b3({ class: "text-red-500 flex gap-2" })}>
          <Music size={20} />
          <span className="text-center">
            The audio couldn&apos;t be created this time. <br />
            Please try again!
          </span>
        </span>
      </div>
    );
  }

  // Show empty state
  if (!audioFile) {
    return (
      <div className="flex items-center justify-center w-full h-full">
        <span className={b3({ class: "text-gray-500 flex gap-2" })}>
          <Music size={20} />
          <span>Voiceover not available at the moment.</span>
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 w-full">
      <Button
        isIconOnly
        className={`rounded-full bg-[#9EFF3E] p-0 min-w-0 flex items-center justify-center ${getButtonClass()}`}
        disabled={!audioUrl || isLoadingAudio || isGenerating}
        onPress={togglePlay}
      >
        {isPlaying ? (
          <FiPause className="text-black" />
        ) : (
          <FiPlay className="text-black ml-0.5" />
        )}
      </Button>
      {showWaveform && (
        <div className="w-full flex-1">
          <div ref={containerRef} className="w-full h-full" />
        </div>
      )}
      <span className={b4({ class: "text-gray-400 ml-2 whitespace-nowrap" })}>
        {currentTime} / {duration}
      </span>
    </div>
  );
};

export default AudioPlayer;
