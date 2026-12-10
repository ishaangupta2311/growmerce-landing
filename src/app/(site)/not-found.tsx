import type { Metadata } from "next";
import NotFoundBody from "./_404/NotFoundBody";

export const metadata: Metadata = { title: "Page not found" };

/**
 * What notFound() shows inside the site, as a blog post that has gone. The
 * (site) layout already brings the frame (nav, footer); without this file
 * the root not-found would bring a second one inside it, two footers. Its
 * title is the root 404's.
 */
export default function SiteNotFound() {
  return <NotFoundBody />;
}
