import type { ReactNode } from "react";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import SearchLogHydrator from "@/components/proto/SearchLogHydrator";
import SmoothScroll from "./SmoothScroll";
import Nav from "./Nav";
import Footer from "./Footer";
import { DemoModalProvider } from "./DemoModal";
import s from "./ember.module.css";

/* Archivo does everything: the variable file with its width axis, so the
   giant wordmark can sit at width 125 while the display stays at 100. */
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

/* globals.css sets `html { scroll-behavior: smooth }`. It turned Next's
   scroll-to-top on navigation into an animation that landed part-way down,
   so it is off while the shell is mounted; links within a page glide on
   their own (SmoothScroll). And no double-tap zoom: on an iPhone two quick
   taps to stop a fling zoomed the page right in (pinching still zooms). */
const SCROLL_RESET = "html{scroll-behavior:auto!important;touch-action:manipulation}";
/* The page's own colour, which nothing on the page shows (every section
   paints its own) but Safari on an iPhone paints the band under its status
   bar in, over any section without a pinned box at the top. */
const PAGE = "body{background:#fbf5ee}";

/**
 * The frame every page of the site sits in: its type, smooth scrolling, the
 * page's colour, the nav and the footer. Used by the
 * layouts of (site) and (growsearch) and by the 404 (src/app/not-found.tsx),
 * which renders outside any layout but the root.
 *
 * `here` is for a page reached through a rewrite: the Growsearch page is also
 * search.growmerce.ai's "/", where the browser's path is not the page's, and a
 * nav reading the path would mark the wrong page (and differ from the HTML it
 * was served with). Elsewhere the nav reads the path itself.
 */
export default function SiteShell({ here, children }: { here?: string; children: ReactNode }) {
  return (
    <div className={`${archivo.variable} ${plexMono.variable} ${s.root}`}>
      <style>{SCROLL_RESET + PAGE}</style>
      <SearchLogHydrator />
      <SmoothScroll />
      <DemoModalProvider>
        <Nav here={here} />
        <main>{children}</main>
        <Footer />
      </DemoModalProvider>
    </div>
  );
}
