"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import WorkSpace from "@/components/videoEdit/workSpace";
import ProjectLoading from "@/components/loading/ProjectLoading";
import ProjectError from "@/components/loading/ProjectError";
import { useVideoProject } from "@/hooks/useVideoProject";

export default function VideoEditPage() {
  const params = useParams();
  const projectId = params?.project_id as string;
  const { openProject, activeProject, isLoading, error } = useVideoProject();
  const [isTransitioning, setIsTransitioning] = useState(true);

  // Reset transitioning state when projectId changes
  useEffect(() => {
    setIsTransitioning(true);
  }, [projectId]);

  // Handle project loading
  useEffect(() => {
    if (projectId && (!activeProject || activeProject.id !== projectId)) {
      openProject(projectId).catch(() => {
        // Error will be handled by the error state in useVideoProject
      });
    }
  }, [projectId, activeProject, openProject]);

  // Stop transitioning when we have the correct project loaded
  useEffect(() => {
    if (activeProject && activeProject.id === projectId) {
      setIsTransitioning(false);
    }
  }, [activeProject, projectId]);

  // Show loading state while transitioning, loading OR while we don't have the correct project
  if (
    isTransitioning ||
    isLoading ||
    !activeProject ||
    activeProject.id !== projectId
  ) {
    return (
      <ProjectLoading
        message="Loading project..."
        subtitle="Please wait while we prepare your workspace"
      />
    );
  }

  // Show error state if there's an error
  if (error) {
    return <ProjectError message={error} title="Project Not Found" />;
  }

  // If we get here, we should have the correct project loaded
  return <WorkSpace />;
}
