"use client";

import { useParams, useRouter } from "next/navigation";

import CharacterManager from "@/components/character/CharacterManager";

export default function ShortFilmCharacterPage() {
  const params = useParams();
  const projectId = params?.project_id as string;
  const router = useRouter();

  const handleBack = () => {
    router.push(`/projects/${projectId}/shortfilm/storyboard`);
  };

  const handleContinue = () => {
    router.push(`/projects/${projectId}/shortfilm/scene`);
  };

  return (
    // <MainLayout>
    <CharacterManager
      contentType="SHORTFILM"
      projectId={projectId}
      onBack={handleBack}
      onContinue={handleContinue}
    />
    // </MainLayout>
  );
}
