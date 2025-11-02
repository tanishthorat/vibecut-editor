"use client";

import React, { useEffect } from "react";
import { Button } from "@heroui/button";
import { useRouter } from "next/navigation";
import { FcGoogle } from "react-icons/fc";
import Link from "next/link";
import Image from "next/image";

import { useAppDispatch, useAppSelector } from "@/store";
import { signInWithGoogle } from "@/store/slices/simpleAuthSlice";
import AuthLoading from "@/components/loading/AuthLoading";
import { Logo } from "@/components/logo";

export default function SignInPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { isAuthenticated, isLoading, error, isInitialized } = useAppSelector(
    (state) => state.auth,
  );

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      // Check for redirect cookie
      const cookies = document.cookie.split(";");
      const redirectCookie = cookies.find((c) =>
        c.trim().startsWith("redirect_to="),
      );
      let redirectPath = "/projects"; // default redirect

      if (redirectCookie) {
        // Get the redirect path from cookie
        const redirectTo = redirectCookie.split("=")[1];

        if (redirectTo) {
          redirectPath = decodeURIComponent(redirectTo);
          // Clear the redirect cookie
          document.cookie =
            "redirect_to=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        }
      }

      router.push(redirectPath);
    }
  }, [isInitialized, isAuthenticated, router]);

  // Show loading while auth is initializing
  if (!isInitialized) {
    return <AuthLoading fullScreen={true} />;
  }

  // If already authenticated, show loading while redirecting
  if (isAuthenticated) {
    return <AuthLoading fullScreen={true} />;
  }

  const handleGoogleSignIn = async () => {
    try {
      const result = await dispatch(signInWithGoogle()).unwrap();

      if (result) {
        // Successfully signed in - redirect will be handled by the useEffect
        // that watches isAuthenticated state
      }
    } catch (err: any) {
      // Error is already stored in Redux state
      // eslint-disable-next-line no-console
      console.error("Sign in failed:", err);
    }
  };

  return (
    <div className="min-h-screen flex bg-black">
      {/* Left Side - Branding/Info */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-black via-neutral-950 to-neutral-900/50 p-6 lg:p-12 flex-col justify-between relative overflow-hidden ">
        {/* Animated gradient orbs */}
        <div className="absolute top-20 left-20 w-96 h-96 bg-gradient-to-br from-purple-600/30 via-pink-500/30 to-amber-500/30 rounded-full blur-3xl animate-pulse opacity-10" />
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-gradient-to-tr from-pink-500/20 via-purple-600/20 to-amber-500/20 rounded-full blur-3xl animate-pulse delay-1000" />
        {/* Logo */}
        <div className="flex items-center gap-3 z-10 flex-shrink-0">
          <Link href="/">
            <Logo className="" height={200} width={120} />
          </Link>
        </div>
        {/* Main Content */}
        <Image
          alt="Background illustration"
          className="w-full max-w-2xl px-4 lg:px-8 mt-8 lg:mt-20 object-contain self-start"
          height={900}
          src="/images/bg-signin.png"
          width={900}
        />
        <div className="flex-shrink-0">
          <div className="z-10 flex justify-between items-start gap-6 flex-wrap-reverse">
            <div className="min-w-[280px] max-w-lg flex-1">
              <h1 className="text-3xl  lg:text-4xl xl:text-5xl font-bold text-white mb-4 lg:mb-6 leading-tight">
                Kickstart your creativity with <br />{" "}
                <span
                  className="bg-gradient-to-r 
                            from-rose-600
                            via-amber-500
                            to-cyan-400
                            bg-clip-text 
                            text-transparent tracking-[0.5em]"
                >
                  VibeCut
                </span>
              </h1>
              <p className="text-base lg:text-lg text-neutral-400 leading-relaxed">
                Customize our videos by using Vibecut, changing the background
                music and text or adding a logo.
              </p>
            </div>
            <div className="flex-1 min-w-[200px] max-w-md">
              <Image
                alt="3D layers composition"
                className="w-full h-auto scale-110 lg:scale-125 drop-shadow-[-19px_50px_10px_rgba(0,0,0,0.7)] object-contain"
                height={900}
                src="/images/layers-comp-3d.png"
                width={900}
              />
            </div>
          </div>
        </div>
        {/* Decorative Elements */}
      </div>

      {/* Right Side - Sign In Form */}
      <div className="flex-1 flex items-center justify-center bg-neutral-950 p-8">
        <div className="w-full max-w-md">
          {/* Language Selector - Top Right */}
          <div className="flex justify-end mb-12">
            <div className="text-sm text-neutral-400 px-4 py-2 rounded-lg border border-neutral-800 cursor-pointer hover:border-neutral-700 hover:bg-neutral-900/50 transition-colors">
              English (US)
            </div>
          </div>

          {/* Sign In Content */}
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">
                Sign in or create an account
              </h2>
              <p className="text-neutral-400">Then start creating videos!</p>
            </div>

            {/* Sign In Buttons */}
            <div className="space-y-3">
              <Button
                className="w-full h-14 text-base font-medium bg-white text-neutral-900 hover:bg-neutral-100 transition-all shadow-lg hover:shadow-xl"
                isDisabled={isLoading}
                isLoading={isLoading}
                startContent={!isLoading && <FcGoogle className="text-2xl" />}
                onPress={handleGoogleSignIn}
              >
                {isLoading ? "Signing in..." : "Continue with Google"}
              </Button>

              {/* Placeholder buttons for future implementation */}
              <Button
                className="w-full h-14 text-base font-medium bg-neutral-900 text-neutral-500 border border-neutral-800 cursor-not-allowed hover:bg-neutral-900"
                isDisabled={true}
                startContent={
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 21 21">
                    <rect fill="#555" height="21" width="21" />
                    <rect fill="#666" height="10" width="10" y="11" />
                    <rect fill="#777" height="10" width="10" x="11" />
                    <rect fill="#888" height="10" width="10" x="11" y="11" />
                  </svg>
                }
              >
                Continue with Microsoft
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-neutral-800" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-neutral-950 text-neutral-500">
                    Or
                  </span>
                </div>
              </div>

              <Button
                className="w-full h-14 text-base font-medium bg-neutral-900 text-neutral-500 border border-neutral-800 cursor-not-allowed hover:bg-neutral-900"
                isDisabled={true}
                startContent={
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                  </svg>
                }
              >
                Continue with email
              </Button>
            </div>

            {error && (
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Footer Links */}
            <div className="pt-8 space-y-4">
              <div className="flex justify-center gap-6 text-sm">
                <a
                  className="text-primary hover:text-purple-300 hover:underline transition-colors"
                  href="#"
                >
                  Terms
                </a>
                <span className="text-neutral-700">|</span>
                <a
                  className="text-primary hover:text-purple-300 hover:underline transition-colors"
                  href="#"
                >
                  Privacy Statement
                </a>
                <span className="text-neutral-700">|</span>
                <a
                  className="text-primary hover:text-purple-300 hover:underline transition-colors"
                  href="#"
                >
                  Privacy Policy
                </a>
              </div>
              <div className="flex justify-center gap-6 text-sm text-neutral-600">
                <a
                  className="hover:text-purple-400 hover:underline transition-colors"
                  href="#"
                >
                  Account help
                </a>
                <span>© 2025 VibeCut</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* <FirebaseTest /> */}
    </div>
  );
}
