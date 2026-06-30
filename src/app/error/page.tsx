import Link from "next/link";

export const metadata = {
  title: "Something went wrong",
};

// Shown when a magic link is invalid or expired.
export default function ErrorPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">That link didn&apos;t work</h1>
      <p className="text-sm text-zinc-600">
        Your magic link may have expired or already been used. Please request a
        new one.
      </p>
      <Link
        href="/login"
        className="w-fit rounded-md bg-black px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800"
      >
        Back to sign in
      </Link>
    </main>
  );
}
