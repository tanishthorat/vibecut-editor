import type { NextRequest } from "next/server";

import { NextResponse } from "next/server";

// Public paths that don't require authentication
const publicPaths = ["/", "/signin", "/auth/signin", "/privacy", "/help"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths
  if (publicPaths.includes(pathname)) {
    return NextResponse.next();
  }

  // Check for firebase token in cookies or local storage
  const authToken =
    request.cookies.get("token") || request.cookies.get("firebase_token");

  // For client-side auth, we'll also check localStorage in the components
  // Here we only do the server-side check to prevent unnecessary redirects
  if (!authToken) {
    // Create redirect response
    const response = NextResponse.redirect(new URL("/signin", request.url));

    // Only store callback for non-public paths that require redirect
    if (!publicPaths.includes(pathname)) {
      // Set secure cookie with callback URL - expires in 5 minutes
      response.cookies.set("redirect_to", pathname, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 300, // 5 minutes
        path: "/",
      });
    }

    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!api|_next|public|.*\\.).*)",
  ],
};
