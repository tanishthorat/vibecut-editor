"use client";

import React, { useEffect } from "react";
import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/react";
import { useRouter } from "next/navigation";
import { FcGoogle } from "react-icons/fc";

import { useAppDispatch, useAppSelector } from "@/store";
import { signInWithGoogle } from "@/store/slices/simpleAuthSlice";
import FirebaseTest from "@/components/FirebaseTest";

export default function SignInPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { isAuthenticated, isLoading, error } = useAppSelector(
    (state) => state.auth,
  );

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/editor");
    }
  }, [isAuthenticated, router]);

  const handleGoogleSignIn = async () => {
    try {
      const result = await dispatch(signInWithGoogle()).unwrap();

      if (result) {
        // Successfully signed in
        router.push("/editor");
      }
    } catch (err: any) {
      // Error is already stored in Redux state
      // eslint-disable-next-line no-console
      console.error("Sign in failed:", err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-neutral-950 to-neutral-900 p-4">
      <Card className="w-full max-w-md bg-neutral-900/50 border border-neutral-800 backdrop-blur-sm">
        <CardHeader className="flex flex-col gap-2 pt-8 pb-4 px-8">
          <h1 className="text-3xl font-bold text-white text-center">
            Welcome to Video Editor
          </h1>
          <p className="text-neutral-400 text-center text-sm">
            Sign in to start editing your videos
          </p>
        </CardHeader>
        <CardBody className="px-8 py-8 gap-6">
          <Button
            className="w-full h-12 text-base font-medium bg-white text-black hover:bg-neutral-100"
            isDisabled={isLoading}
            isLoading={isLoading}
            startContent={!isLoading && <FcGoogle className="text-2xl" />}
            onPress={handleGoogleSignIn}
          >
            {isLoading ? "Signing in..." : "Continue with Google"}
          </Button>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
              <p className="text-red-400 text-sm text-center">{error}</p>
            </div>
          )}

          <div className="text-center">
            <p className="text-xs text-neutral-500">
              By signing in, you agree to our Terms of Service and Privacy
              Policy
            </p>
          </div>
        </CardBody>
      </Card>
      <FirebaseTest />
    </div>
  );
}
