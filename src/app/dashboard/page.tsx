import { signOut } from "@/app/auth/actions";
import { createClient } from "@/utils/supabase/server";
import type { Project } from "@/types/database";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const supabase = await createClient();

  // Signed-in user — the email below comes from the session.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // No "where user_id" here — RLS returns only this user's rows.
  const { data, error } = await supabase
    .from("projects")
    .select("id, name, created_at")
    .order("created_at", { ascending: false });

  const projects = (data ?? []) as Pick<
    Project,
    "id" | "name" | "created_at"
  >[];

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-8 p-6">
      <header className="flex items-center justify-between gap-4 border-b border-zinc-200 pb-4">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Signed in as <strong>{user?.email}</strong>
          </p>
        </div>
        <form action={signOut}>
          <button
            type="submit"
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-100"
          >
            Sign out
          </button>
        </form>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">Your projects</h2>

        {error ? (
          <p
            role="alert"
            className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800"
          >
            Could not load projects: {error.message}
          </p>
        ) : projects.length === 0 ? (
          <p className="text-sm text-zinc-500">
            You don&apos;t have any projects yet. See the README for how to add
            a sample row.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-200 rounded-md border border-zinc-200">
            {projects.map((project) => (
              <li
                key={project.id}
                className="flex items-center justify-between gap-4 p-3"
              >
                <span className="font-medium">{project.name}</span>
                <time
                  dateTime={project.created_at}
                  className="text-sm text-zinc-500"
                >
                  {new Date(project.created_at).toLocaleDateString()}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
