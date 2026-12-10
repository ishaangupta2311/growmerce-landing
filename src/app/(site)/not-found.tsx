import NotFoundBody from "./_404/NotFoundBody";

/**
 * What notFound() shows inside the site, as a blog post that has gone. The
 * (site) layout already brings the frame (nav, footer); without this file
 * the root not-found would bring a second one inside it, two footers.
 */
export default function SiteNotFound() {
  return <NotFoundBody />;
}
