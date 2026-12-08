import type { Metadata } from "next";

import { affiliateMetadata } from "@/app/affiliates/metadata";
import { serif } from "../../_components/fonts";
import t from "../../_tools/tools.module.css";
import r from "@/components/affiliate/reel/reel.module.css";

/**
 * The way in to the affiliate programme: sign in, apply, reset a password,
 * and the page a closed account lands on.
 *
 * These are pages of the site, so they sit in its shell (the (site) layout
 * above: the nav, the footer) like the programme page beside them. Only the
 * dashboard has a frame of its own; see src/app/affiliates/layout.tsx.
 *
 * None of them can be prerendered: each reads the session cookie or posts to
 * an action that does. Declared rather than left to Next.js to infer, for the
 * reason the dashboard's layout gives.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = affiliateMetadata;

export default function DoorLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${serif.variable} ${t.page} ${r.af}`}>{children}</div>;
}
