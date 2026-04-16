import Image from "next/image";
import React from "react";
import bgStars from "@/public/images/stars_bg.png";
import bgGodrays from "@/public/images/pattern-god-rays.webp";

export default function OnboardingBackground({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative w-full h-full">
      <div className="fixed inset-0 w-full h-full pointer-events-none ">
        <Image
          fill
          priority
          alt="Background collage"
          className="object-fill"
          src={bgStars}
        />
        <Image
          fill
          priority
          alt="Background collage"
          className="object-fill opacity-20"
          src={bgGodrays}
        />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}
