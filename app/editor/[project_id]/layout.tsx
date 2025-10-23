"use client";
import VideoEditorNavbar from "@/components/VideoEditorNavbar";
import { useVideoProject } from "@/hooks/useVideoProject";

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { activeProject, isLoading } = useVideoProject();

  return (
    <div className="max-h-screen w-screen bg-black text-white relative overflow-y-hidden">
      <div className="flex-1 flex flex-col w-screen">
        {/* Only show navbar when not loading and has active project */}
        {!isLoading && activeProject && (
          <div className="z-10 bg-[#141414]">
            <VideoEditorNavbar projectId={activeProject?.id} />
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
