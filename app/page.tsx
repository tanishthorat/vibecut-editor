"use client";

import React from "react";
import { Button } from "@heroui/button";
import { useRouter } from "next/navigation";
import { FiVideo, FiUpload, FiEdit, FiDownload } from "react-icons/fi";

import { useAppSelector } from "@/store";

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  const handleGetStarted = () => {
    if (isAuthenticated) {
      router.push("/projects");
    } else {
      router.push("/signin");
    }
  };

  const features = [
    {
      icon: <FiUpload className="text-3xl" />,
      title: "Upload Media",
      description: "Import videos, images, and audio files with ease",
    },
    {
      icon: <FiEdit className="text-3xl" />,
      title: "Edit & Customize",
      description: "Add text, trim clips, adjust timing and effects",
    },
    {
      icon: <FiVideo className="text-3xl" />,
      title: "Real-time Preview",
      description: "See your changes instantly with our live preview",
    },
    {
      icon: <FiDownload className="text-3xl" />,
      title: "Export & Share",
      description: "Download your finished videos in high quality",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-neutral-950 to-neutral-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-neutral-400">
              Professional Video Editor
            </h1>
            <p className="text-xl md:text-2xl text-neutral-400 mb-8 max-w-3xl mx-auto">
              Create stunning videos with our powerful online editor. No
              downloads required.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                className="h-14 px-8 text-lg font-semibold bg-blue-600 text-white hover:bg-blue-700"
                size="lg"
                onPress={handleGetStarted}
              >
                {isAuthenticated ? "Go to Editor" : "Get Started Free"}
              </Button>
              {isAuthenticated && user && (
                <p className="text-neutral-400 text-sm">
                  Welcome back, {user.displayName || user.email}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="p-6 rounded-xl bg-neutral-900/50 border border-neutral-800 hover:border-neutral-700 transition-colors"
            >
              <div className="text-blue-500 mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-neutral-400 text-sm">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-12 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Create?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Start editing your videos today - it&apos;s free to get started
          </p>
          <Button
            className="h-14 px-8 text-lg font-semibold bg-white text-blue-600 hover:bg-neutral-100"
            size="lg"
            onPress={handleGetStarted}
          >
            {isAuthenticated ? "Open Editor" : "Sign In with Google"}
          </Button>
        </div>
      </div>
    </div>
  );
}
