"use client";

import React, { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

import WorkSpace from "@/components/videoEdit/workSpace";
import { useVideoProject } from "@/hooks/useVideoProject";

export default function VideoEditPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params?.project_id as string;
  const { openProject, activeProject, isLoading } = useVideoProject();

  useEffect(() => {
    if (projectId && !activeProject) {
      openProject(projectId).catch(() => {
        router.push("/projects");
      });
    }
  }, [projectId, activeProject, openProject, router]);

  if (isLoading || !activeProject) {
    return (
      <div className="w-full h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-white text-xl font-semibold mb-2">
            Loading project...
          </h1>
          <p className="text-white/60">Please wait</p>
        </div>
      </div>
    );
  }

  return <WorkSpace />;
}
