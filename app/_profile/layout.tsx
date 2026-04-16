import React from "react";

import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";
import StarryBackground from "@/components/backgrounds/StarryBackground";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <div className="flex max-h-screen w-screen bg-black text-white relative overflow-y-hidden">
        <div className="flex-shrink-0 z-20 bg-[#14141466]">
          <Sidebar />
        </div>

        <div className="flex-1 flex flex-col w-screen">
          <div className="z-10">
            <Navbar />
          </div>
          <StarryBackground speed={50} starsCount={500}>
            <div className="flex-1 overflow-auto bg-transparent">
              {children}
            </div>
          </StarryBackground>
        </div>
      </div>
    </ProtectedRoute>
  );
}
