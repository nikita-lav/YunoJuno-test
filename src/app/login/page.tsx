import { signIn } from "@/app/auth/actions";

export const metadata = {
  title: "Sign in",
};

// Public sign-in page. The form posts to the signIn action; the result comes
// back in the URL, so this can stay a Server Component.
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const { sent, error } = await searchParams;

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Sign in</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Enter your email and we&apos;ll send you a magic link.
        </p>
      </div>

      {sent ? (
        <p
          role="status"
          className="rounded-md border border-green-300 bg-green-50 p-3 text-sm text-green-800"
        >
          Check your inbox — we&apos;ve sent a magic link to{" "}
          <strong>{sent}</strong>. Click it to finish signing in.
        </p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      ) : null}

      <form action={signIn} className="flex flex-col gap-3">
        <label htmlFor="email" className="text-sm font-medium">
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-md bg-black px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Send magic link
        </button>
      </form>
    </main>
  );
}
