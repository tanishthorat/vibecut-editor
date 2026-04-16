import React from "react";

import Navbar from "@/components/navbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // <ProtectedRoute>
    <div className="max-h-screen w-screen bg-black text-white relative overflow-y-hidden">
      <div className="flex-1 flex flex-col w-screen">
        <div className="z-10 bg-[#141414]">
          <Navbar main={true} />
        </div>
      </div>
      {children}
    </div>
    // </ProtectedRoute>
  );
}
