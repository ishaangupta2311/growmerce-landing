import type { ReactNode } from "react";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import dynamic from "next/dynamic";
import SmoothScroll from "./SmoothScroll";
import Nav from "./Nav";
import Footer from "./Footer";
import { DemoModalProvider } from "./DemoModal";
import s from "./ember.module.css";

/* Content review, preview only: see src/components/review/changes.ts. */
const ReviewLayer = process.env.CONTENT_REVIEW ? dynamic(() => import("@/components/review/ReviewLayer")) : null;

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
   paints its own) but the browser shows past either end when the page is
   pulled beyond its top or bottom. Safari on an iPhone also shows it under
   its bottom bar once the page has ended, below the footer, where cream
   read as a white strip. So from the moment the footer comes on screen it is
   the footer's ink, and cream again when the footer goes: an animation run
   by the footer's place in the window (a view timeline), not a script.
   At the very top of the page it is cream whatever the footer does (a
   second animation, on the page's scroll, laid over the first), so pulling
   a short page down, its footer already on screen, shows cream above it.
   Where scroll-driven animations aren't supported it stays cream (without
   the timeline the animation would end at once, on ink). */
const PAGE =
  "body{background:#fbf5ee}" +
  "@supports (animation-timeline:view()){" +
  "body{timeline-scope:--page-end;animation:page-end linear both,page-top linear both;animation-timeline:--page-end,scroll(root);animation-range:entry 0% entry 1%,0px 2px}" +
  "footer[data-page-end]{view-timeline:--page-end}" +
  "@keyframes page-end{from{background-color:#fbf5ee}to{background-color:#141010}}" +
  "@keyframes page-top{from{background-color:#fbf5ee}}}";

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
      <SmoothScroll />
      <DemoModalProvider>
        <Nav here={here} />
        <main>{children}</main>
        <Footer />
        {ReviewLayer ? <ReviewLayer /> : null}
      </DemoModalProvider>
    </div>
  );
}
