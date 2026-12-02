import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Only run where a session matters (skips the public creator pages and static files)
  matcher: ["/dashboard/:path*", "/onboarding", "/login", "/auth/:path*"],
};
