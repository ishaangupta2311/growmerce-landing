import type { Metadata } from "next";
import Link from "next/link";

import SignOutButton from "@/components/affiliate/forms/SignOutButton";
import Solo from "@/components/affiliate/reel/Solo";
import r from "@/components/affiliate/reel/reel.module.css";

import { ArrowIcon } from "../../../_components/icons";
import t from "../../../_tools/tools.module.css";
import d from "./closed.module.css";

export const metadata: Metadata = { title: "Account unavailable" };

/**
 * Where `requirePartner()` sends a rejected or suspended partner.
 *
 * Outside the dashboard, and it does not call `requirePartner()` itself — which
 * is the only reason this is not a redirect loop.
 *
 * It says as little as it can while still being honest. Whichever of the two
 * states somebody is in, the action is the same: write to us. Spelling out
 * which one, in a page anyone can reach by signing in, is a detail we would
 * rather deliver in a reply than on a screen.
 */
export default function ClosedPage() {
  return (
    <section className={d.closed} data-em-tone="bone">
      <Solo
        className={t.wrap}
        plush="e-sorry"
        title={
          <>
            This account is not <em>active</em>.
          </>
        }
        line="Your affiliate account is closed for now, so the dashboard is not available. If that is a surprise, write to us. It is a short conversation and we would rather have it than not."
      >
        <Link href="/help" className={r.btn}>
          Contact us
          <ArrowIcon />
        </Link>
        <SignOutButton />
      </Solo>
    </section>
  );
}
