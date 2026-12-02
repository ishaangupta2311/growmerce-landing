import { BASE, href } from "./data";

/* Round 4 ("Reel Light", docs/redesign/reel-light-brief.md): the pages under
   /proto/ember/reel get a company-first nav and footer. One home, at /reel. */

export const REEL = `${BASE}/reel`;

export const reelHref = {
  home: REEL,
  agent: `${REEL}/agent`,
  growsearch: `${REEL}/growsearch`,
  about: href.about,
  contact: href.contact,
};

export const REEL_TOOLS = [
  { key: "agent", name: "Growmerce Agent", status: "Soon", href: reelHref.agent },
  { key: "search", name: "Growsearch", status: "Live", href: reelHref.growsearch },
] as const;

export const isReel = (path: string) => path === REEL || path.startsWith(`${REEL}/`);
