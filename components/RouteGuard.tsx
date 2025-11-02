"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAppSelector } from "@/store";
import AuthLoading from "@/components/loading/AuthLoading";

interface ProtectedRouteProps {
  children: React.ReactNode;
  fullScreenLoader?: boolean;
  className?: string;
  showLoader?: boolean;
}

export default function RouteGuard({
  children,
  fullScreenLoader = false,
  className,
  showLoader = true,
}: ProtectedRouteProps) {
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useAppSelector(
    (state) => state.auth,
  );

  // Handle redirect when auth is initialized but user is not authenticated
  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.replace("/signin");
    }
  }, [isInitialized, isAuthenticated, router]);

  // If auth is not initialized yet, show loading
  if (!isInitialized && showLoader) {
    return <AuthLoading className={className} fullScreen={fullScreenLoader} />;
  }

  // If auth is initialized but user is not authenticated, show loading while redirecting
  if (!isAuthenticated) {
    return <AuthLoading className={className} fullScreen={fullScreenLoader} />;
  }

  // If authenticated, render the protected content
  return <>{children}</>;
}
