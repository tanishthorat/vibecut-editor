"use client";

import React from "react";
import { Button } from "@heroui/react";
import { useRouter } from "next/navigation";

interface ProjectErrorProps {
  title?: string;
  message?: string;
  showBackButton?: boolean;
}

export default function ProjectError({
  title = "Project Not Found",
  message = "The project you're looking for doesn't exist or has been deleted.",
  showBackButton = true,
}: ProjectErrorProps) {
  const router = useRouter();

  const handleGoBack = () => {
    router.push("/projects");
  };

  return (
    <div className="fixed inset-0 bg-[#1E1E1E] flex items-center justify-center z-50">
      <div className="text-center space-y-6 max-w-md px-6">
        {/* Error icon */}
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
          </div>
        </div>

        {/* Error text */}
        <div className="space-y-2">
          <h1 className="text-white text-2xl font-semibold">{title}</h1>
          <p className="text-white/60 text-sm">{message}</p>
        </div>

        {/* Back button */}
        {showBackButton && (
          <div className="pt-4">
            <Button
              className="px-8"
              color="primary"
              size="lg"
              variant="solid"
              onClick={handleGoBack}
            >
              Back to Projects
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
