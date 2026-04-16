import { useEffect, useRef } from "react";
import WaveSurfer from "wavesurfer.js";

export const TimelineWaveform: React.FC<{
  src: string;
  waveColor?: string;
  progressColor?: string;
  height?: number;
}> = ({
  src,
  waveColor = "#0c1701",
  progressColor = "#0c1701",
  height = 26,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurfer = useRef<WaveSurfer | null>(null);

  useEffect(() => {
    if (!containerRef.current || !src) return;

    if (wavesurfer.current) {
      wavesurfer.current.destroy();
    }

    wavesurfer.current = WaveSurfer.create({
      container: containerRef.current,
      waveColor,
      progressColor,
      cursorColor: "transparent",
      barWidth: 2,
      barRadius: 2,
      barGap: 1,
      height,
      normalize: true,
      hideScrollbar: true,
      interact: false, // disables seeking
    });

    wavesurfer.current.load(src);

    return () => {
      wavesurfer.current?.destroy();
    };
  }, [src, waveColor, progressColor, height]);

  return <div ref={containerRef} className="w-full h-full" />;
};
