import { GROWSEARCH_HOME } from "@/lib/site-urls";
import { BASE } from "./data";

/* The site's addresses (round 4, "Reel Light": docs/redesign/reel-light-brief.md).

   On the production build every link is absolute. The Growsearch page is also
   served at search.growmerce.ai (next.config.ts rewrites that host's "/" to
   /growsearch), where a relative link would stay on that host; and a link to
   Growsearch goes straight to that host rather than through the redirect on
   www. Previews and local builds keep relative links, so they can be clicked
   through. SITE_LINK_ORIGIN is set in next.config.ts from Vercel's
   environment when the build runs. */
const ORIGIN = process.env.SITE_LINK_ORIGIN ?? "";
const at = (path: string) => `${ORIGIN}${path}`;

export const reelHref = {
  home: at("/"),
  agent: at("/agent"),
  growsearch: ORIGIN ? GROWSEARCH_HOME : "/growsearch",
  /* Growsearch for WooCommerce: its public page, and the account page where a
     plan is bought and managed. Both on this host only: the sign-in cookie
     is the host's (next.config.ts sends search.growmerce.ai's copies here). */
  woo: at("/growsearch/woocommerce"),
  wooAccount: at("/woocommerce"),
  growwork: at("/growwork"),
  growmailer: at("/growmailer"),
  about: at("/about"),
  contact: at("/about#contact"),
  pricing: at("/pricing"),
  help: at("/help"),
  try: at("/try"),
  privacy: at("/privacy"),
  terms: at("/terms"),
  blog: at("/blog"),
  affiliates: at("/affiliates"),
};

/** A link to one of the site's pages by its path, on the right host (see ORIGIN). */
export const siteLink = (path: string) => (path === "/growsearch" ? reelHref.growsearch : at(path));

/** The path of the page a link opens, whichever host it names. */
function pathOf(to: string): string {
  if (to === reelHref.growsearch) return "/growsearch";
  const path = ORIGIN && to.startsWith(ORIGIN) ? to.slice(ORIGIN.length) : to;
  return path.split("#")[0] || "/";
}

/** Whether a link opens the page that is showing (`here`, its path). */
export const isCurrent = (here: string, to: string) => pathOf(to) === here;

/** Whether the page that is showing is the link's page or one under it (a post under /blog). */
export const isWithin = (here: string, to: string) => {
  const path = pathOf(to);
  return here === path || here.startsWith(`${path}/`);
};

/* The site's pages in the nav after Products, in order. A section's pages
   all mark its link (`within`): a post marks Blog, signing in marks
   Affiliates. */
export const REEL_NAV = [
  { name: "Blog", href: reelHref.blog, within: true },
  { name: "Affiliates", href: reelHref.affiliates, within: true },
  { name: "About", href: reelHref.about, within: false },
] as const;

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

export const MAILER_MARK = "/img/logos/growmailer-mark.webp";

/* The apps, in the order they are shown. The nav's Products panel, the phone
   sheet and the footer all read this list, so a new app is one more row:
   `art` is its 3D mark (a cutout; "plush" for the Agent's toy, "mark" for a
   drawn icon), `tile` the colour of the glass tile it sits on, `line` a
   sentence the site already says about it, `platforms` the page for each
   platform it comes in, when it comes in more than one, and `status` what to
   know first about one that isn't open to everyone yet. `stage` is the
   ground its art stands on in the Products panel. */
export const REEL_TOOLS = [
  { key: "agent", name: "Growmerce Agent", line: "The shop assistant shoppers talk to.", art: "/r2/reel/plush/p-front.webp", cut: "plush", tile: "hot", stage: "peach", href: reelHref.agent, platforms: [], status: "Early access" },
  {
    key: "search",
    name: "Growsearch",
    line: "The search bar that gets what shoppers mean.",
    art: "/r2/ember/E-04gs-384.webp",
    cut: "mark",
    tile: "dusk",
    stage: "dusk",
    status: null,
    href: reelHref.growsearch,
    platforms: [
      { name: "Shopify", logo: "/img/logos/shopify-bag.svg", w: 15, h: 17, href: reelHref.growsearch },
      { name: "WooCommerce", logo: "/img/logos/woo-bubble.svg", w: 25, h: 15, href: reelHref.woo },
    ],
  },
  { key: "work", name: "Grow Work", line: "Tasks, projects and goals for your team.", art: "/img/logos/growwork-mark.webp", cut: "mark", tile: "hot", stage: "hot", href: reelHref.growwork, platforms: [], status: "Early access" },
  { key: "mail", name: "GrowMailer", line: "Send newsletters and email campaigns to your list.", art: MAILER_MARK, cut: "mark", tile: "plum", stage: "plum", href: reelHref.growmailer, platforms: [], status: "Early access" },
] as const;

/* The nav and footer are shared with the earlier Ember rounds under
   /proto/ember, which keep their own; everywhere else is this site. */
export const isReel = (path: string) => path !== BASE && !path.startsWith(`${BASE}/`);
