"use client";

import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import { checkAuth } from "@/store/slices/authSlice";

interface AuthInitializerProps {
  children: React.ReactNode;
}

export default function AuthInitializer({ children }: AuthInitializerProps) {
  const dispatch = useAppDispatch();
  const { hasAttemptedAuth, isInitialized } = useAppSelector(
    (state) => state.auth,
  );
  const initRef = useRef(false);

  useEffect(() => {
    // Only initialize once when component mounts
    if (!initRef.current && !hasAttemptedAuth && !isInitialized) {
      initRef.current = true;
      dispatch(checkAuth());
    }
  }, [dispatch, hasAttemptedAuth, isInitialized]);

  return <>{children}</>;
}
