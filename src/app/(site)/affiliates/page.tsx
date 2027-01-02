import type { Metadata } from "next";
import ProgramBody from "./ProgramBody";

export const metadata: Metadata = {
  title: "Affiliate program",
  description: "Refer stores to Growmerce and get paid.",
  /* Kept out of the index like the rest of /affiliates (src/app/affiliates/metadata.ts): it would rank against the
     marketing pages for our own name. */
  robots: { index: false, follow: true },
};

/* The affiliate programme, in the site's shell, as a signed-out visitor sees
   it. Prerendered and shared by everyone, so nothing here may read the
   session: src/proxy.ts sends a signed-in visitor to ./live instead. Apply and
   Sign in lead to the pages in (door) beside this one; the dashboard has its
   own frame (src/app/affiliates). */
export default function ReelAffiliates() {
  return <ProgramBody viewer="guest" />;
}
