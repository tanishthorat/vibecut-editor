"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@heroui/react";
import { ArrowLeft, Monitor, Smartphone } from "lucide-react";

const MobileRestriction = () => {
  const [isMobile, setIsMobile] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);

    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  const allowedPaths = ["/", "/pricing"];
  const shouldShowRestriction = isMobile && !allowedPaths.includes(pathname);

  if (!shouldShowRestriction) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-black p-4">
      <div className="max-w-md text-center bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-700/30 p-8">
        <div className="mb-6 flex justify-center">
          <div className="relative">
            <Monitor className="h-16 w-16 text-primary-400" />
            <Smartphone className="h-8 w-8 text-gray-500 absolute -bottom-2 -right-2" />
          </div>
        </div>
        <h1 className="mb-4 text-2xl font-bold text-white">
          Bigger Screen, Better Creativity
        </h1>
        <p className="mb-6 text-gray-300 leading-relaxed">
          This section of Ascension Studio is optimized for desktop and tablet
          devices. For the best creative experience, please use a larger screen.
        </p>
        <div className="space-y-4">
          <div className="text-sm text-gray-400 bg-gray-800/50 rounded-lg p-3">
            <p>
              💡 <strong>Tip:</strong> Visit our landing page to explore
              features and learn more about Ascension Studio.
            </p>
          </div>
          <Button
            className="w-full bg-primary-500 text-black font-semibold hover:bg-primary-400 transition-all duration-200"
            startContent={<ArrowLeft className="h-4 w-4" />}
            onPress={() => router.push("/")}
          >
            Go to Home Page
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MobileRestriction;
