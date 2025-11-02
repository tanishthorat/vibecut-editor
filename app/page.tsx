"use client";

import React from "react";
import { Button } from "@heroui/button";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { useAppSelector } from "@/store";
import { Logo } from "@/components/logo";

export default function Home() {
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  const handleGetStarted = () => {
    if (isAuthenticated) {
      router.push("/projects");
    } else {
      router.push("/signin");
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="border-b border-neutral-800/50 bg-black/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link className="flex items-center gap-2" href="/">
            <Logo height={100} width={100} />
          </Link>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <Button
                className="bg-primary text-black font-semibold hover:bg-primary/90"
                size="md"
                onPress={() => router.push("/projects")}
              >
                Go to Projects
              </Button>
            ) : (
              <Button
                className="bg-primary text-black font-semibold hover:bg-primary/90"
                size="md"
                onPress={() => router.push("/signin")}
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />

        <div className="max-w-5xl mx-auto px-6 py-20 lg:py-32 relative">
          <div className="text-center space-y-8">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
              Online Video Editor
            </h1>
            <p className="text-xl md:text-2xl text-neutral-400 max-w-3xl mx-auto">
              Create your own video and edit it in any way on both your phone
              and computer
            </p>
            <div className="pt-4">
              <Button
                className="h-14 px-10 text-lg font-semibold bg-primary text-black hover:bg-primary/90 shadow-lg shadow-primary/20"
                size="lg"
                onPress={handleGetStarted}
              >
                Get Started
              </Button>
            </div>
          </div>

          {/* Preview Image Placeholder */}
          <div className="mt-16 rounded-2xl overflow-hidden border border-neutral-800 bg-gradient-to-br from-neutral-900 to-neutral-950 shadow-2xl">
            <div className="aspect-video flex items-center justify-center relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent" />
              <svg
                className="w-24 h-24 text-neutral-700"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-6 py-20 lg:py-32">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
          <div className="space-y-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <svg
                className="w-6 h-6 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white">
              All-in-one video editor
            </h3>
            <p className="text-neutral-400 leading-relaxed">
              Make your own video from scratch, edit it and add music — all in
              one screen with our seamless multi-track timeline.
            </p>
          </div>

          <div className="space-y-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <svg
                className="w-6 h-6 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white">
              Works on all devices
            </h3>
            <p className="text-neutral-400 leading-relaxed">
              VibeCut works right in your browser on any device including Mac,
              Windows, Android and iOS. No downloads needed.
            </p>
          </div>

          <div className="space-y-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <svg
                className="w-6 h-6 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white">
              No experience needed
            </h3>
            <p className="text-neutral-400 leading-relaxed">
              We have made the interface truly user-friendly and easy-to-use, so
              you don&apos;t need any experience in editing.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="border-t border-neutral-800/50">
        <div className="max-w-4xl mx-auto px-6 py-20 lg:py-32 text-center">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Ready to create your own video?
          </h2>
          <p className="text-xl text-neutral-400 mb-10">
            Let&apos;s do it with our online video editor!
          </p>
          <Button
            className="h-14 px-10 text-lg font-semibold bg-primary text-black hover:bg-primary/90 shadow-lg shadow-primary/20"
            size="lg"
            onPress={handleGetStarted}
          >
            Get Started
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-neutral-800/50 bg-neutral-950">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <Logo height={32} width={64} />
              <span className="text-neutral-500 text-sm">
                © 2025 VibeCut. All rights reserved.
              </span>
            </div>
            <div className="flex items-center gap-8 text-sm text-neutral-400">
              <a
                className="hover:text-primary transition-colors"
                href="#"
                rel="noopener noreferrer"
                target="_blank"
              >
                Terms
              </a>
              <a
                className="hover:text-primary transition-colors"
                href="#"
                rel="noopener noreferrer"
                target="_blank"
              >
                Privacy
              </a>
              <a
                className="hover:text-primary transition-colors"
                href="#"
                rel="noopener noreferrer"
                target="_blank"
              >
                Help
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
