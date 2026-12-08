import type { Metadata } from "next";

/**
 * What every page under /affiliates but the programme page says about itself:
 * the sign-in and application pages (src/app/(site)/affiliates/(door)) and the
 * dashboard (this folder). They sit in two layouts, for their two frames, and
 * both export this.
 */
export const affiliateMetadata: Metadata = {
  title: {
    default: "Affiliate program",
    template: "%s · Growmerce affiliates",
  },
  /* No commission terms: this is public on the sign-in and application pages. */
  description: "Refer stores to Growmerce and get paid.",
  /* Nothing under here belongs in an index: half of it is behind a login and
     the other half would rank against the marketing pages for our own name. */
  robots: { index: false, follow: true },
};
