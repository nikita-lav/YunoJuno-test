import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

// Guards everything under /dashboard. The proxy already redirects logged-out
// users; this is a second server-side check with getUser().
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return children;
}
