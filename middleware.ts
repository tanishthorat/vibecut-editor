import type { NextRequest } from "next/server";

import { NextResponse } from "next/server";

// Public paths that don't require authentication
const publicPaths = ["/", "/signin"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths
  if (publicPaths.includes(pathname)) {
    return NextResponse.next();
  }

  // All other routes will be protected by client-side auth check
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
