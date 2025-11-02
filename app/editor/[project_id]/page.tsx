"use client";

import React, { useEffect } from "react";
import { useParams } from "next/navigation";

import WorkSpace from "@/components/videoEdit/workSpace";
import ProjectError from "@/components/loading/ProjectError";
import { useVideoProject } from "@/hooks/useVideoProject";
import RouteGuard from "@/components/RouteGuard";

export default function VideoEditPage() {
  const params = useParams();
  const projectId = params?.project_id as string;
  const { openProject, activeProject, error } = useVideoProject();

  // Handle project loading
  useEffect(() => {
    if (projectId && (!activeProject || activeProject.id !== projectId)) {
      openProject(projectId).catch(() => {
        // Error will be handled by the error state in useVideoProject
      });
    }
  }, [projectId, activeProject, openProject]);

  return (
    <RouteGuard fullScreenLoader={true}>
      {error ? (
        <ProjectError message={error} title="Project Not Found" />
      ) : (
        <WorkSpace />
      )}
    </RouteGuard>
  );
}
