import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";
import Image from "next/image";

import { HeartFilledIcon } from "../icons";

import { CONTACT_INFO } from "@/config/contact";

const SmoothScrollLink = ({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) => {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    if (href.includes("#")) {
      e.preventDefault();
      const [path, hash] = href.split("#");

      if (path === "" || path === window.location.pathname) {
        const element = document.getElementById(hash);

        if (element) {
          element.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      } else {
        router.push(href);
      }
    }
  };

  return (
    <Link className={className} href={href} onClick={handleClick}>
      {children}
    </Link>
  );
};

export default function Footer() {
  useEffect(() => {
    const handleHashScroll = () => {
      const hash = window.location.hash;

      if (hash) {
        const element = document.getElementById(hash.substring(1));

        if (element) {
          setTimeout(() => {
            element.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }, 100);
        }
      }
    };

    handleHashScroll();

    const handleHashChange = () => {
      handleHashScroll();
    };

    window.addEventListener("hashchange", handleHashChange);

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  return (
    <div className="w-full relative mt-0 mb-0">
      <div className="w-full relative flex justify-center">
        <div className="relative w-full h-auto flex flex-col items-center justify-center">
          {/* Footer Section */}
          <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-6 sm:py-8 lg:py-12 relative">
            {/* Background Image with Reduced Opacity */}

            {/* Main Footer Content */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-6 sm:mb-8 lg:mb-12 relative z-10">
              {/* Logo and Description */}
              <div className="col-span-1">
                <div className="flex items-center justify-center md:justify-start">
                  <div className="text-white font-bold flex mb-3 sm:mb-4 lg:mb-5">
                    <Image
                      alt="ascension studio logo"
                      className="h-7 sm:h-8 lg:h-9 w-auto object-contain"
                      height={200}
                      src={"/logo light primary Ascension.png"}
                      width={200}
                    />
                  </div>
                </div>
                <p className="text-neutral-400 text-xs sm:text-sm mb-4 sm:mb-6 text-center md:text-left">
                  The Ultimate AI for Creating Stunning Videos, Music &amp;
                  Images! Transform your creative process with cutting-edge AI
                  technology.
                </p>
              </div>

              {/* Quick Links */}
              <div className="col-span-1 text-center md:text-center">
                <h3 className="text-white font-semibold text-base sm:text-lg mb-3 sm:mb-4">
                  Quick Links
                </h3>
                <ul className="space-y-2 sm:space-y-3">
                  <li>
                    <Link
                      className="text-neutral-400 hover:text-primary-500 transition-colors text-sm sm:text-base"
                      href="/"
                    >
                      Home
                    </Link>
                  </li>
                  <li>
                    <SmoothScrollLink
                      className="text-neutral-400 hover:text-primary-500 transition-colors text-sm sm:text-base"
                      href="/#features"
                    >
                      Features
                    </SmoothScrollLink>
                  </li>
                  <li>
                    <Link
                      className="text-neutral-400 hover:text-primary-500 transition-colors text-sm sm:text-base"
                      href="/pricing"
                    >
                      Pricing
                    </Link>
                  </li>
                  <li>
                    <SmoothScrollLink
                      className="text-neutral-400 hover:text-primary-500 transition-colors text-sm sm:text-base"
                      href="/#gallery"
                    >
                      Gallery
                    </SmoothScrollLink>
                  </li>
                </ul>
              </div>

              {/* Contact Us */}
              <div className="col-span-1 text-center md:text-right">
                <h3 className="text-white font-semibold text-base sm:text-lg mb-3 sm:mb-4">
                  Contact Us
                </h3>
                <ul className="space-y-2 sm:space-y-3">
                  <li className="flex items-start justify-center md:justify-end">
                    <svg
                      className="mr-2 text-primary-500 mt-1 flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5"
                      fill="none"
                      height="20"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                      width="20"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span className="text-neutral-400 text-xs sm:text-sm lg:text-base">
                      Los Angeles, CA
                    </span>
                  </li>
                  <li className="flex items-start justify-center md:justify-end">
                    <svg
                      className="mr-2 text-primary-500 mt-1 flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5"
                      fill="none"
                      height="20"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                      width="20"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M22 17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.5C2 7 4 5 6.5 5H18c2.2 0 4 1.8 4 4v8Z" />
                      <polyline points="15,9 18,9 18,11" />
                      <path d="M6.5 5C9 5 11 7 11 9.5V17" />
                      <line x1="6" x2="7" y1="10" y2="10" />
                    </svg>
                    <span className="text-neutral-400 text-xs sm:text-sm lg:text-base break-all">
                      {CONTACT_INFO.supportEmail}
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Bottom Footer */}
            <div className="pt-4 sm:pt-6 lg:pt-8 border-t border-neutral-800 flex flex-col md:flex-row justify-between items-center space-y-3 sm:space-y-4 md:space-y-0">
              <div className="text-neutral-500 text-xs sm:text-sm text-center md:text-left">
                © 2025 Ascension Studio. All rights reserved. • Made with{" "}
                <HeartFilledIcon
                  className="inline text-primary-500 mx-1"
                  size={14}
                />{" "}
                for creators worldwide
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
