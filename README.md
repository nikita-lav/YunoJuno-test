# Magic-Link Auth Demo

A small web app that lets you sign in with just your email - no password. You
type your email, the app sends you a link, you click it, and you're in. Once
signed in you reach a private dashboard page that shows your email and a list of
your own projects. No one can see anyone else's projects.

It's built with [Next.js](https://nextjs.org) and [Supabase](https://supabase.com),
and is meant to run on [Vercel](https://vercel.com).

**Live demo:** https://yuno-juno-test.vercel.app

What it includes:

- A public sign-in page (`/login`) where you enter your email to get a magic link.
- A private dashboard (`/dashboard`) that only signed-in people can open. If you
  are not signed in, you are sent back to the sign-in page.
- The dashboard shows your email and your own projects.
- A "Sign out" button that logs you back out.

The login is kept on the server using cookies, and the private page is protected
before it loads. The reasoning is explained in plain terms in
[docs/architecture-decision-note.md](docs/architecture-decision-note.md).

## What it's built with

- Next.js (App Router) with TypeScript — the web framework.
- Supabase — handles the email sign-in and stores the data (a Postgres database).
- `@supabase/ssr` — the official library for using Supabase from the server.
- Tailwind CSS — for the (intentionally minimal) styling.
- Vercel — where it's hosted.

## Before you start

You'll need:

- Node.js version 18.18 or newer (this was built on Node 22). Check your version
  by running `node --version`.
- npm, which comes with Node.
- A free Supabase account and project, from [supabase.com](https://supabase.com).

## Settings (environment variables)

The app needs two values from your Supabase project. First copy the example file:

```bash
cp .env.local.example .env.local
```

Then open `.env.local` and fill in two things:

- `NEXT_PUBLIC_SUPABASE_URL` — your project's web address. Find it in the Supabase
  dashboard under Project Settings → API → Project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — your project's public key. Same place: Project
  Settings → API → the "anon" / "publishable" key.

Both values are safe to be seen in the browser — the database's security rules
are what actually protect the data. Do not put the "service_role" (secret) key
here; this app never needs it. The `.env.local` file is never committed to git.

## Set up Supabase (one time)

1. Create the projects table. Open your Supabase dashboard, go to the SQL Editor,
   paste in the contents of
   [supabase/migrations/20260630000000_create_projects.sql](supabase/migrations/20260630000000_create_projects.sql),
   and click Run. This creates the table and turns on the rule so each person can
   only read their own rows.

2. Tell Supabase which addresses are allowed. In the dashboard, go to
   Authentication → URL Configuration:
   - Set the Site URL to `http://localhost:3000` while working on your computer
     (change it to your Vercel address after you deploy).
   - Under Redirect URLs, add `http://localhost:3000/**`, and after deploying also
     add `https://your-app.vercel.app/**`.

   This is what lets the email link bring people back into the app.

3. Email — nothing to set up for the trial. Supabase sends the magic-link emails
   for you, so there's nothing to configure to try this out. Just open the link
   in the same browser you requested it from and you'll be signed in. (For a real
   production app you would connect your own email service and switch the email
   template to a format that works from any device. That's optional and not needed
   here.)

## Run it on your computer

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>. You'll be sent to the sign-in page. Enter your
email, click the link Supabase emails you, and you'll arrive on the dashboard.

## See the dashboard with data

The dashboard is read-only by design — creating projects is out of scope, so the
app only reads and shows your rows. To see it populated, sign in once (so your
user exists), then add a row for yourself in the Supabase **Table Editor**, or run
this in the SQL editor with your user's ID (from Authentication → Users):

```sql
insert into public.projects (user_id, name)
values ('your-user-id', 'My first project');
```

## Put it online with Vercel

1. Push this project to GitHub.
2. In Vercel, choose Import and pick the GitHub repository. Vercel recognises
   Next.js automatically — there's nothing to configure.
3. Add the same two settings (`NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`) under Project → Settings → Environment Variables.
4. Deploy. Then go back to Supabase → Authentication → URL Configuration and set
   your Vercel address as the Site URL and add it to the Redirect URLs.
5. Open your Vercel address and try the full flow: sign in → dashboard → sign out.

## Where things live

```
src/
  proxy.ts                  Runs on every request: refreshes the login, blocks logged-out users
  app/
    page.tsx                "/" sends you to the dashboard
    login/page.tsx          The public sign-in page
    dashboard/
      layout.tsx            Checks you're signed in before showing the dashboard
      page.tsx              Shows your email and your projects
    auth/
      actions.ts            Sends the magic link / signs you out
      confirm/route.ts      Handles the link you click in the email
    error/page.tsx          Friendly page if a link didn't work
  utils/supabase/
    server.ts               Supabase for the server
    session.ts              The refresh + protection logic used by proxy.ts
  types/database.ts         The shape of a project row
supabase/migrations/        The SQL that creates the table and its security rule
docs/architecture-decision-note.md
```

## How to check it works

- Sign-in works: go to `/login`, enter a real email, and click the link in the email.
- The private page is protected: while signed out, try to open `/dashboard` — you
  are sent to `/login`.
- Sign-out works: click "Sign out" — you return to `/login`, and `/dashboard` is
  blocked again.
- People can't see each other's data: add rows for two different users; each
  person's dashboard shows only their own.
- It works online: do the same checks on your live Vercel address.
