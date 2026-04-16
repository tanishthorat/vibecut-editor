"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@heroui/react";
import { useRouter } from "next/navigation";

import { b1, b2, h3 } from "@/components/primitives";

interface Star {
  id: number;
  top: number;
  left: number;
  scale: number;
  duration: number;
  delay: number;
}

interface ShootingStar {
  id: number;
  top: number;
  left: number;
  rotation: number;
  duration: number;
  delay: number;
}

export default function NotFound() {
  const router = useRouter();
  const [stars, setStars] = useState<Star[]>([]);
  const [shootingStars, setShootingStars] = useState<ShootingStar[]>([]);

  useEffect(() => {
    const newStars = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      top: Math.random() * 100,
      left: Math.random() * 100,
      scale: Math.random() * 0.5 + 0.5,
      duration: Math.random() * 20 + 10,
      delay: Math.random() * 5,
    }));

    const newShootingStars = Array.from({ length: 5 }, (_, i) => ({
      id: i,
      top: Math.random() * 100,
      left: Math.random() * 100,
      rotation: Math.random() * 360,
      duration: Math.random() * 3 + 2,
      delay: Math.random() * 5,
    }));

    setStars(newStars);
    setShootingStars(newShootingStars);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="flex flex-col items-center justify-center h-screen relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-black via-purple-900/20 to-black" />

          <div className="absolute inset-0">
            {stars.map((star) => (
              <div
                key={star.id}
                className="absolute w-1 h-1 bg-white rounded-full"
                style={{
                  top: `${star.top}%`,
                  left: `${star.left}%`,
                  animation: `twinkle ${Math.random() * 3 + 2}s infinite, moveStar ${star.duration}s linear infinite`,
                  transform: `scale(${star.scale})`,
                  animationDelay: `${star.delay}s`,
                }}
              />
            ))}
          </div>

          <div className="absolute inset-0">
            {shootingStars.map((star) => (
              <div
                key={star.id}
                className="absolute w-1 h-1 bg-white rounded-full"
                style={{
                  top: `${star.top}%`,
                  left: `${star.left}%`,
                  animation: `shootStar ${star.duration}s linear infinite`,
                  transform: `rotate(${star.rotation}deg)`,
                  animationDelay: `${star.delay}s`,
                }}
              />
            ))}
          </div>

          <div className="absolute inset-0 bg-gradient-radial from-transparent via-transparent to-black/50 animate-pulse" />
        </div>

        <div className="relative z-10 text-center">
          <h1 className={h3({ class: "text-white mb-2" })}>404</h1>
          <h2 className={b1({ class: "text-white mb-2" })}>Lost in Space</h2>
          <p className={b2({ class: "text-neutral-400 mb-8 max-w-md" })}>
            The page you&apos;re looking for seems to have drifted off into the
            void. Let&apos;s get you back to safety.
          </p>
          <div className="flex gap-4 w-full justify-center">
            <Button
              className={b2({
                class: "rounded-[36px] px-8 py-3 border-secondary-100",
              })}
              variant="bordered"
              onPress={() => router.back()}
            >
              Go Back
            </Button>
            <Button
              className={b2({
                class: "rounded-[36px] px-8 py-3 border-secondary-100",
              })}
              variant="bordered"
              onPress={() => router.replace("/dashboard")}
            >
              Go Home
            </Button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes twinkle {
          0% {
            opacity: 0.2;
          }
          50% {
            opacity: 1;
          }
          100% {
            opacity: 0.2;
          }
        }

        @keyframes moveStar {
          0% {
            transform: translateY(0) translateX(0);
          }
          100% {
            transform: translateY(-100vh) translateX(-100vw);
          }
        }

        @keyframes shootStar {
          0% {
            transform: translateX(0) translateY(0) rotate(45deg);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          70% {
            opacity: 1;
          }
          100% {
            transform: translateX(100vw) translateY(100vh) rotate(45deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
