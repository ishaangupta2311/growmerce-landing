import type { Metadata } from "next";
import SiteShell from "./(site)/_components/SiteShell";
import NotFoundBody from "./(site)/_404/NotFoundBody";

export const metadata: Metadata = { title: "Page not found" };

/**
 * What an address that leads nowhere gets, and what notFound() shows anywhere
 * on the site.
 *
 * Most wrong addresses never arrive here. The common slips are forwarded
 * before a page is looked for at all — the other names for a page in
 * `next.config.ts`, capital letters in `src/proxy.ts`. This is for what is
 * left: a typo nobody predicted, or a link to something that has gone. It
 * offers the nearest real page instead of only saying no.
 *
 * It renders inside the root layout only, so it brings the site's frame.
 */
export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundBody />
    </SiteShell>
  );
}
