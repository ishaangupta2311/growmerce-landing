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
};

/* The live affiliate programme page in the Ember shell. Its Apply, Sign in and
   dashboard links still go to the live /affiliates pages, which have their own shell. */
export default function ReelAffiliates() {
  return (
    <Live>
      <ProgramBody />
    </Live>
  );
}
