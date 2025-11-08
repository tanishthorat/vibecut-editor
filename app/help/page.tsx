"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@heroui/button";
import { TiArrowBack, TiMail } from "react-icons/ti";
import { FiHelpCircle, FiVideo, FiUpload, FiDownload } from "react-icons/fi";
import { MdOutlineBugReport } from "react-icons/md";

import { Logo } from "@/components/logo";

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/70 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link className="flex items-center gap-2" href="/">
            <Logo height={80} width={120} />
          </Link>
          <Link href="/">
            <Button
              className="bg-primary text-black font-semibold hover:bg-primary/90 rounded-full px-6"
              size="md"
              startContent={<TiArrowBack className="text-lg" />}
            >
              Back to Home
            </Button>
          </Link>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 pt-32 pb-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-black uppercase mb-4">
            <span className="text-primary">H</span>ELP{" "}
            <span className="text-primary">C</span>ENTER
          </h1>
          <p className="text-xl text-neutral-400">
            Everything you need to master VibeCut
          </p>
        </div>

        {/* Quick Links */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          <a
            className="group relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-primary/10 to-transparent p-6 hover:border-primary/50 transition-all duration-300"
            href="#getting-started"
          >
            <FiHelpCircle className="text-4xl text-primary mb-4" />
            <h3 className="text-xl font-bold mb-2">Getting Started</h3>
            <p className="text-neutral-400">
              Learn the basics of VibeCut video editor
            </p>
          </a>

          <a
            className="group relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-amber-500/10 to-transparent p-6 hover:border-amber-500/50 transition-all duration-300"
            href="#features"
          >
            <FiVideo className="text-4xl text-amber-500 mb-4" />
            <h3 className="text-xl font-bold mb-2">Features Guide</h3>
            <p className="text-neutral-400">
              Explore all the powerful editing features
            </p>
          </a>
        </div>

        {/* Getting Started */}
        <section className="mb-16" id="getting-started">
          <h2 className="text-3xl font-black uppercase mb-6 flex items-center gap-3">
            <span className="text-primary">►</span> Getting Started
          </h2>
          <div className="space-y-6">
            <div className="bg-neutral-900/50 border border-white/10 rounded-lg p-6">
              <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                <FiUpload className="text-primary" />
                Creating Your First Project
              </h3>
              <ol className="list-decimal list-inside space-y-2 text-neutral-300 ml-4">
                <li>Sign up or log in to your VibeCut account</li>
                <li>Click &quot;New Project&quot; from your dashboard</li>
                <li>Upload your video files, images, or audio</li>
                <li>Drag and drop media onto the timeline</li>
                <li>Start editing with our intuitive tools</li>
              </ol>
            </div>

            <div className="bg-neutral-900/50 border border-white/10 rounded-lg p-6">
              <h3 className="text-xl font-bold mb-3">Basic Controls</h3>
              <ul className="space-y-2 text-neutral-300">
                <li>
                  <strong className="text-primary">Space:</strong> Play/Pause
                </li>
                <li>
                  <strong className="text-primary">Delete:</strong> Remove
                  selected element
                </li>
                <li>
                  <strong className="text-primary">Ctrl + Z:</strong> Undo
                  (Comming Soon)
                </li>
                <li>
                  <strong className="text-primary">Ctrl + Y:</strong> Redo
                  (Comming Soon)
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mb-16" id="features">
          <h2 className="text-3xl font-black uppercase mb-6 flex items-center gap-3">
            <span className="text-primary">►</span> Features
          </h2>
          <div className="space-y-6">
            <div className="bg-neutral-900/50 border border-white/10 rounded-lg p-6">
              <h3 className="text-xl font-bold mb-3 text-primary">
                Multi-Track Timeline
              </h3>
              <p className="text-neutral-300 leading-relaxed">
                Layer multiple video, audio, and image tracks. Easily arrange,
                trim, and adjust timing for each element. Drag to reorder and
                resize clips directly on the timeline.
              </p>
            </div>

            {/* <div className="bg-neutral-900/50 border border-white/10 rounded-lg p-6">
              <h3 className="text-xl font-bold mb-3 text-primary">
                AI-Powered Tools
              </h3>
              <p className="text-neutral-300 leading-relaxed">
                Leverage AI for automatic scene detection, smart cropping, and
                intelligent suggestions. Our AI helps you create professional
                content faster.
              </p>
            </div> */}

            <div className="bg-neutral-900/50 border border-white/10 rounded-lg p-6">
              <h3 className="text-xl font-bold mb-3 text-primary">
                Effects & Transitions
              </h3>
              <p className="text-neutral-300 leading-relaxed">
                Apply stunning visual effects, filters, and smooth transitions
                between clips. Customize colors, add animations, and create
                unique visual styles.
              </p>
            </div>

            <div className="bg-neutral-900/50 border border-white/10 rounded-lg p-6">
              <h3 className="text-xl font-bold mb-3 text-primary flex items-center gap-2">
                <FiDownload />
                Exporting Your Video
              </h3>
              <p className="text-neutral-300 leading-relaxed mb-3">
                Export your finished project in multiple formats and quality
                settings:
              </p>
              <ul className="list-disc list-inside space-y-1 text-neutral-300 ml-4">
                <li>1080p HD, 4K quality options</li>
                <li>MP4, WebM formats</li>
                <li>Custom resolution and bitrate</li>
                <li>Direct share to social platforms</li>
              </ul>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="mb-16">
          <h2 className="text-3xl font-black uppercase mb-6 flex items-center gap-3">
            <span className="text-primary">►</span> Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            <details className="bg-neutral-900/50 border border-white/10 rounded-lg p-6 group">
              <summary className="font-bold cursor-pointer text-lg flex items-center justify-between">
                Is VibeCut free to use?
                <span className="text-primary group-open:rotate-180 transition-transform">
                  ▼
                </span>
              </summary>
              <p className="text-neutral-300 mt-4 leading-relaxed">
                Yes! VibeCut offers a free tier with essential editing features.
                Premium plans unlock advanced AI tools, unlimited cloud storage,
                and priority rendering.
              </p>
            </details>

            <details className="bg-neutral-900/50 border border-white/10 rounded-lg p-6 group">
              <summary className="font-bold cursor-pointer text-lg flex items-center justify-between">
                What file formats are supported?
                <span className="text-primary group-open:rotate-180 transition-transform">
                  ▼
                </span>
              </summary>
              <p className="text-neutral-300 mt-4 leading-relaxed">
                VibeCut supports all major video formats including MP4, MOV,
                AVI, WebM, and more. For images: JPG, PNG, GIF, SVG. For audio:
                MP3, WAV, AAC, OGG.
              </p>
            </details>

            <details className="bg-neutral-900/50 border border-white/10 rounded-lg p-6 group">
              <summary className="font-bold cursor-pointer text-lg flex items-center justify-between">
                How is my data stored?
                <span className="text-primary group-open:rotate-180 transition-transform">
                  ▼
                </span>
              </summary>
              <p className="text-neutral-300 mt-4 leading-relaxed">
                All your projects are securely stored in the cloud with
                end-to-end encryption. You can access them from any device, and
                they&apos;re automatically backed up.
              </p>
            </details>

            <details className="bg-neutral-900/50 border border-white/10 rounded-lg p-6 group">
              <summary className="font-bold cursor-pointer text-lg flex items-center justify-between">
                Can I collaborate with others?
                <span className="text-primary group-open:rotate-180 transition-transform">
                  ▼
                </span>
              </summary>
              <p className="text-neutral-300 mt-4 leading-relaxed">
                Collaboration features are coming soon! You&apos;ll be able to
                share projects, work together in real-time, and leave comments
                on specific timeline sections.
              </p>
            </details>
          </div>
        </section>

        {/* Contact Support */}
        <section>
          <div className="bg-gradient-to-br from-primary/20 to-amber-500/20 border border-primary/30 rounded-2xl p-8 text-center">
            <MdOutlineBugReport className="text-5xl text-primary mx-auto mb-4" />
            <h2 className="text-3xl font-black uppercase mb-4">
              <span className="text-primary">N</span>EED MORE{" "}
              <span className="text-primary">H</span>ELP?
            </h2>
            <p className="text-neutral-300 mb-6 max-w-2xl mx-auto">
              Can&apos;t find what you&apos;re looking for? Have a suggestion or
              want to report an issue? We&apos;re here to help!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <a
                className="flex items-center gap-2 bg-primary text-black font-bold px-8 py-3 rounded-full hover:bg-primary/90 transition-all"
                href="mailto:tanishthorat02@gmail.com"
              >
                <TiMail className="text-xl" />
                Contact Support
              </a>
              <p className="text-neutral-400">
                Email us at:{" "}
                <a
                  className="text-primary hover:underline"
                  href="mailto:tanishthorat02@gmail.com"
                >
                  tanishthorat02@gmail.com
                </a>
              </p>
            </div>
            <p className="text-sm text-neutral-400 mt-6">
              We typically respond within 24-48 hours
            </p>
          </div>
        </section>

        {/* Quick Tips */}
        <section className="mt-16">
          <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
            <span className="text-primary">💡</span> Pro Tips
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-neutral-900/30 border border-white/5 rounded-lg p-4">
              <p className="text-neutral-300">
                <strong className="text-primary">Tip:</strong> Use compressed
                video formats (like H.264) for faster uploads and exports.
              </p>
            </div>
            {/* <div className="bg-neutral-900/30 border border-white/5 rounded-lg p-4">
              <p className="text-neutral-300">
                <strong className="text-primary">Tip:</strong> Use keyboard
                shortcuts to speed up your editing workflow.
              </p>
            </div>
            <div className="bg-neutral-900/30 border border-white/5 rounded-lg p-4">
              <p className="text-neutral-300">
                <strong className="text-primary">Tip:</strong> Preview your
                video at different quality settings before final export.
              </p>
            </div>
            <div className="bg-neutral-900/30 border border-white/5 rounded-lg p-4">
              <p className="text-neutral-300">
                <strong className="text-primary">Tip:</strong> Organize your
                media with folders to keep large projects manageable.
              </p>
            </div> */}
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="bg-black border-t border-white/10 py-8">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-4">
            <Link
              className="text-neutral-400 hover:text-primary transition-colors"
              href="/privacy"
            >
              Privacy Policy
            </Link>
            <Link
              className="text-neutral-400 hover:text-primary transition-colors"
              href="/help"
            >
              Help Center
            </Link>
            <Link
              className="text-neutral-400 hover:text-primary transition-colors"
              href="/"
            >
              Home
            </Link>
          </div>
          <p className="text-neutral-400 text-sm">
            © 2025 VibeCut. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
