import { redirect } from "next/navigation";

// No landing page: send users to the dashboard. The proxy bounces logged-out
// users to /login before this runs.
export default function Home() {
  redirect("/dashboard");
}
