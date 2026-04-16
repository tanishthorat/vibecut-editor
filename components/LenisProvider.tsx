"use client";

import { ReactNode, useEffect, useRef } from "react";
import Lenis from "@studio-freight/lenis";

interface LenisProviderProps {
  children: ReactNode;
}

export default function LenisProvider({ children }: LenisProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // Initialize Lenis smooth scrolling
    const lenis = new Lenis({
      duration: 1.2, // animation duration
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // easing function
      orientation: "vertical",
      smoothWheel: true,
      touchMultiplier: 2,
    });

    // Store lenis instance in ref
    lenisRef.current = lenis;

    // Set up RAF (RequestAnimationFrame) for Lenis
    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    // Start the animation loop
    requestAnimationFrame(raf);

    // Clean up
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return <>{children}</>;
}
