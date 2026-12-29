import { NextResponse, type NextRequest } from "next/server";
import { refreshSession } from "@/lib/supabase/proxy";

/**
 * The first gate on the two private areas of the site: the partner dashboard
 * under `/affiliates/dashboard`, and the admin — blog and affiliates — under
 * `/admin`.
 *
 * Next.js 16 renamed Middleware to Proxy; this is that file, and the framework
 * allows exactly one of it per project. Both areas sign in through Supabase, so
 * one guard serves them. It used to be two: the blog admin had its own login,
 * its own cookie and its own check here, until it moved onto the same account
 * as everything else.
 *
 * **This is not the authorisation check.** It is the optimistic check the
 * Next.js auth guide describes: cheap enough to run on every request and every
 * prefetch, and unable to know who is on the admin allowlist or which partner
 * a user is. The real checks live server-side and run in every guarded layout,
 * page and Server Action — `requirePartner()` in `src/lib/affiliate/session.ts`
 * and `requireAdmin()` in `src/lib/admin/session.ts`.
 *
 * What the gate buys is the common case: a signed-out visitor clicking a
 * bookmarked link gets the login page immediately, instead of a shell that
 * renders and then redirects. It also has a job only Proxy can do — keeping
 * the browser's Supabase tokens fresh. See `src/lib/supabase/proxy.ts`.
 *
 * The matcher keeps this off the marketing pages, which are the bulk of this
 * site's traffic and none of which need a cookie read.
 *
 * One job here has nothing to do with sessions: a path typed with capitals is
 * sent to its lower-case address. See `lowercased`.
 */

/** The areas that read a session at all. Mirrors the matcher below. */
const SESSION_AREAS = ["/affiliates", "/admin", "/woocommerce"];

/** Everything under these needs a session; the rest of `/affiliates` is public. */
const GUARDED = ["/affiliates/dashboard", "/admin"];

/**
 * The one page under `/admin` for people who may not have a login yet: an
 * invite to the team. Its token is its own proof; see
 * src/app/admin/_actions/join.ts.
 */
const OPEN = "/admin/join/";

function isGuarded(pathname: string): boolean {
  if (pathname.startsWith(OPEN)) return false;
  return GUARDED.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/**
 * Where the case of a path means something, and must be left alone: a preview
 * token under `/admin`, a file name under `/uploads`.
 */
const CASE_SENSITIVE = ["/admin", "/api/", "/uploads/", "/_next/"];

/**
 * `/Pricing` and `/AFFILIATES` are somebody's caps lock or a link retyped from
 * a slide, and Next.js matches paths exactly, so each was a 404. Every page on
 * this site has a lower-case address — blog slugs included, see
 * `src/lib/blog/slug.ts` — so the lower-case path is the one they meant.
 *
 * A path with a dot in it is a file in `public/`, and is not ours to rename.
 */
function lowercased(request: NextRequest): NextResponse | null {
  const { pathname } = request.nextUrl;
  const lower = pathname.toLowerCase();
  if (lower === pathname || pathname.includes(".")) return null;
  if (CASE_SENSITIVE.some((prefix) => lower.startsWith(prefix))) return null;

  const url = request.nextUrl.clone();
  url.pathname = lower;
  return NextResponse.redirect(url, 308);
}

/**
 * Supabase names its cookie `sb-<project-ref>-auth-token`, and chunks it into
 * `…-auth-token.0`, `…-auth-token.1` when the JWT outgrows a single cookie —
 * which it does as soon as a user carries any metadata, as ours do. Matching
 * the prefix rather than an exact name is what keeps this working across both
 * shapes and across a project-ref change.
 */
function hasSupabaseSessionCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-") && cookie.name.includes("-auth-token"));
}

/**
 * Public pages that look different to a signed-in visitor. The page itself is
 * cached, one copy for everyone, and never reads the session; whoever needs
 * their own is rewritten to the uncached route beside it, and the address in
 * the browser stays the public one. No personal content can reach the shared
 * copy, because the route that makes it has none.
 */
const LIVE: Record<string, string> = {
  "/affiliates": "/affiliates/live",
  "/woocommerce": "/woocommerce/live",
};

/** Where this request's live version is, or null when the path has none. */
function livePath(request: NextRequest): URL | null {
  const live = LIVE[request.nextUrl.pathname];
  if (!live) return null;
  const url = request.nextUrl.clone();
  url.pathname = live;
  return url;
}

/** The live routes are not addresses of their own: a direct visit goes to the public one. */
function publicPath(request: NextRequest): NextResponse | null {
  const entry = Object.entries(LIVE).find(([, live]) => live === request.nextUrl.pathname);
  if (!entry) return null;
  const url = request.nextUrl.clone();
  url.pathname = entry[0];
  return NextResponse.redirect(url);
}

function toLogin(request: NextRequest, pathname: string) {
  const login = new URL("/affiliates/login", request.nextUrl.origin);
  /* Only the path, never the full URL: `next` is echoed into a link on the
     login page, and a full URL there would be an open redirect. The sign-in
     action and the auth callback both re-check it. */
  login.searchParams.set("next", pathname);
  return NextResponse.redirect(login);
}

/**
 * Cheap step first. No session cookie at all is the common signed-out case —
 * a bookmarked link — and is answered from the cookie header alone: a redirect
 * if the path is guarded, a pass if it is not.
 *
 * With a cookie present, `refreshSession` verifies it and, if the access token
 * has expired, rotates it and carries the new pair into both the render and
 * the response. That runs for every matched path, not only the guarded ones,
 * because the live programme page and the application form read the session
 * too, and a rotation that happens during one of those renders is exactly the
 * kind that used to be lost.
 *
 * A guarded path whose cookie verifies as nobody — expired beyond refresh,
 * forged, or issued by a project this deployment no longer talks to — goes to
 * the login page like the absent one, carrying the cleared cookies Supabase
 * asked for so the browser stops sending it.
 *
 * `/admin` is behind the same check, and its real gate answers a signed-in
 * non-admin with a 404 rather than a refusal — so this must never become the
 * thing that tells somebody the admin exists.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  /* POSTs are let through untouched. They are Server Action calls, which check
     the session themselves and answer with a redirect the client router
     understands; a 307 from here would replay the POST against the login page
     instead. The one thing they need is the right page: an action can answer
     with a fresh render of the page it was called from, and for somebody
     signed in that must not be the shared signed-out copy. */
  if (request.method !== "GET" && request.method !== "HEAD") {
    const live = hasSupabaseSessionCookie(request) ? livePath(request) : null;
    return live ? NextResponse.rewrite(live) : NextResponse.next();
  }

  const recased = lowercased(request);
  if (recased) return recased;

  /* Everything past this point is about a session, and only these areas
     have one. A path that is here for its capitals alone — a file, or one of
     the case-sensitive prefixes — goes on its way without a cookie read. */
  if (!SESSION_AREAS.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return NextResponse.next();
  }

  const direct = publicPath(request);
  if (direct) return direct;

  const guarded = isGuarded(pathname);
  const live = livePath(request);
  /* /woocommerce reads its query string (a notice, a picked plan), which the
     cached copy cannot see. /affiliates has nothing to read there. */
  const queried = pathname === "/woocommerce" && request.nextUrl.search !== "";

  if (!hasSupabaseSessionCookie(request)) {
    if (guarded) return toLogin(request, pathname);
    return live && queried ? NextResponse.rewrite(live) : NextResponse.next();
  }

  const session = await refreshSession(request);
  if (guarded && !session.signedIn) {
    return session.apply(toLogin(request, pathname));
  }
  if (live && (session.signedIn || queried)) {
    return session.apply(NextResponse.rewrite(live, { request }));
  }
  return session.apply(NextResponse.next({ request }));
}

/* The last entry is every path with a capital letter in it, for `lowercased`
   above. It is written as a pattern so that the marketing pages, at their
   proper addresses, still never reach this file. */
export const config = {
  matcher: [
    "/affiliates/:path*",
    "/woocommerce/:path*",
    "/admin",
    "/admin/:path*",
    "/((?!api/|_next/|uploads/).*[A-Z].*)",
  ],
};
