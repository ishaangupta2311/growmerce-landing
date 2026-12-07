import type { Metadata } from "next";

/* The redesign prototypes are previews for a decision, not pages to rank.
   Set once here so the hub and every page of both prototypes inherit it
   (metadata merges key by key, so a child that sets only a title keeps this).
   robots.txt must not disallow /proto, or crawlers would never see the tag. */
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

/* The live site's globals.css sets `html { scroll-behavior: smooth }`. On
   touch devices (no Lenis) that makes Next's scroll-to-top on navigation an
   animation, and the new page landed part-way down under a shrinking header.
   Every prototype manages its own smooth scrolling, so turn the native one
   off while any /proto page is mounted; the element unmounts with the layout,
   so the live site keeps its behaviour. */
const SCROLL_RESET = "html{scroll-behavior:auto!important}";

export default function ProtoLayout({ children }: LayoutProps<"/proto">) {
  return (
    <>
      <style>{SCROLL_RESET}</style>
      {children}
    </>
  );
}
