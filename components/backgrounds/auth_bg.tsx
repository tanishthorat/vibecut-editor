import Image from "next/image";
import React from "react";

import bgLogin from "@/public/images/background.png";

export default function AuthBackground({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="flex max-h-screen w-screen bg-black text-white relative overflow-y-auto">
        <div className="flex-1 flex-col w-screen">
          <div className="flex-1 overflow-auto bg-black" />
        </div>
        <div className="fixed inset-0 w-full h-full z-0">
          <div className="absolute inset-0 z-10 bg-black bg-opacity-50" />
          <Image
            fill
            priority
            alt="Background v"
            className="object-cover w-full h-full"
            src={bgLogin}
            onError={() => {
              throw new Error("Failed to load hero image");
            }}
          />
          <div className="absolute top-0 left-0 filter blur-[18.95px] mix-blend-screen ">
            <svg
              fill="none"
              height="583"
              viewBox="0 0 598 583"
              width="598"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g filter="url(#filter0_f_33_62)">
                <path
                  d="M297.387 74.8401C73.6239 250.383 18.2325 484.466 1.12424 544.267L-16.0445 -138.708L557.781 -230.972C572.072 -87.6449 508.838 -91.0435 297.387 74.8401Z"
                  fill="url(#paint0_radial_33_62)"
                  fillOpacity="0.5"
                />
              </g>
              <defs>
                <filter
                  colorInterpolationFilters="sRGB"
                  filterUnits="userSpaceOnUse"
                  height="851.022"
                  id="filter0_f_33_62"
                  width="651.533"
                  x="-53.9363"
                  y="-268.863"
                >
                  <feFlood floodOpacity="0" result="BackgroundImageFix" />
                  <feBlend
                    in="SourceGraphic"
                    in2="BackgroundImageFix"
                    mode="normal"
                    result="shape"
                  />
                  <feGaussianBlur
                    result="effect1_foregroundBlur_33_62"
                    stdDeviation="18.9459"
                  />
                </filter>
                <radialGradient
                  cx="0"
                  cy="0"
                  gradientTransform="translate(295.101 262.615) rotate(-138.232) scale(374.691 374.701)"
                  gradientUnits="userSpaceOnUse"
                  id="paint0_radial_33_62"
                  r="1"
                >
                  <stop offset="0.409332" stopColor="#9EFF3E" />
                  <stop offset="1" stopOpacity="0" />
                  <stop offset="1" stopColor="#2D2E32" stopOpacity="0" />
                </radialGradient>
              </defs>
            </svg>
          </div>
          <div className="absolute filter bottom-0 right-0 righ blur-[18.95px] mix-blend-screen">
            <svg
              fill="none"
              height="549"
              viewBox="0 0 614 549"
              width="614"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g filter="url(#filter0_f_38_29751)">
                <path
                  d="M508.16 300.65C332.617 524.413 98.5338 579.805 38.7332 596.913L721.708 614.082L813.971 40.2557C670.645 25.965 674.043 89.1992 508.16 300.65Z"
                  fill="url(#paint0_radial_38_29751)"
                  fillOpacity="0.5"
                />
              </g>
              <defs>
                <filter
                  colorInterpolationFilters="sRGB"
                  filterUnits="userSpaceOnUse"
                  height="651.533"
                  id="filter0_f_38_29751"
                  width="851.022"
                  x="0.841331"
                  y="0.440331"
                >
                  <feFlood floodOpacity="0" result="BackgroundImageFix" />
                  <feBlend
                    in="SourceGraphic"
                    in2="BackgroundImageFix"
                    mode="normal"
                    result="shape"
                  />
                  <feGaussianBlur
                    result="effect1_foregroundBlur_38_29751"
                    stdDeviation="18.9459"
                  />
                </filter>
                <radialGradient
                  cx="0"
                  cy="0"
                  gradientTransform="translate(320.385 302.936) rotate(48.2322) scale(374.691 374.701)"
                  gradientUnits="userSpaceOnUse"
                  id="paint0_radial_38_29751"
                  r="1"
                >
                  <stop offset="0.409332" stopColor="#9EFF3E" />
                  <stop offset="1" stopOpacity="0" />
                  <stop offset="1" stopColor="#2D2E32" stopOpacity="0" />
                </radialGradient>
              </defs>
            </svg>
          </div>
        </div>
        <div className="relative w-full h-screen flex justify-center z-10 py-16">
          {children}
        </div>
      </div>
    </>
  );
}
