import "@/styles/globals.css";
import { Metadata, Viewport } from "next";
import { ViewTransitions } from "next-view-transitions";
import { Montserrat, Rubik } from "next/font/google";
import { NextStepProvider } from "nextstepjs";

import { Providers } from "./providers";

import AuthInitializer from "@/components/AuthInitializer";
import MobileRestriction from "@/components/MobileRestriction";
import { TourWrapper } from "@/components/TourWrapper";

// import StarryBackground from "@/components/backgrounds/StarryBackground";

const montserrat = Montserrat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-montserrat",
});

const rubik = Rubik({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-rubik",
});

export const metadata: Metadata = {
  title: "VibeCut - Video Editor",
  description:
    "VibeCut - Your Creative Partner to Craft Stunning Videos Online",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      {
        rel: "mask-icon",
        url: "/safari-pinned-tab.svg",
        color: "#5bbad5",
      },
    ],
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ViewTransitions>
      <html suppressHydrationWarning lang="en">
        <body
          className={`min-h-screen bg-black antialiased text-neutral-100 dark custom-scrollbar ${montserrat.variable} ${rubik.variable}`}
          id="root-layout"
        >
          <Providers>
            <AuthInitializer>
              <NextStepProvider>
                <TourWrapper>
                  <div
                    className="relative flex flex-col min-h-screen overflow-hidden selection:bg-primary-400 selection:text-black scrollbar"
                    id="root-view-layout"
                  >
                    <main className="flex-grow relative">{children}</main>
                  </div>
                  <MobileRestriction />
                </TourWrapper>
              </NextStepProvider>
            </AuthInitializer>
          </Providers>
        </body>
      </html>
    </ViewTransitions>
  );
}
