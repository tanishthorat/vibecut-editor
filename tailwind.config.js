import { heroui } from "@heroui/theme";
import { colors } from "./config/colors";

/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
    "./remotion/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["GeistSans", "sans-serif"],
        montserrat: ["var(--font-montserrat)", "sans-serif"],
        rubik: ["var(--font-rubik)", "sans-serif"],
      },
      colors: colors,
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "pulse-medium": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "spin-once": "spin-once 1s ease-in-out",
        "bounce-once": " bounce 0.6s ease-in-out 1",
      },
      keyframes: {
        "spin-once": {
          "0%": { transform: "rotateY(0deg)" },
          "100%": { transform: "rotateY(360deg)" },
        },
      },
    },
  },
  plugins: [heroui()],
};

module.exports = config;
