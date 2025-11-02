"use client";

import React from "react";
import { CircularProgress } from "@heroui/react";

import { cn } from "@/utils/cn";

interface AuthLoadingProps {
  fullScreen?: boolean;
  className?: string;
}

export default function AuthLoading({
  fullScreen = false,
  className,
}: AuthLoadingProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-center",
        fullScreen &&
          "fixed inset-0 z-50 min-h-screen bg-gradient-to-br from-black via-neutral-950 to-neutral-900",
        !fullScreen && "h-full w-full min-h-[200px]",
        className,
      )}
    >
      <div className="text-center">
        <CircularProgress
          aria-label="Loading..."
          classNames={{
            track: "text-gray-800",
            indicator: "text-primary",
          }}
          size="lg"
        />
        <p className="mt-4 text-sm text-gray-400">Loading...</p>
      </div>
    </div>
  );
}
