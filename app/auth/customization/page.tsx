"use client";

import React, { useState } from "react";
import { Button } from "@heroui/button";
import { HiArrowLeft, HiArrowRight } from "react-icons/hi2";
import { useRouter } from "next/navigation";

import OnboardingBackground from "@/components/backgrounds/onboarding_bg";
import { b1, b2, b3, h5 } from "@/components/primitives";

const RoleSelection: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<string | null>("");
  const router = useRouter();

  const roles = [
    {
      id: "director",
      title: "Director",
      description: "Shape AI-generated scenes into cinematic masterpieces.",
      icon: (
        <div className="flex items-center justify-center mb-3">
          <svg
            className="mx-auto"
            fill="none"
            height="24"
            viewBox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g clipPath="url(#clip0_46_30500)">
              <path
                d="M24.5 0.5H23.5V1.5H1.5V0.5H0.5V13.807L11.399 19.368L1.34 24.5H3.54L12.5 19.929L21.46 24.5H23.661L13.601 19.367L24.5 13.806V0.5ZM1.5 9.5H23.5V12.998C22.385 13.357 18.376 14.5 12.5 14.5C6.624 14.5 2.615 13.357 1.5 12.998V9.5ZM23.5 2.5V8.5H1.5V2.5H23.5ZM4.656 14.803C6.619 15.17 9.273 15.5 12.5 15.5C15.727 15.5 18.381 15.17 20.344 14.803L12.5 18.805L4.656 14.803Z"
                fill={selectedRole === "director" ? "#9EFF3E" : "white"}
              />
            </g>
            <defs>
              <clipPath id="clip0_46_30500">
                <rect
                  fill="white"
                  height="24"
                  transform="translate(0.5 0.5)"
                  width="24"
                />
              </clipPath>
            </defs>
          </svg>
        </div>
      ),
    },
    {
      id: "screenwriter",
      title: "Screenwriter",
      description:
        "Transform your script into a visually stunning movie trailer.",
      icon: (
        <div className="flex items-center justify-center mb-3">
          <svg
            className="mx-auto"
            fill="none"
            height="24"
            viewBox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g clipPath="url(#clip0_46_30498)">
              <path
                d="M13.888 13.539H8.5V12.539H14.965C14.593 12.846 14.231 13.176 13.888 13.539ZM8.5 16.539H11.711C11.906 16.193 12.118 15.865 12.334 15.539H8.5V16.539ZM5.72 23.5H9.5V24.5H3.5C1.846 24.5 0.5 23.154 0.5 21.5V18.5H5.5V3.5C5.5 1.846 6.846 0.5 8.5 0.5H21.5C23.154 0.5 24.5 1.846 24.5 3.5V6.5H20.5V9.825C20.171 9.901 19.839 9.989 19.5 10.095V6.5H10.5V3.5C10.5 2.397 9.603 1.5 8.5 1.5C7.397 1.5 6.5 2.397 6.5 3.5V21.5C6.5 22.271 6.199 22.968 5.72 23.5ZM10.734 1.5C11.21 2.031 11.5 2.732 11.5 3.5V5.5H23.5V3.5C23.5 2.397 22.603 1.5 21.5 1.5H10.734ZM3.5 23.5C4.603 23.5 5.5 22.603 5.5 21.5V19.5H1.5V21.5C1.5 22.603 2.397 23.5 3.5 23.5ZM24.525 11.433C23.837 13.973 23.37 17.238 20.274 19.866C18.041 21.652 15.693 22.469 12.683 22.5C12.563 23.175 12.5 23.847 12.5 24.501H11.5C11.5 20.675 13.524 16.263 16.312 14.011C19.284 11.685 22.065 11.409 24.525 11.434V11.433ZM23.24 12.45C21.448 12.544 19.082 13.059 16.94 14.788C15.309 16.106 13.961 18.231 13.193 20.515C14.461 19.123 17.232 16.385 21 14.501C18.574 16.318 14.926 20.189 13.761 21.447C16.038 21.257 17.853 20.522 19.649 19.085C21.949 17.244 22.791 14.242 23.24 12.45ZM17.499 9.501H8.5V10.501H17.5L17.499 9.501Z"
                fill={selectedRole === "screenwriter" ? "#9EFF3E" : "white"}
              />
            </g>
            <defs>
              <clipPath id="clip0_46_30498">
                <rect
                  fill="white"
                  height="24"
                  transform="translate(0.5 0.5)"
                  width="24"
                />
              </clipPath>
            </defs>
          </svg>
        </div>
      ),
    },
    {
      id: "cinematographer",
      title: "Cinematographer",
      description: "Craft breathtaking AI-assisted visuals for trailers.",
      icon: (
        <div className="flex items-center justify-center mb-3">
          <svg
            className="mx-auto"
            fill="none"
            height="24"
            viewBox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g clipPath="url(#clip0_46_30496)">
              <path
                d="M6.20592 9.99997L24.1839 5.48297L23.4009 1.96197C23.1129 0.613972 21.7799 -0.250028 20.4159 0.0449723L2.47792 4.57797C1.15392 4.83597 0.246921 6.23797 0.557921 7.55497L1.49992 11.604V24H24.4999V9.99997H6.20592ZM9.51292 8.13797L5.00392 9.27097L8.32392 4.13097L12.8329 2.99097L9.51292 8.13797ZM14.2559 2.63197L18.8849 1.46197L15.6419 6.59797L10.9329 7.78097L14.2559 2.63197ZM22.4229 2.17397L22.9959 4.74997L17.0469 6.24497L20.2909 1.10597L20.6409 1.01797C21.5379 0.768972 22.2729 1.46697 22.4229 2.17397ZM2.70392 5.55197L6.90092 4.49097L3.59192 9.61297L3.60592 9.62197L2.14192 9.98997L1.53392 7.33797C1.35992 6.52797 1.87792 5.72997 2.70392 5.55197ZM23.4999 23H2.49992V11H23.4999V23Z"
                fill={selectedRole === "cinematographer" ? "#9EFF3E" : "white"}
              />
            </g>
            <defs>
              <clipPath id="clip0_46_30496">
                <rect
                  fill="white"
                  height="24"
                  transform="translate(0.5)"
                  width="24"
                />
              </clipPath>
            </defs>
          </svg>
        </div>
      ),
    },
    {
      id: "other",
      title: "Other",
      description: "Explore AI-driven trailer and movie-making in your way!",
      icon: (
        <div className="flex items-center justify-center mb-3">
          <svg
            className="mx-auto"
            fill="none"
            height="24"
            viewBox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g clipPath="url(#clip0_46_30489)">
              <path
                d="M11 23H5.5V10H6C6.276 10 6.5 9.776 6.5 9.5C6.5 9.224 6.276 9 6 9H4.5C2.294 9 0.5 10.794 0.5 13V20C0.5 22.206 2.294 24 4.5 24H11C11.276 24 11.5 23.776 11.5 23.5C11.5 23.224 11.276 23 11 23ZM1.5 15H4.5V18H1.5V15ZM4.5 10V14H1.5V13C1.5 11.346 2.846 10 4.5 10ZM1.5 20V19H4.5V23C2.846 23 1.5 21.654 1.5 20ZM20 0H13C10.519 0 8.5 2.019 8.5 4.5V9.5C8.5 11.981 10.519 14 13 14H14C14.276 14 14.5 13.776 14.5 13.5C14.5 13.224 14.276 13 14 13H13C12.098 13 11.276 12.654 10.655 12.091L16.28 7.155C16.481 6.988 16.77 7.003 16.952 7.184L17.425 7.662C18.009 8.247 18.962 8.247 19.546 7.662L23.425 3.783C23.474 4.015 23.5 4.255 23.5 4.501V9.501C23.5 9.777 23.724 10.001 24 10.001C24.276 10.001 24.5 9.777 24.5 9.501V4.5C24.5 2.019 22.481 0 20 0ZM18.839 6.954C18.645 7.149 18.328 7.15 18.134 6.956L17.661 6.478C17.109 5.925 16.239 5.886 15.63 6.394L10.016 11.32C9.691 10.789 9.5 10.167 9.5 9.5V4.5C9.5 2.57 11.07 1 13 1H20C21.296 1 22.428 1.71 23.033 2.76L18.839 6.954ZM13.5 4C13.5 4.552 13.052 5 12.5 5C11.948 5 11.5 4.552 11.5 4C11.5 3.448 11.948 3 12.5 3C13.052 3 13.5 3.448 13.5 4ZM22 12H19C17.621 12 16.5 13.122 16.5 14.5V19.505C16.082 19.19 15.563 19 15 19C13.621 19 12.5 20.122 12.5 21.5C12.5 22.878 13.621 24 15 24C16.379 24 17.5 22.878 17.5 21.5V14.5C17.5 13.673 18.173 13 19 13H22C22.827 13 23.5 13.673 23.5 14.5V19.505C23.082 19.19 22.563 19 22 19C20.621 19 19.5 20.122 19.5 21.5C19.5 22.878 20.621 24 22 24C23.379 24 24.5 22.878 24.5 21.5V14.5C24.5 13.122 23.379 12 22 12ZM15 23C14.173 23 13.5 22.327 13.5 21.5C13.5 20.673 14.173 20 15 20C15.827 20 16.5 20.673 16.5 21.5C16.5 22.327 15.827 23 15 23ZM22 23C21.173 23 20.5 22.327 20.5 21.5C20.5 20.673 21.173 20 22 20C22.827 20 23.5 20.673 23.5 21.5C23.5 22.327 22.827 23 22 23Z"
                fill={selectedRole === "other" ? "#9EFF3E" : "white"}
              />
            </g>
            <defs>
              <clipPath id="clip0_46_30489">
                <rect
                  fill="white"
                  height="24"
                  transform="translate(0.5)"
                  width="24"
                />
              </clipPath>
            </defs>
          </svg>
        </div>
      ),
    },
  ];

  return (
    <div className="w-screen h-screen fixed flex items-center justify-center overflow-hidden">
      <OnboardingBackground>
        <div className="relative z-20 flex flex-col items-center justify-center text-white px-6 max-w-[560px] w-full mx-auto h-screen">
          <h1 className={h5({ class: "font-semibold text-center" })}>
            Let&apos;s get to know you better
          </h1>
          <p className={b2({ class: "font-normal text-center" })}>
            Tell us your role so we can customize your experience.
          </p>
          <div className="grid grid-cols-2 gap-6 w-full mt-14">
            {roles.map((role) => (
              <Button
                key={role.id}
                className="h-full p-6 rounded-[36px] backdrop-blur-[5.800000190734863px] bg-[#1A1A1A] bg-opacity-50 border"
                style={
                  selectedRole === role.id
                    ? {
                        background:
                          "linear-gradient(#1A1A1A, #1A1A1A) padding-box, linear-gradient(180deg, rgba(158, 255, 62, 0.75) 25%, rgba(158, 255, 62, 0.25) 75%) border-box",
                        border: "1px solid transparent",
                      }
                    : {}
                }
                variant="bordered"
                onPress={() => setSelectedRole(role.id)}
              >
                <div className="flex flex-col w-full gap-2">
                  {role.icon}
                  <div className="flex flex-col w-full gap-1">
                    <p
                      className={b1({
                        class: `text-center font-semibold ${selectedRole === role.id ? "text-primary-500" : ""}`,
                      })}
                    >
                      {role.title}
                    </p>
                    <p
                      className={b3({
                        class: `text-center text-wrap ${selectedRole === role.id ? "text-primary-500" : ""}`,
                      })}
                    >
                      {role.description}
                    </p>
                  </div>
                </div>
              </Button>
            ))}
          </div>
          <div className="flex justify-between w-full mt-20">
            <Button
              className={b2({
                class:
                  "rounded-[36px] w-full h-12 max-w-44 py-3 border-secondary-100 font-semibold",
              })}
              startContent={<HiArrowLeft />}
              variant="bordered"
              onPress={() => {
                router.back();
              }}
            >
              Back
            </Button>
            <Button
              className={b2({
                class:
                  "rounded-[36px] w-auto h-12  py-3 border-secondary-100 font-semibold",
              })}
              variant="bordered"
              onPress={() => {
                router.push("/auth/discovery");
              }}
            >
              Skip
            </Button>
            <Button
              className={b2({
                class:
                  "rounded-[36px] w-full h-12 max-w-44 py-3 bg-primary-500 text-black font-semibold disabled:bg-primary-800",
              })}
              disabled={!selectedRole}
              endContent={<HiArrowRight />}
              variant="bordered"
              onPress={() => {
                router.push("/auth/discovery");
              }}
            >
              Next
            </Button>
          </div>
        </div>
      </OnboardingBackground>
    </div>
  );
};

export default RoleSelection;
