"use client";

import Link from "next/link";
import { useEffect } from "react";

import Solo from "@/components/affiliate/reel/Solo";
import r from "@/components/affiliate/reel/reel.module.css";

import d from "./dashboard.module.css";

/**
 * What the affiliate surface shows when something throws.
 *
 * It exists because `src/lib/affiliate/store.ts` deliberately does *not* do
 * what the rest of this codebase does. Everywhere else a database failure is
 * swallowed and the page renders anyway; here it is allowed to reach this
 * boundary, because the alternative is a dashboard that reports a balance of
 * zero when it means it could not reach the database. A partner who sees this
 * page knows to try again. A partner who sees $0 opens a support ticket about
 * their missing money.
 *
 * The message never includes `error.message`. These errors carry query text and
 * occasionally parameters, and the parameters are somebody's payout details.
 *
 * Shown in the dashboard's frame; the sign-in and application pages show the
 * same thing under the site's nav (`underNav`, from their own boundary).
 */
export default function AffiliateError({
  error,
  reset,
  underNav = false,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  underNav?: boolean;
}) {
  useEffect(() => {
    console.error("[affiliate] page failed", error);
  }, [error]);

  return (
    <div className={`${d.failed} ${underNav ? d.failedUnderNav : ""}`} data-em-tone="bone">
      <Solo
        plush="e-sorry"
        title={
          <>
            We could not load your <em>dashboard</em>.
          </>
        }
        line="Nothing has been lost. Your referrals and your balance are safe. This is us failing to read them, and it is usually over in a moment."
        small={
          error.digest ? (
            <>
              If you write to us, quote <code>{error.digest}</code>.
            </>
          ) : undefined
        }
      >
        <button type="button" onClick={reset} className={r.btn}>
          Try again
        </button>
        <Link href="/help" className={r.btnGhost}>
          Get help
        </Link>
      </Solo>
    </div>
  );
}
