import { type NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/session";

// Next.js 16 proxy (the renamed middleware). Runs before every matched request
// to refresh the session and guard protected routes.
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  // Run on everything except static files and images.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
