import SiteShell from "../(site)/_components/SiteShell";

/* The Growsearch page, in a group of its own so its frame can say which page
   it is: the page is also search.growmerce.ai's "/" (next.config.ts), where
   the browser's path is "/" and would read as the home page. */
export default function GrowsearchLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell here="/growsearch">{children}</SiteShell>;
}
