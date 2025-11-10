"use client";

import React, { useState, useEffect, useRef } from "react";
import { Button as HeroUIButton } from "@heroui/button";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { TiLocationArrow } from "react-icons/ti";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/all";
import Image from "next/image";

import Button from "@/components/Button";
import { useAppSelector } from "@/store";
import { Logo } from "@/components/logo";
gsap.registerPlugin(ScrollTrigger);

// Hero Component
const Hero = () => {
  const [currentIndex, setCurrentIndex] = useState(1);
  const [hasClicked, setHasClicked] = useState(false);
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [loadedVideos, setLoadedVideos] = useState(0);

  const totalVideos = 4;
  const nextVdRef = useRef<HTMLVideoElement>(null);

  const handleVideoLoad = () => {
    setLoadedVideos((prev) => prev + 1);
  };

  const handleVideoError = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    console.error("Video failed to load:", e);
    setLoadedVideos((prev) => prev + 1); // Still increment to prevent infinite loading
  };

  useEffect(() => {
    if (loadedVideos >= 3) {
      setLoading(false);
    }

    // Fallback: hide loading after 3 seconds
    const timer = setTimeout(() => {
      setLoading(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [loadedVideos]);

  const handleMiniVdClick = () => {
    setHasClicked(true);

    setCurrentIndex((prevIndex) => (prevIndex % totalVideos) + 1);
  };

  useGSAP(
    () => {
      if (hasClicked) {
        gsap.set("#next-video", { visibility: "visible" });
        gsap.to("#next-video", {
          transformOrigin: "center center",
          scale: 1,
          width: "100%",
          height: "100%",
          duration: 1,
          ease: "power1.inOut",
          // onStart: () => nextVdRef.current?.play(),
        });
        gsap.from("#current-video", {
          transformOrigin: "center center",
          scale: 0,
          duration: 1.5,
          ease: "power1.inOut",
        });
      }
    },
    {
      dependencies: [currentIndex],
      revertOnUpdate: true,
    },
  );

  useGSAP(() => {
    gsap.set("#video-frame", {
      clipPath: "polygon(14% 0, 72% 0, 88% 90%, 0 95%)",
      borderRadius: "0% 0% 40% 10%",
    });
    gsap.from("#video-frame", {
      clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
      borderRadius: "0% 0% 0% 0%",
      ease: "power1.inOut",
      scrollTrigger: {
        trigger: "#video-frame",
        start: "center center",
        end: "bottom center",
        scrub: true,
      },
    });
  });

  const getVideoSrc = (index: number) => {
    const videos = [
      "/videos/Animated_UI_Controls_Demo.mp4",
      "/videos/Scene-3.mp4",
      "/videos/Scene-4.mp4",
      "/videos/Gen_AI_1.mp4",
    ];

    return videos[index - 1] || videos[0];
  };

  return (
    <div className="relative h-dvh w-screen overflow-x-hidden">
      {loading && (
        <div className="flex-center absolute z-[100] h-dvh w-screen overflow-hidden bg-neutral-950">
          <div className="three-body">
            <div className="three-body__dot" />
            <div className="three-body__dot" />
            <div className="three-body__dot" />
          </div>
        </div>
      )}

      <div
        className="relative z-10 h-dvh w-screen overflow-hidden rounded-lg bg-blue-75"
        id="video-frame"
      >
        <div>
          {/* <div className="mask-clip-path absolute-center absolute z-50 size-64 cursor-pointer overflow-hidden rounded-lg">
            <div
              className="origin-center scale-50 opacity-0 transition-all duration-500 ease-in hover:scale-100 hover:opacity-100"
              onClick={handleMiniVdClick}
            >
              <video
                ref={nextVdRef}
                loop
                muted
                className="size-64 origin-center scale-150 object-cover object-center"
                id="current-video"
                src={getVideoSrc((currentIndex % totalVideos) + 1)}
                onError={handleVideoError}
                onLoadedData={handleVideoLoad}
              />
            </div>
          </div> */}

          <video
            ref={nextVdRef}
            loop
            muted
            className="absolute-center invisible absolute z-20 size-64 object-cover object-center brightness-50"
            id="next-video"
            src={getVideoSrc(currentIndex)}
            onError={handleVideoError}
            onLoadedData={handleVideoLoad}
          />
          <video
            autoPlay
            loop
            muted
            className="absolute left-0 top-0 size-full object-cover object-center brightness-50"
            src={getVideoSrc(
              currentIndex === totalVideos - 1 ? 1 : currentIndex,
            )}
            onError={handleVideoError}
            onLoadedData={handleVideoLoad}
          />
        </div>

        <h1
          className="special-font hero-heading absolute bottom-5 right-5 z-40 bg-gradient-to-r 
                            from-rose-600
                            via-amber-500
                            to-cyan-400
                            bg-clip-text 
                            text-transparent"
        >
          VIBE<b>C</b>UT.
        </h1>

        <div className="absolute left-0 top-0 z-40 size-full">
          <div className="mt-24 px-5 sm:px-10">
            <h1 className="special-font hero-heading text-blue-100">
              CR<b>E</b>ATE <br /> STUNNING <br /> V<b>I</b>DEOS
            </h1>

            <p className="mb-5 max-w-72 font-robert-regular text-blue-100">
              Enter the Creative Frontier <br />
              Master Precision. Dominate Creativity.
            </p>
            <Button
              containerClass=" bg-gradient-to-r 
                            from-rose-600
                            to-amber-500
                           flex-center gap-1 text-white"
              id="watch-trailer"
              leftIcon={<TiLocationArrow size={24} />}
              title="Start Creating"
              onClick={() => router.push("/projects")}
            />
          </div>
        </div>
      </div>

      <h1 className="special-font hero-heading absolute bottom-5 right-5 text-white">
        VIBE<b>C</b>UT.
      </h1>
    </div>
  );
};

export default function Home() {
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const [isNavVisible, setIsNavVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  const handleGetStarted = () => {
    if (isAuthenticated) {
      router.push("/projects");
    } else {
      router.push("/signin");
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY === 0) {
        setIsNavVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsNavVisible(false);
      } else {
        setIsNavVisible(true);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden">
      {/* Floating Navigation */}
      <nav
        className={`fixed max-w-screen-lg mx-auto top-4 inset-x-6 z-50 transition-all duration-500 ${
          isNavVisible
            ? "translate-y-0 opacity-100"
            : "-translate-y-32 opacity-0"
        } ${lastScrollY > 0 ? "bg-black/70 backdrop-blur-lg  rounded-2xl" : ""}`}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link className="flex items-center gap-2" href="/">
            <Logo height={80} width={120} />
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <a
              className="text-sm uppercase tracking-wider hover:text-primary transition-colors relative group"
              href="#features"
            >
              Features
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
            </a>
            <a
              className="text-sm uppercase tracking-wider hover:text-primary transition-colors relative group"
              href="#about"
            >
              About
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
            </a>
            <a
              className="text-sm uppercase tracking-wider hover:text-primary transition-colors relative group"
              href="/"
            >
              Home
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
            </a>
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <HeroUIButton
                className="bg-primary text-black font-semibold hover:bg-primary/90 rounded-full px-6"
                size="md"
                onPress={() => router.push("/projects")}
              >
                Dashboard
              </HeroUIButton>
            ) : (
              <HeroUIButton
                className="bg-primary text-black font-semibold hover:bg-primary/90 rounded-full px-6 flex items-center gap-2"
                size="md"
                onPress={() => router.push("/signin")}
              >
                Get Started
                <TiLocationArrow className="text-lg" />
              </HeroUIButton>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section - Valorant Style */}
      <Hero />

      {/* About Section */}
      <div
        className="relative min-h-screen w-screen py-32 bg-gradient-to-b from-black to-neutral-900"
        id="about"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-sm uppercase tracking-widest text-primary mb-4">
              Welcome to VibeCut
            </p>
            <h2 className="text-5xl md:text-7xl font-black uppercase leading-tight">
              WE ARE <span className="text-primary">VIBE</span>CUT <br />
              <span className="text-4xl md:text-6xl text-neutral-400">
                CREATE ANYWHERE, ANYTIME
              </span>
            </h2>
            <p className="text-xl text-neutral-400 mt-8 max-w-3xl mx-auto">
              A professional-grade video editor built for the web
            </p>
            <p className="text-lg text-neutral-500 mt-4 max-w-3xl mx-auto">
              Blend your style and creativity on a global platform. You have
              unlimited possibilities to create and share your vision using
              powerful tools and intuitive features.
            </p>
          </div>

          {/* Image Showcase */}
          <div className="relative h-[60vh] w-full max-w-4xl mx-auto">
            <div className="absolute inset-0 rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
              <div className="w-full h-full bg-gradient-to-br from-primary/80 via-amber-500/50 to-rose-900/80 flex items-center justify-center">
                <Image
                  alt="Video Editor Interface"
                  className="w-full h-full object-cover opacity-80 drop-shadow-[-19px_50px_20px_rgba(0,0,0,0.7)]"
                  layout="fill"
                  objectFit="cover"
                  src="/images/cotrols.png"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section - Bento Grid */}
      <div className="relative bg-black py-32" id="features">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-16">
            <p className="text-sm uppercase tracking-widest text-primary mb-4">
              CREATIVITY IS YOUR GREATEST WEAPON
            </p>
            <p className="text-lg text-neutral-400 max-w-2xl">
              More than just cuts and transitions, you&apos;ll discover tools
              armed with adaptive, swift, and powerful features that create
              opportunities to let your creativity shine.
            </p>
          </div>

          {/* Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Large Feature */}
            <div className="md:col-span-2 relative group overflow-hidden rounded-2xl border border-white/10 0 p-8 h-[400px] hover:border-primary/50 transition-all duration-300">
              <div className="relative z-10 h-full flex flex-col justify-between opacity-90">
                <div>
                  <h3 className="text-4xl md:text-6xl font-black uppercase mb-4">
                    DE<span className="text-primary">F</span>Y THE LI
                    <span className="text-primary">M</span>ITS
                  </h3>
                  <p className="text-lg text-neutral-400 max-w-xl">
                    Create stunning videos with our multi-track timeline,
                    advanced effects, and professional-grade tools. All in your
                    browser.
                  </p>
                </div>
              </div>
              <div className="absolute inset-0 bg-[url('/images/layer-text.png')] bg-fill bg-center opacity-50 group-hover:opacity-70 transition-opacity" />
            </div>

            {/* Medium Features */}
            <div className="relative group overflow-hidden rounded-2xl border border-white/10  p-8 h-[300px] hover:border-primary/50 transition-all duration-300">
              <div className="relative z-10 h-full flex flex-col justify-between opacity-90 ">
                <div>
                  <h3 className="text-3xl md:text-5xl font-black uppercase mb-4">
                    <span className="text-primary">A</span>I P
                    <span className="text-primary">O</span>WERED
                  </h3>
                  <p className="text-base text-neutral-400">
                    Unique features with AI capabilities that redefine video
                    editing. Master the tools, build your vision.
                  </p>
                </div>
              </div>
              <div className="absolute inset-0 bg-[url('/images/layer-video.png')] bg-cover bg-center opacity-50 group-hover:opacity-70 transition-opacity" />
            </div>

            <div className="relative group overflow-hidden rounded-2xl border border-white/10  p-8 h-[300px] hover:border-primary/50 transition-all duration-300">
              <div className="relative z-10 h-full flex flex-col justify-between opacity-90">
                <div>
                  <h3 className="text-3xl md:text-5xl font-black uppercase mb-4">
                    C<span className="text-primary">L</span>OUD ST
                    <span className="text-primary">O</span>RAGE
                  </h3>
                  <p className="text-base text-neutral-400">
                    Save your projects in the cloud. Access them anywhere,
                    anytime. Never lose your creative work.
                  </p>
                </div>
              </div>
              <div className="absolute inset-0 bg-[url('/images/layer-audio.png')] bg-fill bg-center opacity-50 group-hover:opacity-70 transition-opacity" />
            </div>

            <div className="relative group overflow-hidden rounded-2xl border border-white/10  p-6 h-[200px] hover:border-primary/50 transition-all duration-300">
              <div className="relative z-10 h-full flex flex-col justify-center opacity-90">
                <h3 className="text-2xl md:text-3xl font-black uppercase mb-2">
                  ALL-IN-<span className="text-primary">O</span>NE
                </h3>
                <p className="text-sm text-neutral-400">
                  Everything you need in one place
                </p>
              </div>
              <div className="absolute inset-0 bg-[url('/images/layer-image.png')] bg-cover bg-center opacity-50 group-hover:opacity-70 transition-opacity" />
            </div>

            {/* Small Features */}
            <div className="relative group overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-orange-900/10 to-red-900/10 p-6 h-[200px] hover:border-primary/50 transition-all duration-300">
              <div className="relative z-10 h-full flex items-center justify-center ">
                <div className="text-center opacity-90">
                  <TiLocationArrow className="text-6xl text-primary mx-auto mb-4 group-hover:rotate-45 transition-transform" />
                  <h3 className="text-2xl font-black uppercase">
                    M<span className="text-primary">O</span>RE COMING S
                    <span className="text-primary">O</span>ON
                  </h3>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Story Section */}
      {/* <div className="relative min-h-screen w-screen bg-gradient-to-b from-black to-neutral-900 py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-sm uppercase tracking-widest text-primary mb-4">
              The Future of Video Editing
            </p>
            <h2 className="text-5xl md:text-7xl font-black uppercase leading-tight">
              <span className="text-primary">T</span>HE L
              <span className="text-primary">O</span>RE UNFO
              <span className="text-primary">L</span>DS <br />
              VIBE<span className="text-primary">C</span>UT PR
              <span className="text-primary">O</span>TOCOL
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="relative group">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                <img
                  alt="Video Creation"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  src="https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800"
                />
              </div>
            </div>
            <div className="space-y-6">
              <h3 className="text-3xl md:text-4xl font-bold">
                Dive into a world where creators unite
              </h3>
              <p className="text-lg text-neutral-400 leading-relaxed">
                VibeCut brings together creators from across the globe to craft
                amazing content and push the boundaries of what's possible with
                web-based video editing.
              </p>
            </div>
          </div>
        </div>
      </div> */}

      {/* CTA Section */}
      <div className="relative bg-black py-32" id="pricing">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="text-sm uppercase tracking-widest text-primary mb-6">
            Join VibeCut
          </p>
          <h2 className="text-4xl md:text-6xl lg:text-7xl font-black uppercase leading-tight mb-8">
            L<span className="text-primary">E</span>T&apos;S SH
            <span className="text-primary">A</span>PE THE F
            <span className="text-primary">U</span>T
            <span className="text-primary">U</span>RE <br />
            OF VIDE<span className="text-primary">O</span> EDI
            <span className="text-primary">T</span>ING T
            <span className="text-primary">O</span>GETH
            <span className="text-primary">E</span>R
          </h2>
          <HeroUIButton
            className="h-16 px-12 text-lg font-bold bg-primary text-black hover:bg-primary/90 rounded-full shadow-2xl shadow-primary/50 uppercase tracking-wider group"
            size="lg"
            onPress={handleGetStarted}
          >
            <span className="flex items-center gap-3">
              <TiLocationArrow className="text-2xl group-hover:rotate-45 transition-transform" />
              Start for Free
            </span>
          </HeroUIButton>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-primary/70 text-black py-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="flex">
                <Image
                  alt="logo"
                  className="grayscale"
                  height={16}
                  src="/android-chrome-192x192.png"
                  width={24}
                />
                <span className="font-bold ">VibeCut</span>
              </div>
              <span className="text-sm font-medium">
                © 2025 VibeCut. All rights reserved.
              </span>
            </div>

            <div className="flex items-center gap-6 text-sm font-medium">
              <a
                className="hover:opacity-70 transition-opacity"
                href="/privacy"
              >
                Privacy
              </a>
              <a className="hover:opacity-70 transition-opacity" href="/help">
                Help
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
