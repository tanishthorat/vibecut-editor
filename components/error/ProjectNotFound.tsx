"use client";

import { Button, Card, CardBody } from "@heroui/react";
import { useRouter } from "next/navigation";
import { HiMagnifyingGlass, HiArrowLeft } from "react-icons/hi2";

interface ProjectNotFoundProps {
  message?: string;
  onBackToProjects?: () => void;
}

export default function ProjectNotFound({
  message = "We couldn't find the project you were looking for. It might have been deleted or the link is incorrect.",
  onBackToProjects,
}: ProjectNotFoundProps) {
  const router = useRouter();

  const handleBackToProjects = () => {
    if (onBackToProjects) {
      onBackToProjects();
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[40vh] p-4">
      <Card className="max-w-md w-full bg-neutral-950/90 backdrop-blur-sm">
        <CardBody className="text-center p-8 space-y-6">
          {/* Search Icon */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="w-20 h-20 bg-neutral-700/50 rounded-full flex items-center justify-center">
                <HiMagnifyingGlass className="w-10 h-10 text-primary-400" />
              </div>
              {/* Subtle glow effect */}
              <div className="absolute inset-0 w-20 h-20 bg-primary-400/20 rounded-full blur-lg -z-10" />
            </div>
          </div>

          {/* Title */}
          <h2 className="text-2xl font-semibold text-white">
            Project Not Found
          </h2>

          {/* Description */}
          <p className="text-slate-300 text-sm leading-relaxed">{message}</p>

          {/* Back Button */}
          <Button
            className="bg-primary-500 hover:bg-primary-600 text-black font-medium px-6 py-2 rounded-lg transition-colors"
            startContent={<HiArrowLeft className="w-4 h-4" />}
            onClick={handleBackToProjects}
          >
            Back to Projects
          </Button>
        </CardBody>
      </Card>
    </div>
  );
}
