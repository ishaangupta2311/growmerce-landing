import type { Metadata } from "next";
import ProgramBody from "./ProgramBody";

/* The programme page reads the session cookie: a partner who is already
   signed in is shown the way to their dashboard instead of the way to apply. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Affiliate program",
  description:
    "Refer stores to Growmerce and get paid. Agencies earn on every payment for as long as the store stays; creators earn a share of the first.",
  /* Kept out of the index like the rest of /affiliates (src/app/affiliates/metadata.ts): it would rank against the
     marketing pages for our own name. */
  robots: { index: false, follow: true },
};

/* The affiliate programme, in the site's shell. Apply and Sign in lead to the
   pages in (door) beside this one; the dashboard has its own frame
   (src/app/affiliates). */
export default function ReelAffiliates() {
  return <ProgramBody />;
}
