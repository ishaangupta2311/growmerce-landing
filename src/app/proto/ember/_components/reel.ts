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

/* The apps, in the order they are shown. The nav's Products panel, the phone
   sheet and the footer all read this list, so a new app is one more row:
   `art` is its 3D mark (a cutout; "plush" for the Agent's toy, "mark" for a
   drawn icon), `tile` the colour of the glass tile it sits on (and of its world: "hot"
   is daylight on the sun, "dusk" the ember one), `big` the same object large
   enough to stand in a scene, `line` a sentence the site already says about
   it. */
export const REEL_TOOLS = [
  {
    key: "agent",
    name: "Growmerce Agent",
    status: "Soon",
    state: "Launching soon",
    line: "The shop assistant shoppers talk to.",
    art: "/r2/reel/plush/p-front.webp",
    cut: "plush",
    tile: "hot",
    big: "/r2/reel/plush/p-wave.webp",
    href: reelHref.agent,
  },
  {
    key: "search",
    name: "Growsearch",
    status: "Live",
    state: "Live on Shopify",
    line: "The search bar that gets what shoppers mean.",
    art: "/r2/ember/E-04gs-384.webp",
    cut: "mark",
    tile: "dusk",
    big: "/r2/ember/E-04gs.webp",
    href: reelHref.growsearch,
  },
] as const;

export const isReel = (path: string) => path === REEL || path.startsWith(`${REEL}/`);
