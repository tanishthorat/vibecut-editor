"use client";
import VideoEditorNavbar from "@/components/VideoEditorNavbar";
import { useVideoProject } from "@/hooks/useVideoProject";

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { activeProject } = useVideoProject();

  return (
    <div className="max-h-screen w-screen bg-black text-white relative overflow-y-hidden">
      <div className="flex-1 flex flex-col w-screen">
        <div className="z-10 bg-[#141414]">
          <VideoEditorNavbar projectId={activeProject?.id} />
        </div>
      </div>
      {children}
    </div>
  );
}
