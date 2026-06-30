# Architecture decision note

This note explains, in plain terms, the two choices that matter most: how the
login (the "session") is handled, and where the private page is protected.

## How the login is handled

Signing in is handled by Supabase. When someone clicks the magic link in their
email, Supabase gives the app a "session" — basically proof that this person is
logged in. The app keeps that proof in browser cookies and reads it on the
server, using Supabase's official `@supabase/ssr` library.

There are two small helpers that open a Supabase connection, and they both read
the same cookies:

- `utils/supabase/server.ts` — for server-side pages and actions.
- `utils/supabase/session.ts` — the helper that refreshes the login on each
  request (used by the proxy).

A login expires after a short time, so the app refreshes it on every request. It
does this by calling `getUser()`, which both renews the login (saving the renewed
cookie) and tells the app whether the request comes from a logged-in person. We
deliberately use `getUser()` and not `getSession()`: `getUser()` double-checks
with Supabase's servers, while `getSession()` just trusts the cookie. Everything
happens on the server — there is no "check in the browser, then redirect" trick.

## Where the private page is protected (and why)

The dashboard is protected in two places:

1. The proxy (`src/proxy.ts`) is the main gate. (In Next.js 16 the old
   "middleware" file was renamed to "proxy" — it is the same middleware-level
   protection.) Any request to a private page from someone who is not logged in
   is redirected to `/login` before the page is even built. Only `/login`, the
   `/auth` routes, and `/error` are public. So a logged-out visitor never reaches
   private code, and the login cookie is refreshed at the same time.

2. The dashboard's layout (`src/app/dashboard/layout.tsx`) checks again with
   `getUser()` and redirects to `/login` if there is no logged-in user.

Why check twice? The proxy is the right place for the redirect and the refresh,
but it relies on one configuration setting being correct. The second check is a
safety net: even if that setting were wrong, no dashboard page can show for a
logged-out person. It also sits right where the private pages are built, which is
a natural place to guard them.

The dashboard reads the user's email straight from the verified login, and asks
the database for "projects" without any "only mine" filter in the code. The
database's own security rule (Row Level Security) makes sure each person only
ever gets their own rows — so the app code cannot accidentally leak someone
else's data.

## A few smaller choices

- The dashboard is read-only by design. Creating projects is out of scope for
  this trial, so there is deliberately no "new project" form; sample rows are
  added directly in Supabase. The table's Row Level Security accordingly grants
  only `select` to authenticated users.
- Sign-in and sign-out run as server actions, so there is no extra browser code;
  the sign-in page stays simple and passes its result back through the page
  address.
- The link-handling page (`/auth/confirm`) understands both of Supabase's
  email-link formats. This trial uses Supabase's built-in email, which sends the
  kind of link that must be opened in the same browser it was requested from. (A
  production setup would use a custom email service and the other format, which
  works from any device; the code already supports it.)
- Each project row uses a random `uuid` as its ID (hard to guess, safe to show),
  and there is an index matching the dashboard's "my newest projects" query.
