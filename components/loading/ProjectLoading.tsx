"use client";

import React from "react";
import { Spinner } from "@heroui/react";

interface ProjectLoadingProps {
  message?: string;
  subtitle?: string;
}

export default function ProjectLoading({
  message = "Loading project...",
  subtitle = "Please wait while we prepare your workspace",
}: ProjectLoadingProps) {
  return (
    <div className="fixed inset-0 bg-[#1E1E1E] flex items-center justify-center z-50">
      <div className="text-center space-y-6">
        {/* Loading spinner */}
        <div className="flex justify-center">
          <Spinner
            classNames={{
              circle1: "border-b-primary",
              circle2: "border-b-primary-400",
            }}
            color="primary"
            size="lg"
          />
        </div>

        {/* Loading text */}
        <div className="space-y-2">
          <h1 className="text-white text-2xl font-semibold">{message}</h1>
          <p className="text-white/60 text-sm max-w-md">{subtitle}</p>
        </div>

        {/* Loading animation dots */}
        <div className="flex justify-center space-x-1">
          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
          <div
            className="w-2 h-2 bg-primary rounded-full animate-bounce"
            style={{ animationDelay: "0.1s" }}
          />
          <div
            className="w-2 h-2 bg-primary rounded-full animate-bounce"
            style={{ animationDelay: "0.2s" }}
          />
        </div>
      </div>
    </div>
  );
}
