"use client";

import { useParams, useRouter } from "next/navigation";

import CharacterManager from "@/components/character/CharacterManager";

export default function TrailerCharacterPage() {
  const params = useParams();
  const projectId = params?.project_id as string;
  const router = useRouter();

  const handleBack = () => {
    router.push(`/projects/${projectId}/script`);
  };

  const handleContinue = () => {
    router.push(`/projects/${projectId}/scene`);
  };

  return (
    // <MainLayout>
    <CharacterManager
      contentType="TRAILER"
      projectId={projectId}
      onBack={handleBack}
      onContinue={handleContinue}
    />
    // </MainLayout>
  );
}
