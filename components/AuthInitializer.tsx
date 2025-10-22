"use client";

import { useEffect, useRef } from "react";

import { useAppDispatch, useAppSelector } from "@/store";
import { initializeAuth } from "@/store/slices/simpleAuthSlice";

interface AuthInitializerProps {
  children: React.ReactNode;
}

export default function AuthInitializer({ children }: AuthInitializerProps) {
  const dispatch = useAppDispatch();
  // Use optional chaining to safely access auth state
  const authState = useAppSelector((state) => state.auth);
  const isInitialized = authState?.isInitialized ?? false;
  const initRef = useRef(false);

  useEffect(() => {
    // Only initialize once when component mounts
    if (!initRef.current && !isInitialized) {
      initRef.current = true;
      dispatch(initializeAuth());
    }
  }, [dispatch, isInitialized]);

  return <>{children}</>;
}
