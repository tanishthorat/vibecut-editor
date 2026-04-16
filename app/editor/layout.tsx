"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAppSelector, useAppDispatch } from "@/store";
import { initializeAuth } from "@/store/slices/simpleAuthSlice";

export default function EditorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated, isInitialized, isLoading } = useAppSelector(
    (state) => state.auth,
  );

  useEffect(() => {
    if (!isInitialized) {
      dispatch(initializeAuth());
    }
  }, [isInitialized, dispatch]);

  useEffect(() => {
    if (isInitialized && !isLoading && !isAuthenticated) {
      router.push("/signin");
    }
  }, [isAuthenticated, isInitialized, isLoading, router]);

  if (!isInitialized || isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <div className="h-screen overflow-hidden bg-black">{children}</div>;
}
