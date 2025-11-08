"use client";

import React from "react";

import Navbar from "@/components/navbar";
import StarryBackground from "@/components/backgrounds/StarryBackground";
import { SearchProvider, useSearch } from "@/contexts/SearchContext";
import RouteGuard from "@/components/RouteGuard";

function DashboardContent({ children }: { children: React.ReactNode }) {
  const { searchQuery, setSearchQuery } = useSearch();

  return (
    <div className="flex max-h-screen w-screen bg-black text-white relative overflow-y-hidden">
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
      <RouteGuard>
        <DashboardContent>{children}</DashboardContent>
      </RouteGuard>
    </SearchProvider>
  );
}
