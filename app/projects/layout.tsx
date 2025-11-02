import VideoEditorNavbar from "@/components/VideoEditorNavbar";

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="max-h-screen w-screen bg-black text-white relative overflow-y-hidden">
      <div className="flex-1 flex flex-col w-screen">
        <div className="z-10 bg-[#141414]">
          <VideoEditorNavbar />
        </div>
      </div>
      {children}
    </div>
  );
}
