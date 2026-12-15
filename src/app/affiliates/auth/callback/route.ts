import { type NextRequest, NextResponse } from "next/server";

import { landingFor } from "@/lib/admin/session";
import { safeNext } from "@/lib/supabase/safe-next";
import { supabaseServer } from "@/lib/supabase/server";

/**
 * Where every link Supabase emails comes back to: the confirmation on a new
 * account, and the recovery link behind "forgot password".
 *
 * A Route Handler rather than a page, because this is the one place in the
 * affiliate flow that must *write* the session cookies, and Next.js will not
 * let a Server Component set a cookie — the response has already begun.
 *
 * Two link shapes. `?token_hash=&type=` is the one our own emails carry — see
 * `src/lib/email/auth-email.ts` — and is verified here directly. `?code=` is
 * what Supabase's stock templates produce after bouncing through its verify
 * URL, exchanged for a session; it stays so that a link mailed before the Send
 * Email hook was switched on still works. Both end in the same place: cookies set by `supabaseServer`, and a redirect —
 * to `next` if the link carried one, otherwise to the admin for an admin and
 * the partner dashboard for everybody else.
 */

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const supabase = await supabaseServer();

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");

  let failed: string | null = null;
  let user: { id: string; email?: string } | null = null;

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    failed = error?.message ?? null;
    user = data.user;
  } else if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({
      type: type as "signup" | "recovery" | "invite" | "email_change" | "magiclink",
      token_hash: tokenHash,
    });
    failed = error?.message ?? null;
    user = data.user;
  } else {
    failed = "no_token";
  }

  if (failed) {
    /* Almost always an expired link or one already used — both of which read to
       the person as "I clicked it and nothing happened", so the login page is
       told to say so rather than leaving them staring at a form. The reason
       goes to the log, not to the query string. */
    console.warn(`[affiliate] auth callback failed — ${failed.slice(0, 120)}`);
    const expired = url.searchParams.get("next") === "/woocommerce"
      ? "/woocommerce?notice=expired" : "/affiliates/login?expired=1";
    return NextResponse.redirect(new URL(expired, url.origin));
  }

  const next = safeNext(url.searchParams.get("next"), "") || await landingFor(user);
  return NextResponse.redirect(new URL(next, url.origin));
}
