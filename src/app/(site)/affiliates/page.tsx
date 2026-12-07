import type { Metadata } from "next";
import ProgramBody from "@/app/affiliates/ProgramBody";
import Live from "../_live/Live";

/* The programme page reads the session cookie, as the live /affiliates does
   (its layout declares this for the whole segment; this copy is outside it). */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Affiliate program",
  description:
    "Refer stores to Growmerce and get paid. Agencies earn on every payment for as long as the store stays; creators earn a share of the first.",
  /* Kept out of the index like the rest of /affiliates (src/app/affiliates/layout.tsx): it would rank against the
     marketing pages for our own name. */
  robots: { index: false, follow: true },
};

/* The affiliate programme page in the site's shell. Its Apply, Sign in and
   dashboard links go to the pages under /affiliates, which have their own shell. */
export default function ReelAffiliates() {
  return (
    <Live>
      <ProgramBody />
    </Live>
  );
}
