import { PRICING_URL } from "./site-urls";

export type FaqItem = { q: string; a: string };

/**
 * Every question the site answers, in one file.
 *
 * Each page renders its own set and the help centre renders all of them, so
 * the two cannot drift: there is one copy of each answer and the grouping
 * below is the only thing that decides where it appears.
 */

/* The home page's questions, from the owner's content document (Dec 2026). */
const GROWMERCE_FAQ: FaqItem[] = [
  {
    q: "What is Growmerce, and how does its AI staff work?",
    a: "Growmerce builds AI-powered assistants for ecommerce stores. Growmerce Agent helps shoppers through conversations, while Growsearch handles product discovery. Both are designed to handle routine shopping tasks without any kind of manual attention.",
  },
  {
    q: "What is Growsearch, and how does its AI-powered ecommerce search work?",
    a: "Growsearch is an AI-powered ecommerce search tool that understands natural-language queries, recognizes shopper intent, and matches searches with relevant catalog products instead of relying solely on exact keyword matches.",
  },
  {
    q: "Can Growmerce Agent help customers without a human salesperson?",
    a: "Yes. Growmerce Agent can answer supported shopping questions, suggest products, compare options, and assist with cart additions through voice or chat. Merchants still control its instructions and can review interactions when necessary.",
  },
  {
    q: "Do I need to hire someone to manage Growmerce?",
    a: "No dedicated employee is required just to operate Growmerce's routine shopping features. Merchants configure the tools and maintain their store information, while the products handle supported customer interactions automatically.",
  },
  {
    q: "How is Growsearch different from traditional ecommerce search?",
    a: "Traditional keyword-based search relies heavily on product names and matching terms. Growsearch uses semantic search technology to interpret meaning, recognize product attributes, and identify relevant results even when shoppers use different wording.",
  },
  {
    q: "Can Growsearch help identify missed sales opportunities?",
    a: "Growsearch provides ecommerce search analytics covering popular queries, product clicks, add-to-cart activity, and zero-result searches. These insights help merchants identify product discovery gaps and assess opportunities to improve their search experience.",
  },
  {
    q: "Does installing Growsearch require coding or a developer?",
    a: "Growsearch is designed for installation through Shopify without a full website rebuild. Merchants can connect their product catalog and configure the search experience through the app and Shopify theme settings.",
  },
  {
    q: "How much does Growsearch cost?",
    a: "Growsearch plans start at $49 per month, less than a day's pay for a part-time hire, for an assistant that never logs off.",
  },
];

/* The Grow Work page's questions, from the owner's Grow Work document (Dec 2026). */
const GROWWORK_FAQ: FaqItem[] = [
  {
    q: "What Is Grow Work?",
    a: "Grow Work is project management software that helps teams organize tasks, plan projects, track deadlines, and monitor progress in one place.",
  },
  {
    q: "Is Grow Work Free?",
    a: "Grow Work is free for up to 15 people. For larger teams, each additional group of up to 50 people costs $99 per month.",
  },
  {
    q: "Can I Manage Multiple Projects In Grow Work?",
    a: "Yes. You can manage different projects and use portfolios to group related projects and track progress.",
  },
  {
    q: "Does Grow Work Include A Project Calendar?",
    a: "Yes. Grow Work includes Calendar, List, Board, and Timeline views, so you can plan deadlines and see your work in the format that suits your team.",
  },
  {
    q: "Can I Track Project Status And Team Goals?",
    a: "Yes. Grow Work lets you check project status, set measurable goals, monitor key results, and view completion percentages.",
  },
  {
    q: "Can I Invite Clients To Grow Work?",
    a: "Yes. You can invite guests to specific projects without giving them access to the rest of your team's work.",
  },
  {
    q: "How Can I Get Access To Grow Work?",
    a: "Join the early-access list with your email. You'll be notified when Grow Work is ready for your team.",
  },
];

/* Figma repeats a placeholder "What is GrowSearch?"; these are the real ones. */
const HOME_FAQ: FaqItem[] = [
  {
    q: "What is Growsearch, and how is it different from Shopify's native search?",
    a: "Growsearch replaces your store's default search bar with one that understands full sentences, not just keywords. Shoppers can ask for \"skincare under $10\" or \"warm but not bulky\" and get real, in-stock products back, something Shopify's built-in search can't do, and you get analytics showing exactly which searches turned into checkouts.",
  },
  {
    q: "What happens when a shopper searches for something you don't stock?",
    a: "Never a dead end. Typos get corrected, intent gets read, and the nearest real shelf gets offered instead of an empty page: \"we don't have Kava drinks, but you might like these Kratom Seltzers.\" Every zero-result term is also logged as a buying list for you.",
  },
  {
    q: "Does Growsearch replace my Shopify search bar, or run alongside it?",
    a: "It replaces the search bar itself; shoppers use the exact box they always have, now running on Growsearch instead of Shopify's keyword matching. Your theme, checkout, and catalog stay exactly where they are.",
  },
  {
    q: "Is Growsearch an AI shopping assistant, or just a search upgrade?",
    a: "Both, in one bar. Shoppers can search normally or ask a full question and get an assistant-style answer grounded in your real stock, with no separate chat window to open.",
  },
  {
    q: "How long does setup take?",
    a: "Install from the Shopify App Store, and the search bar matches your existing theme automatically. There is nothing to design. Your catalog indexes itself from Shopify webhooks and stays current as products change. No replatforming, no developer, no six-week onboarding.",
  },
  {
    q: "How do I know it's actually making me money?",
    a: "Because it reports on itself. You see search-attributed checkouts, add-to-cart rate from results, click-through rate, zero-result rate, and full query-to-purchase journey replays, so the AI is judged on revenue.",
  },
  {
    q: "How is Growsearch different from Klevu or Searchspring?",
    a: "Growsearch is built for stores that want AI search live in minutes, not a re-platforming project: flat pricing from $49/month, install straight from the Shopify App Store, no revenue share, and no seat minimums. Klevu and Searchspring serve larger, more complex catalogs and price accordingly.",
  },
  {
    q: "What does it cost, and can I try it first?",
    a: "Plans start at $49/month on Shopify and WooCommerce. On Shopify, Compass comes with a 7-day free trial and Atlas with a 14-day one; Beacon has none. Pricing is a simple monthly number you can cancel, with no revenue share and no seat minimums.",
  },
];

const GROWSEARCH_FAQ: FaqItem[] = [
  {
    q: "How is Growsearch different from Shopify's default search?",
    a: "Default Shopify search matches keywords. Growsearch reads the sentence, including intent, price and attributes, so “skincare under $20” or “warm but not bulky” returns real, in-stock products instead of nothing.",
  },
  {
    q: "What happens when a shopper searches for something you don't carry?",
    a: "Growsearch corrects typos, reads intent, and offers the nearest real product instead of an empty results page. Every zero-result term is also logged for you, so you can see what shoppers wanted that you didn't have.",
  },
  {
    q: "Can shoppers refine results just by talking to it?",
    a: "Yes. Shoppers can narrow, switch products or adjust filters through a short AI conversation instead of clicking through menus. “Only under $20” filters results live, on top of your existing catalogue.",
  },
  {
    q: "How do I know search is actually making money?",
    a: "Growsearch reports on itself: search-attributed checkouts, add-to-cart rate, click-through rate, zero-result rate, and full query-to-purchase journey replays, all in one dashboard.",
  },
  {
    q: "How long does installation take?",
    a: "Install from the Shopify App Store and the search bar matches your theme automatically. Your catalogue indexes itself from Shopify webhooks and stays current as products change. No developer and no replatform.",
  },
];

const FEATURES_FAQ: FaqItem[] = [
  {
    q: "Do the filters work through conversation, or do shoppers still click through menus?",
    a: "Both work. Shoppers can click filter chips as usual, or just say “only under $20” and have the assistant apply, combine, or reset filters live, on top of your existing catalogue, with nothing to rebuild.",
  },
  {
    q: "Can shoppers add products to their cart directly from search results?",
    a: "Yes. Add-to-cart works straight from the results panel, and the cart count updates immediately. Shoppers never have to leave the search experience to buy.",
  },
  {
    q: "Does the AI slow search down?",
    a: "No. Native results appear instantly; semantic ranking and AI matches layer on top of them a moment later. Shoppers see something on-screen immediately, then it gets smarter.",
  },
  {
    q: "What exactly do I see in the merchant dashboard?",
    a: "Searches and unique visitors, click-through rate, add-to-cart rate, cart-to-purchase conversion, search-attributed checkouts via the Shopify Web Pixel, zero-result rate, average response time, and trending terms, updated continuously.",
  },
  {
    q: "Is the “ten you see” side just vanity metrics?",
    a: "No. Every number ties back to a step a shopper actually took, from search to click to cart to checkout, so you can judge the AI on revenue rather than on vibes.",
  },
];

const SOLUTIONS_FAQ: FaqItem[] = [
  {
    q: "Does Growsearch replace my Shopify search or sit on top of it?",
    a: "It sits on top. Your native results still render instantly. Growsearch layers intent matching, recovery and ranking over them, so the shopper never waits on a model and nothing breaks if the AI has an off day.",
  },
  {
    q: "We already have a filter app. Is this the same thing?",
    a: "No. Filters make the shopper do the work of narrowing. Growsearch reads the narrowing out of their sentence, and lets them keep adjusting it in conversation: “only under $20”, “actually show me sunscreens instead”.",
  },
  {
    q: "How quickly would we see whether it helped?",
    a: "Within days. Zero-result rate and search-attributed checkouts are visible from day one, so the comparison is against your own store's numbers rather than a case study.",
  },
  {
    q: "What about stores with huge or messy catalogues?",
    a: "That's the case it's built for. Metafields and custom attributes are indexed, out-of-stock items are ranked down rather than hidden, and drafts and archived products are excluded.",
  },
];

const PRICING_FAQ: FaqItem[] = [
  {
    q: "Is there really a free trial?",
    a: "Yes, on Shopify: 7 days on Compass and 14 days on Atlas. Beacon has none. You install Growsearch, point it at your catalogue and watch what your own shoppers search for before you decide anything.",
  },
  {
    q: "What counts as a search?",
    a: "One shopper query against your storefront. Follow-up refinements in the same conversation, such as “only under $20”, “show me sunscreens instead”, are part of that session, not new searches, so a browsing shopper doesn't burn your allowance.",
  },
  {
    q: "What happens if I go over my plan's searches?",
    a: "Search keeps working. We never switch your storefront off mid-month. We'll flag that you're trending over and suggest the tier that fits; if it was a one-off spike, nothing changes.",
  },
  {
    q: "Monthly or yearly: what's the difference?",
    a: "Only the price. Yearly saves between 7% and 15% depending on the tier; the product is identical. Start monthly if you want to stay light on your feet.",
  },
  {
    q: "Can I cancel, and do you take a cut of revenue?",
    a: "Cancel any time from your dashboard, and no, there is no revenue share and no per-seat pricing. A flat monthly number you can predict, which is the whole point.",
  },
];

const ABOUT_FAQ: FaqItem[] = [
  {
    q: "So what is Growmerce, exactly?",
    a: "An ecommerce AI studio. We own, build and operate the tools ourselves rather than reselling somebody else's model. Growsearch today, more to follow once each one has paying customers.",
  },
  {
    q: "Why only one product?",
    a: "Because a half-built suite helps nobody. Growsearch has to earn its place with real stores before the second tool gets any engineering time. That's a deliberate constraint, not a stage we're embarrassed about.",
  },
  {
    q: "Who is behind it?",
    a: "It's founder-led and serves stores globally. The person who writes the code is the person who answers your demo call, which is an advantage while we're small, and we intend to keep it as long as possible.",
  },
  {
    q: "What's next after Growsearch?",
    a: "Whatever the searches tell us. The zero-result terms and shopper questions Growsearch collects are the best product roadmap we could ask for, so the next tool will come out of real customer behaviour, not a brainstorm.",
  },
  {
    q: "How do I get in touch?",
    a: "Use the contact form on our About page, and we'll make sure it reaches the right person.",
  },
  {
    q: "Does Growmerce sell or share shopper data?",
    a: "No. Growmerce does not sell or share shopper data. Growsearch uses the information needed to make search work and report on its revenue, and your store's data stays tied to your store.",
  },
];

const FIT_FAQ: FaqItem[] = [
  {
    q: "How small is too small a catalogue?",
    a: "There is no hard number, but under roughly a hundred products a shopper can usually reach anything from your menus in two clicks, and search never becomes the path they take. The better signal is your own search volume: if the bar is barely used, fix that first. Growsearch makes search better, it does not make people start using it.",
  },
  {
    q: "How do I tell whether search actually drives my sales?",
    a: "Shopify reports on it. Compare the conversion rate of sessions that used search against sessions that did not. Searchers usually convert several times better. If the gap is wide and the share of searching sessions is meaningful, search is a lever. If almost nobody searches, it is not.",
  },
  {
    q: "We are on WooCommerce, not Shopify. Can we use it?",
    a: "Yes. Growsearch for WooCommerce is a WordPress plugin with its own plans, separate from the Shopify app. Its page, growmerce.ai/growsearch/woocommerce, shows how it is set up and whether checkout is open.",
  },
  {
    q: "What if we're not sure and want a second opinion?",
    a: "Say so. Send us your storefront and roughly what share of sessions use search, and we will tell you if it is not worth your money. We would rather lose the sale than have you cancel in month two.",
  },
  {
    q: "If we are a fit, how do we find out for certain?",
    a: "Run a free trial on your own catalogue: 7 days on Compass or 14 on Atlas, on Shopify. Zero-result rate and search-attributed checkouts show up from day one, so the answer comes from your own store's numbers rather than from us.",
  },
];

const COMPARE_FAQ: FaqItem[] = [
  {
    q: "Do I have to replace my existing search app?",
    a: "Only if it is handling the same search experience. Growsearch takes over storefront search, while separate filtering or merchandising tools can stay if they serve a different purpose. The key is to avoid running two systems that both control search results.",
  },
  {
    q: "How is Growsearch different from an AI chatbot?",
    a: "A chatbot usually sits beside the shopping experience. Growsearch works inside product discovery itself: understanding the query, ranking products, recovering failed searches, and connecting search activity to revenue.",
  },
  {
    q: "Recommendation apps already help increase AOV. Why add search?",
    a: "Recommendation tools usually act after a shopper has started browsing a product or category. Search captures intent earlier, when shoppers are actively telling you what they want and expecting the right products in return.",
  },
  {
    q: "Can I compare Growsearch against my current search?",
    a: "Yes. A free trial on Shopify, 7 days on Compass or 14 on Atlas, lets you test Growsearch on your own catalog and compare performance using metrics such as zero-result rate and search-attributed checkouts. That gives you a store-specific comparison rather than relying on generic benchmarks.",
  },
  {
    q: "What if my product catalog is messy?",
    a: "Growsearch can index metafields and custom attributes, rank out-of-stock products lower, and exclude draft or archived products. That makes it especially useful when basic keyword matching struggles with inconsistent catalog data.",
  },
  {
    q: "How difficult is Growsearch to set up?",
    a: "Growsearch is designed to work with your existing storefront rather than forcing a full rebuild. Once connected, it can begin indexing your catalog and powering a smarter search experience without changing the rest of your ecommerce stack.",
  },
  {
    q: "Who is Growsearch best for?",
    a: "Growsearch is a strong fit for ecommerce stores with growing catalogs, complex product attributes, high search usage, or shoppers who search in natural language rather than exact product names.",
  },
];

/**
 * The help centre's running order. `href` points at the page the set belongs
 * to, so a reader who wants the argument around an answer can go and get it.
 */
export const HELP_TOPICS = [
  {
    id: "growmerce",
    title: "Growmerce",
    blurb: "What Growmerce builds, how its AI staff works, and what it takes to run.",
    href: "/",
    hrefLabel: "Home",
    items: GROWMERCE_FAQ,
  },
  {
    id: "start",
    title: "Getting started",
    blurb: "What Growsearch is, what it costs, and what happens after you install it.",
    href: "/",
    hrefLabel: "Home",
    items: HOME_FAQ,
  },
  {
    id: "growsearch",
    title: "Growsearch",
    blurb: "The product itself: what it does to a query and what it does with the result.",
    href: "/growsearch",
    hrefLabel: "Growsearch",
    items: GROWSEARCH_FAQ,
  },
  {
    id: "features",
    title: "Features in detail",
    blurb: "Conversation, add-to-cart, ranking speed and what the dashboard reports.",
    href: "/growsearch/features",
    hrefLabel: "All features",
    items: FEATURES_FAQ,
  },
  {
    id: "solutions",
    title: "The problem it solves",
    blurb: "Where a keyword index loses you money, and how this sits on top of it.",
    href: "/solutions",
    hrefLabel: "Solutions",
    items: SOLUTIONS_FAQ,
  },
  {
    id: "compare",
    title: "Compared with the alternatives",
    blurb: "Native search, recommendation apps, AI plugins, and running them together.",
    href: "/compare",
    hrefLabel: "Compare",
    items: COMPARE_FAQ,
  },
  {
    id: "fit",
    title: "Whether it suits your store",
    blurb: "Catalogue size, how much your shoppers search, and which platforms are live.",
    href: "/fit",
    hrefLabel: "Is it a fit?",
    items: FIT_FAQ,
  },
  {
    id: "pricing",
    title: "Pricing and the trial",
    blurb: "What counts as a search, what happens if you go over, and how to cancel.",
    href: PRICING_URL,
    hrefLabel: "Pricing",
    items: PRICING_FAQ,
  },
  {
    id: "growwork",
    title: "Grow Work",
    blurb: "Project management for teams: what it does, what it costs, and how to get in.",
    href: "/growwork",
    hrefLabel: "Grow Work",
    items: GROWWORK_FAQ,
  },
  {
    id: "company",
    title: "About Growmerce",
    blurb: "Who builds this, why there is one product, and how to reach us.",
    href: "/about",
    hrefLabel: "About us",
    items: ABOUT_FAQ,
  },
] as const;

export {
  GROWMERCE_FAQ,
  GROWWORK_FAQ,
  HOME_FAQ,
  GROWSEARCH_FAQ,
  FEATURES_FAQ,
  SOLUTIONS_FAQ,
  PRICING_FAQ,
  ABOUT_FAQ,
  FIT_FAQ,
  COMPARE_FAQ,
};
