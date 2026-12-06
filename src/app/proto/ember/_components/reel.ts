import { BASE } from "./data";

/* Round 4 ("Reel Light", docs/redesign/reel-light-brief.md): the pages under
   /proto/ember/reel get a company-first nav and footer. One home, at /reel. */

export const REEL = `${BASE}/reel`;

export const reelHref = {
  home: REEL,
  agent: `${REEL}/agent`,
  growsearch: `${REEL}/growsearch`,
  about: `${REEL}/about`,
  contact: `${REEL}/about#contact`,
  pricing: `${REEL}/pricing`,
  /* The live site's working pages, shown inside the Ember shell. Their content
     is the live content; see reel/_live. */
  help: `${REEL}/help`,
  try: `${REEL}/try`,
  privacy: `${REEL}/privacy`,
  terms: `${REEL}/terms`,
  blog: `${REEL}/blog`,
  affiliates: `${REEL}/affiliates`,
};

/** Where a live-site address goes inside the reel; anything it has no copy of is left alone. */
export function reelLink(to: string): string {
  switch (to) {
    case "/":
      return reelHref.home;
    case "/contact":
      return reelHref.contact;
    case "/pricing":
      return reelHref.pricing;
    case "/about":
      return reelHref.about;
    case "/growsearch":
      return reelHref.growsearch;
    default:
      return to;
  }
}

export const REEL_TOOLS = [
  { key: "agent", name: "Growmerce Agent", status: "Soon", href: reelHref.agent },
  { key: "search", name: "Growsearch", status: "Live", href: reelHref.growsearch },
] as const;

export const isReel = (path: string) => path === REEL || path.startsWith(`${REEL}/`);
