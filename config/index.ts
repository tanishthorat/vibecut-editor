export const config = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "https://api.ascensions.studio",
  frontendUrl: process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3000",
} as const;
