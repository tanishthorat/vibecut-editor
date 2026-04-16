import React from "react";

import Navbar from "./navbar";
import OnboardingBackground from "./backgrounds/onboarding_bg";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex justify-center max-h-screen w-screen bg-black text-white relative overflow-y-hidden">
      <div className="flex-1 flex flex-col w-screen">
        <div className="z-10 bg-[#141414]">
          <Navbar main={true} />
        </div>

        <div className="flex-1 overflow-auto bg-black custom-scrollbar">
          <OnboardingBackground>
            <div className="px-4 lg:px-16">{children}</div>
          </OnboardingBackground>
        </div>
      </div>
    </div>
  );
}
