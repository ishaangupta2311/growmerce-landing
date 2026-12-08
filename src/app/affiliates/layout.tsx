import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import Link from "next/link";

import GrowmerceMark from "@/components/proto/GrowmerceMark";
import DashboardNav from "@/components/affiliate/DashboardNav";
import SignOutButton from "@/components/affiliate/forms/SignOutButton";
import r from "@/components/affiliate/reel/reel.module.css";

import s from "../(site)/_components/ember.module.css";
import { serif } from "../(site)/_components/fonts";
import t from "../(site)/_tools/tools.module.css";
import d from "./dashboard.module.css";
import { affiliateMetadata } from "./metadata";

/**
 * The frame of the partner dashboard: a slim bar with the logo, the
 * dashboard's own tabs and Sign out, and a line of a footer.
 *
 * Everything else under /affiliates is a page of the site and sits in the
 * site's shell with its nav and footer (src/app/(site)/affiliates). The
 * dashboard does not, on purpose. The site's nav is there to show people the
 * products, and a partner reading their earnings has not come to be sold the
 * product they already sell; under it the dashboard's tabs would be a second
 * row of navigation fighting the first. So here the tabs are the navigation,
 * the logo is the way back to the site, and nothing competes with the figures.
 *
 * It is the same site all the same: the type, the tokens and the logo are the
 * shell's own (the fonts are declared as SiteShell declares them, which is
 * what makes them the same files).
 *
 * This layout reads nothing about the partner, so it still stands when the
 * pages inside it cannot be loaded: `error.tsx` beside it is shown in this
 * frame, with the tabs and Sign out still to hand.
 */

/**
 * Nothing under here can be prerendered: every page reads the session cookie.
 *
 * Declared here rather than left to Next.js to infer. The inference works — the
 * first `cookies()` call opts a route out of the static pass — but it means the
 * build's behaviour depends on the order of two statements inside
 * `supabaseServer()`, and the failure if that order ever changes is a build
 * error about a missing Supabase key on a machine that was never going to have
 * one. Saying it out loud costs a line.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = affiliateMetadata;

const archivo = Archivo({
  variable: "--font-em-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-em-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

/* The page's own colour past either end of the page, and no smooth scrolling
   on the way to a new tab (globals.css turns it on; see SiteShell). */
const PAGE = "html{scroll-behavior:auto!important}body{background:#fbf5ee}";

export default function AffiliatesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${archivo.variable} ${plexMono.variable} ${serif.variable} ${s.root}`}>
      <style>{PAGE}</style>
      <div className={`${t.page} ${r.af} ${d.app}`}>
        <header className={d.bar}>
          <div className={d.barIn}>
            <div className={d.brandRow}>
              <Link href="/" aria-label="Growmerce home" className={d.brand}>
                <GrowmerceMark className={d.brandMark} />
                Growmerce
              </Link>
              <p className={d.tag}>Affiliates</p>
            </div>
            <div className={d.barTabs}>
              <DashboardNav />
            </div>
            <div className={d.barEnd}>
              <SignOutButton />
            </div>
          </div>
        </header>

        <main className={d.main}>{children}</main>

        <footer className={d.foot}>
          <p>© {new Date().getFullYear()} Growmerce</p>
          <nav aria-label="Footer" className={d.footLinks}>
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/help">Help</Link>
          </nav>
        </footer>
      </div>
    </div>
  );
}
