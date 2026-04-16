"use client";

import { useEffect, useState, useCallback } from "react";
import Lenis from "@studio-freight/lenis";

export default function useLenis() {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  // Only runs on the client side
  useEffect(() => {
    // Find the existing Lenis instance
    // It's safer to reference an existing instance to avoid creating multiple ones
    const lenisInstance = (window as any).__lenis;

    if (lenisInstance) {
      setLenis(lenisInstance);
    }
  }, []);

  // Helper to scroll to a specific element
  const scrollTo = useCallback(
    (target: string | HTMLElement, options?: any) => {
      if (!lenis) return;
      lenis.scrollTo(target, options);
    },
    [lenis],
  );

  return { lenis, scrollTo };
}
