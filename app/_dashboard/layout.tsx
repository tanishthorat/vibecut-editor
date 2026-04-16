"use client";

import React, { useEffect } from "react";
import { useNextStep } from "nextstepjs";

import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";
import StarryBackground from "@/components/backgrounds/StarryBackground";
import { SearchProvider, useSearch } from "@/contexts/SearchContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useConfetti } from "@/hooks/useConfetti";
import { useAuth } from "@/hooks/useAuth";
import { setWebTourActive } from "@/store/slices/projectSlice";
import { useAppDispatch } from "@/store";

function DashboardContent({ children }: { children: React.ReactNode }) {
  const { searchQuery, setSearchQuery } = useSearch();
  const dispatch = useAppDispatch();
  const { startNextStep } = useNextStep();
  const { user } = useAuth();

  const { hasShownWelcome } = useConfetti();

  useEffect(() => {
    if (!user) return;

    const hasSeenTour = localStorage.getItem(`tour_seen_${user.uid}`);

    if (hasShownWelcome && !hasSeenTour) {
      setTimeout(() => {
        startNextStep("mainTour");
        dispatch(setWebTourActive(true));

        // Mark tour as seen
        localStorage.setItem(`tour_seen_${user.uid}`, "true");
      }, 3000);
    }
  }, [user, startNextStep, dispatch, hasShownWelcome]);

  return (
    <div className="flex max-h-screen w-screen bg-black text-white relative overflow-y-hidden">
      <div className="flex-shrink-0 z-20 bg-[#14141466]">
        <Sidebar />
      </div>

      <div className="flex-1 flex flex-col w-screen">
        <div className="z-10">
          <Navbar
            withSearch
            searchValue={searchQuery}
            onSearch={setSearchQuery}
          />
        </div>
        <StarryBackground speed={50} starsCount={500}>
          <div className="flex-1 overflow-auto bg-transparent">{children}</div>
        </StarryBackground>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SearchProvider>
      <ProtectedRoute>
        <DashboardContent>{children}</DashboardContent>
      </ProtectedRoute>
    </SearchProvider>
  );
}
