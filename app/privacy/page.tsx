"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@heroui/button";
import { TiArrowBack } from "react-icons/ti";

import { Logo } from "@/components/logo";

export default function PrivacyPolicy() {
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
      <div className="max-w-4xl mx-auto px-6 pt-32 pb-16">
        <h1 className="text-5xl md:text-6xl font-black uppercase mb-4">
          <span className="text-primary">P</span>RIVACY{" "}
          <span className="text-primary">P</span>OLICY
        </h1>
        <p className="text-neutral-400 mb-12">Last updated: November 7, 2025</p>

        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-4 text-primary">
              1. Information We Collect
            </h2>
            <p className="text-neutral-300 leading-relaxed">
              We collect information you provide directly to us when you create
              an account, use our video editing services, or contact us for
              support. This may include your name, email address, and any
              content you create or upload to our platform.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-primary">
              2. How We Use Your Information
            </h2>
            <p className="text-neutral-300 leading-relaxed mb-3">
              We use the information we collect to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-neutral-300 ml-4">
              <li>Provide, maintain, and improve our services</li>
              <li>Process and complete transactions</li>
              <li>Send you technical notices and support messages</li>
              <li>Respond to your comments and questions</li>
              <li>Protect against fraudulent or illegal activity</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-primary">
              3. Data Storage and Security
            </h2>
            <p className="text-neutral-300 leading-relaxed">
              Your projects and content are stored securely in the cloud. We
              implement appropriate technical and organizational measures to
              protect your personal information against unauthorized access,
              alteration, disclosure, or destruction.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-primary">
              4. Your Content
            </h2>
            <p className="text-neutral-300 leading-relaxed">
              You retain all rights to the content you create using VibeCut. We
              do not claim ownership of your videos, images, or other media. We
              only store your content to provide our services to you.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-primary">
              5. Cookies and Tracking
            </h2>
            <p className="text-neutral-300 leading-relaxed">
              We use cookies and similar tracking technologies to improve your
              experience, analyze usage patterns, and remember your preferences.
              You can control cookie settings through your browser.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-primary">
              6. Third-Party Services
            </h2>
            <p className="text-neutral-300 leading-relaxed">
              We may use third-party services for authentication, analytics, and
              cloud storage. These services have their own privacy policies
              governing the use of your information.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-primary">
              7. Data Deletion
            </h2>
            <p className="text-neutral-300 leading-relaxed">
              You can request deletion of your account and associated data at
              any time. Upon deletion, your content will be permanently removed
              from our servers within 30 days.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-primary">
              8. Children&apos;s Privacy
            </h2>
            <p className="text-neutral-300 leading-relaxed">
              Our services are not intended for users under the age of 13. We do
              not knowingly collect personal information from children under 13.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-primary">
              9. Changes to This Policy
            </h2>
            <p className="text-neutral-300 leading-relaxed">
              We may update this privacy policy from time to time. We will
              notify you of any changes by posting the new policy on this page
              and updating the &quot;Last updated&quot; date.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-primary">
              10. Contact Us
            </h2>
            <p className="text-neutral-300 leading-relaxed">
              If you have any questions about this Privacy Policy, please
              contact us at:{" "}
              <a
                className="text-primary hover:underline"
                href="mailto:tanishthorat02@gmail.com"
              >
                tanishthorat02@gmail.com
              </a>
            </p>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10">
          <p className="text-neutral-400 text-sm">
            By using VibeCut, you agree to this Privacy Policy and our Terms of
            Service.
          </p>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-black border-t border-white/10 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-neutral-400 text-sm">
            © 2025 VibeCut. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
