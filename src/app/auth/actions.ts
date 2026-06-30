"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

// Send a magic link to the given email.
export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();

  if (!email) {
    redirect("/login?error=" + encodeURIComponent("Please enter an email address."));
  }

  const supabase = await createClient();

  // Build the callback URL from the request so it works locally and on Vercel.
  const headerStore = await headers();
  const origin =
    headerStore.get("origin") ?? `https://${headerStore.get("host")}`;

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${origin}/auth/confirm?next=/dashboard`,
    },
  });

  if (error) {
    redirect("/login?error=" + encodeURIComponent(error.message));
  }

  redirect("/login?sent=" + encodeURIComponent(email));
}

// Sign out and go back to the sign-in page.
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
