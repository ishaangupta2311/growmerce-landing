# Growmerce redesign: two directions

Design direction document for the landing-page redesign prototypes. Written 2026-10-25 by the design sub-agent for the lead who will build both prototypes. No app code here; this is the brief.

Companion mocks (static, reference only, open in a browser from this folder):

- `docs/redesign/mock-a.html` — Direction A hero and first section
- `docs/redesign/mock-b.html` — Direction B hero (CSS 3D stand-in for the WebGL wall)

---

## 0. Read this first: what both directions share

### 0.1 What is wrong with the current site

- The hero says "The high street of AI tools for ecommerce." A merchant cannot tell it is a search bar. Nothing on the first screen is the product.
- Orange is used for headings, bands, buttons, eyebrows, icons and chart bars. When everything is loud, nothing is emphasised.
- The first product screenshot is a full screen down, static, and small. The analytics, which competitors cannot show, is near the bottom in a card.
- "What is Growmerce fighting", six "who it's for" cards and an accordion of convictions are opinion. The page asserts; it does not show.
- "Platform" in the nav implies a suite. There is one product. The suite framing makes the one product look thin instead of making it look focused.

### 0.2 The one job

Within five seconds a merchant should know: **"This replaces my Shopify search bar with one that understands what shoppers mean, never shows 'no results', and tells me which searches sold."**

Both directions therefore:

1. Put a **working search** on the first screen. I agree the in-browser demo is the strongest possible hero. Nothing beats the product doing the thing, and no competitor's landing page lets you type.
2. Make the **merchant's side** the second act, not the footnote, and feed it with the visitor's own searches (see 0.4).
3. Drop every section that needs logos, testimonials or case studies. None exist. Honesty is a feature here ("Is it a fit?" is one of the best pages on the current site); both directions lean into it.

### 0.3 Brand vs product, in one line

> **Growmerce is the studio. Growsearch is the search bar it builds.**

How it reads on the site:

- Header: Growmerce logo. Nav item "Growsearch", not "Platform".
- Home page: Growsearch's page. Kicker: "Growsearch · by Growmerce". The studio is one footer sentence: "Growsearch is built by Growmerce, an ecommerce AI studio. One product today; more when this one has earned it."
- `/about`: the studio story. That is the only page about Growmerce-the-company.
- Coming-soon platforms (WooCommerce, BigCommerce) are a small line, never a logo row. A logo row of greyed-out logos reads as "not available" twice.

### 0.4 The shared demo engine

One client-side engine feeds both heroes. The two directions only render it differently.

- **Catalogue**: 40 products, seven categories, each with colour, price, material and intent tags. Appendix A has the exact list, chosen so that every canned query returns something good and "kava drinks" returns nothing.
- **Parser**: price limits, negation ("not white", "but not bulky"), colours, categories and synonyms, intent tags ("warm", "rain", "gift", "coffee"), typo correction, zero-result recovery to the nearest category, follow-ups that refine the current set ("only under $20", "in blue", "show me sunscreens instead"). Appendix B lists the canned queries and what each must do. Keep the parser simple and deterministic; it only has to be right on the catalogue it ships with.
- **Search log**: every demo search the visitor runs is appended to an in-memory log: query, result count, zero-result flag, click, add-to-cart. The merchant analytics section further down the page reads that log and shows a group titled **"From your searches on this page"** above the sample data. The visitor types "kava drinks" in the hero and, two screens later, sees it sitting in the zero-result list with "consider stocking: kratom seltzers". That is the single most persuasive interaction on the site. Build it in both directions before anything decorative.
- **Add to cart** works in the demo and bumps a cart count. It never goes anywhere; it is the proof that the bar sells.

### 0.5 Things both directions must not do

- No purple, no gradients as backgrounds, no glowing orbs, no sparkle emoji in copy. The assistant may use the product's own small ✦ glyph inside the demo UI and nowhere else.
- No bento grid of feature tiles with vague titles.
- No orange as an accent "for warmth". The founder is done with it. The G mark gets recoloured (ink in A, warm white in B); the orange-branded feature videos are used only on the product page, inside a frame, where their orange reads as the product's old brand rather than the site's.
- No fake logo row, no fake testimonial, no "trusted by 500 stores". The App Store listing link is the only social proof, and it is enough.

---

## Direction A — "Shopfront"

### A1. Concept

The home page *is* a store that has Growsearch installed. The first screen is a believable, good-looking storefront (a fictional general store, "Northfield General") with the search bar in focus. A typewriter asks it something; you can take over and type your own. Everything after that is evidence, rendered as live UI: the recovery from "kava drinks", the "only under $20" follow-up, the merchant dashboard showing the searches you just ran.

The visual world is warm paper, ink type, a serif for display, one deep green for action, and a lot of air. It looks like a well-run shop and a well-run company, not like an AI startup.

Why it fits this niche and buyer: a store owner judges tools by "would this look right on my site, and will it work the way I work". Light like Shopify admin, calm like a good DTC brand, product first. The serif display is the opposite of the tech clichés the competitors use (Klevu, Searchspring, Algolia, Boost are all blue/purple sans), and it says "we sell things" the way Mercury and Ramp use a serif to say "we handle money". Nothing on the page needs explaining because the product is doing the explaining.

### A2. Positioning and messaging

**Hero headline options**

1. **"Search that understands what shoppers mean."** ← use this. Plain, true, and the demo under it proves it instantly. Set "mean" in italic.
2. "The search bar that never says 'no results'." Strong, but leads with the villain and under-sells the assistant.
3. "Shoppers don't type keywords. Your search shouldn't need them." Clever, too long for 84px.

**Kicker**: `GROWSEARCH · AI SEARCH FOR SHOPIFY STORES`

**Subhead**: "Growsearch replaces your Shopify search with one that reads full sentences, offers the nearest thing when you don't stock it, and shows you which searches turned into orders. Live in minutes. No developer."

**CTAs**: primary **Install on Shopify** (App Store link, Shopify bag glyph). Secondary **See it on your store** (→ `/try`). Under the demo panel, a text link: "Want the real thing? Get the demo store password" (opens the email-gated modal). The search bar itself is the third call to action and the one most people will take.

**Proof line** (mono, small, under CTAs): "Live on the Shopify App Store · 14-day free trial, no card · From $49/month"

**Sections, headline + one line of body**

| # | Section | Headline | Body |
|---|---|---|---|
| S1 | Hero | Search that understands what shoppers *mean*. | (subhead above) |
| S2 | Two numbers | Nearly a third of searches end in nothing. / Shoppers who search convert 2–3× more often. | Your search bar is where the most decided shoppers go. Most bars lose a third of them. |
| S3a | Moment 1 | Say it how you'd say it. | Price, colour, "not white", "for a rainy commute": Growsearch reads the whole sentence, not the keywords in it. |
| S3b | Moment 2 | Never a dead end. | Typos get fixed. Things you don't stock get the nearest real product. Every miss is logged for you. |
| S3c | Moment 3 | Narrow by talking. | "Only under $20" refines the results in place. Add to cart without leaving the bar. |
| S4 | Fast first | Instant first. Smarter a moment later. | Native results appear immediately; AI ranking layers on top. No spinner while a model thinks. |
| S5 | Merchant | Every search is a shopper telling you what they want. | See which searches became orders, which returned nothing, and what to fix first. |
| S6 | Install | Live in minutes, in your theme's clothes. | Install from the App Store. The bar matches your fonts, colours and corners on its own. No developer, no replatforming. |
| S7 | Compare | Not a chatbot. Not a six-week project. | Native search matches words. Chatbots sit beside the store. Enterprise search takes a quarter. Growsearch is the bar itself, live this week. |
| S8 | Pricing | One flat number. Every plan has everything. | Tiers only change how much searching your shoppers do. 14-day trial, no card, billed through Shopify. |
| S9 | Fit | Honest answer: not every store needs this. | Under about a hundred products, menus do the job. If search drives your sales, this is for you. |
| S10 | FAQ | Questions merchants ask. | (six items from `HOME_FAQ`) |
| S11 | Final CTA | See Growsearch on your own store. | Type your store URL. We draw the bar on your storefront in about twenty seconds. |

**Footer brand line**: "Growsearch is built by Growmerce, an ecommerce AI studio. One product today; more when this one has earned it."

### A3. Visual system

**Colour**

| Role | Hex | Notes |
|---|---|---|
| Paper (page background) | `#F7F4EE` | Warm, not yellow. Never pure white as the page. |
| Paper deep (alternate sections) | `#EFEAE0` | S2, S5, S11. |
| Surface (cards, panels, dashboard) | `#FFFFFF` | White only on top of paper, so it reads as "a card". |
| Ink (headings, primary text) | `#141311` | |
| Ink 2 (body) | `#4B4843` | |
| Ink 3 (labels, captions, muted) | `#8A857C` | |
| Line | `#E3DED3` | Default 1px border. |
| Line strong | `#CFC8B9` | Secondary buttons, table header rules. |
| Green (accent, actions, "in stock", good) | `#0B5B3C` | Primary buttons, links, focus ring, chart primary. Hover `#094C32`. |
| Green tint | `#E4EFE6` | Assistant bubbles, selected chips, success pills. |
| Sage (demo store's UI colour) | `#B9C7A3` / tint `#E8EDDC` | The fictional store's "Add" buttons and bubble, matching the existing demo composites. The store has its own accent so it reads as a client, not as Growmerce. |
| Amber (attention, "worth checking") | `#C98A12` / tint `#FBF0D5` | Dashboard only. |
| Red (dead end, "fix first", zero result) | `#B8402A` / tint `#F8E4DE` | Dashboard and the zero-result pill only. Never for marketing copy. |
| Data series | green `#0B5B3C`, ink `#141311`, amber `#C98A12`, sage `#B9C7A3`, red `#B8402A` | Grid lines `#E3DED3`, axis text Ink 3. |
| Growmerce mark | Ink `#141311` on paper; white on green buttons | Recolour `public/brand/mark.svg`. |

Contrast: green on paper 8.1:1, white on green 7.6:1, Ink 3 on paper 4.6:1 (captions only, 14px+).

**Typography** (all via `next/font/google`)

| Role | Family | Weight | Size / leading / tracking |
|---|---|---|---|
| Display H1 | Instrument Serif | 400, italic for one emphasised word | `clamp(44px, 6.2vw, 84px)` / 0.98 / −0.01em |
| H2 | Instrument Serif | 400 | `clamp(34px, 4vw, 56px)` / 1.02 / −0.005em |
| H3, card titles | Geist | 600 | 22–24px / 1.25 / −0.01em |
| Body | Geist | 400 | 17px / 1.55 (desktop), 16px / 1.5 (mobile) |
| Body small, captions | Geist | 400 | 14–15px / 1.45 |
| Buttons | Geist | 500 | 15px, tracking 0 |
| Eyebrow, kicker, data labels | Geist Mono | 500 | 12px / 1 / +0.14em, uppercase |
| Numbers in dashboard | Geist Mono | 500 | tabular figures (`font-variant-numeric: tabular-nums`) |
| Fictional store's UI | Geist | 500/600 | its wordmark is letter-spaced caps |

The serif is for H1 and H2 only. Never in buttons, never in the demo UI, never below 34px. That rule is most of what makes this direction look expensive.

**Grid and spacing**: 12 columns, content max 1200px inside a 1280px container, 24px gutters, 32px side padding (20px mobile). Section padding 112px top/bottom desktop, 72px mobile. Everything on an 8px rhythm. Headline-to-body gap 20px, body-to-CTA gap 32px. Let sections breathe; the storefront panel is the only dense object.

**Corners**: buttons and inputs 12px, cards 16px, large panels (storefront, dashboard) 24px, chips and the search bar full pill. No 30px+ radii anywhere; that is what made the old site look bubbly.

**Borders and shadows**: hierarchy is drawn with 1px lines, not shadows. Exactly one shadow exists: the storefront/dashboard panel, `0 24px 60px -30px rgba(20,19,17,0.35)`. Hover lift on cards is `translateY(-2px)` and border darkening to Line strong, no shadow.

**Iconography**: 1.5px stroke, round joins, Ink or Ink 2, 20px grid (Lucide is fine as a base, swap anything that looks like a generic "AI" icon). No illustrations. No mascots. The pricing tiers get three tiny line glyphs (a beacon, a compass, a globe) at 18px, Ink 3.

**Imagery**: product photos on warm cream (`#F2EEE6`) backgrounds, soft daylight from the upper left, square. The existing tiles in `public/img/demos/tiles` are exactly this style; extend them to 40 (see A7). Dashboards are live DOM, never screenshots. The only photography that is not product is none: no stock photos of people, no laptops on desks.

**Texture**: optional 3% SVG noise over paper sections only, 220px tile. Skip it on mobile. If it is visible from a metre away, turn it down.

### A4. Home page, section by section

Header (both widths): 72px tall, paper at 100%. After 24px of scroll it compacts to 60px, paper at 85% with `backdrop-filter: blur(8px)` and a 1px Line underneath; transition 240ms ease-out-quart. Contents: Growmerce mark + wordmark, nav (A6), then "See demo" (secondary) and "Install on Shopify" (primary, 40px tall in the header). Mobile: mark + "Install" + hamburger that opens a full-height paper sheet (slide from right, 320ms ease-out-expo).

**S1 Hero** (1440 wide)

- Stacked, centred. Top padding 64px below the header.
- Text column max 820px: kicker (mono, green), H1 (two lines), subhead (max 56ch, Ink 2), CTA row (gap 12px), proof line (mono 12.5px, Ink 3). Vertical gaps 20 / 20 / 32 / 16.
- 48px below: the **storefront panel**, 1200 × ~640px, white, 1px Line, radius 24, the one shadow. It deliberately crosses the fold so the page invites a scroll. Inside:
  - Store strip (56px): "NORTHFIELD GENERAL" wordmark, its nav (Shop, Drinks, Home, Gifts), "Cart · 0". This is the client's store, so it uses the sage accent and its own wordmark.
  - Search bar: 64px tall pill, 1px Line, ✦ glyph at left in sage, round green-less submit button in the store's sage at right. Placeholder cycles canned queries via typewriter (38ms per character, 1,400ms hold, delete at 16ms per character); the cycle stops forever the moment the visitor focuses the bar.
  - Below the bar, two columns: **Assistant** (300px): mono label `ASSISTANT`, bubble in sage tint (radius 16) with the answer, a line "Showing 5 products.", and at the bottom an input "Ask a follow-up…" with an "Ask" button. **Results** (rest): a heading row (category name + one-line tagline, as in the existing composites), a 3×2 grid of product cards (1:1 photo, name 14px/1.3, price 14px 600, "Add" button in sage with bag icon), then a footer row: "See all results →" and "Cart · n".
  - Empty state (before the first query): the results area shows "Try asking:" and five query chips; the grid shows six "popular" products at 60% opacity. The typewriter starts 900ms after load.
  - Below the panel, outside it: the five chips repeated as plain pills (for mobile, where the inside chips are hidden), and the demo-store password link.
- **Mobile (<768px)**: H1 40px, subhead 16px, CTAs full width stacked. Panel is full-bleed with 16px margins, radius 20. Store strip is just wordmark + cart. Bar 52px. Assistant becomes one bubble above the grid; the follow-up input becomes a sticky bottom row inside the panel. Grid is two columns. Chips scroll horizontally under the bar.
- **Motion**: H1 lines rise 16px and fade in with 60ms stagger, 700ms ease-out-expo; subhead at +120ms, CTAs at +200ms; panel rises 24px and fades at +260ms. Typing gives the bar a focus ring `0 0 0 4px rgba(11,91,60,0.14)` in 180ms. Results: cards enter with `translateY(8px) scale(0.98)` → identity, 320ms ease-out-quart, 40ms stagger by rank. Assistant text appears word by word at 24ms per word. "Showing n products" counts up over 300ms. Add to cart: button text morphs to "Added ✓" in 180ms, the cart count scales 1 → 1.15 → 1 (spring, stiffness 400, damping 22). **Zero result**: the grid fades to a single card "We don't stock kava drinks." (ink, 20px), 600ms pause, then a second line "The closest thing we do have: kratom seltzers" and three cards slide in from the right (420ms, 40ms stagger). The assistant bubble gets a small Ink 3 chip "Logged for the merchant →"; clicking it smooth-scrolls to S5.

**S2 Two numbers**

- Full-width paper deep band, 160px tall desktop. Two columns split by a 1px vertical Line. Each: a serif numeral at 96px ("1 in 3", "2–3×") with a 15px caption in Ink 2 ("searches end in nothing" / "more often, shoppers who search convert"). Below each caption a 12px mono source note ("industry average" / "typical, searching vs non-searching sessions").
- Mobile: stacked, 72px numerals, horizontal rule between.
- Motion: fade only, 400ms, when 40% in view. No counting. This is a quiet beat between two loud ones.

**S3 Shopper moments** (scrollytelling)

- Two columns: left 44%, right 56% sticky. Left holds three steps, each `min-height: 100vh`, vertically centred: mono eyebrow (`01 / PLAIN LANGUAGE`), H2 serif 48px, body 17px, and the sample query in a mono pill ("something warm for a rainy commute"). Right is the storefront panel in compact mode (560px tall, no store strip) and it replays the step's query when the step enters. The visitor can type into it at any time; typing pauses the autoplay until they scroll to the next step.
- Step 1 "Say it how you'd say it": query "something warm for a rainy commute". Above the bar, small **x-ray tags** appear over the words: `WARM`, `RAIN`, `COMMUTE` (mono, green underline brackets, SVG). Results: umbrella, waxed jacket, scarf, beanie, travel mug, wool socks.
- Step 2 "Never a dead end": query "kava drinks" → the recovery flow; after it settles, a second mini-query runs in the same panel: "linnen shrit" → tag `FIXED → linen shirt`, six shirts.
- Step 3 "Narrow by talking": query "skincare" (six items) → follow-up typed into the assistant input "only under $20" → the two over-$20 items collapse, four remain → "Add" on the sunscreen → cart bumps.
- A 2px progress rail at the far left of the text column fills green with scroll (direct scroll map, no easing).
- Mobile: no sticky. Each step is text followed by its own compact panel that autoplays once when 60% in view. Panels are 440px tall.
- Motion: step enter threshold 45% of viewport; panel state changes use FLIP on the product cards (420ms, spring stiffness 170, damping 24) so cards visibly move rather than re-render; tag brackets draw in 300ms (stroke-dashoffset).

**S4 Fast first**

- One-third viewport, centred, max 880px. H2 serif 44px, body, then a timeline bar: 0 to 600ms, a marker at ~40ms "first results on screen" and a marker at ~350ms "AI ranking applied". Caption: "typical, measured on the demo store". A "Replay" text button plays the bar (a green fill grows along the track, linear, 600ms real-time) while the compact panel next to it shows cards re-ranking with FLIP as the second marker passes.
- Mobile: timeline then panel, stacked.

**S5 Merchant** (paper deep)

- H2 serif 56px, body 17px, max 640px, left-aligned. 40px below: the **dashboard panel**, 1200 × ~760px, white, radius 24, the one shadow. Live DOM:
  - Top row: 7 / 30 / 90-day segmented control (right), four KPI tiles (left): Searches `4,912`, Search-attributed revenue `$12,480`, Add-to-cart rate `18.4%`, Zero-result rate `4.3%`. Mono numerals 32px, label 12px mono.
  - Middle left (60%): "Top searches" table: query, searches, zero-result pill (red tint) where relevant, carts, orders. The first group is **"From your searches on this page"** with the visitor's queries marked "just now"; the sample rows sit below it. Empty state if they have not searched: "Type something in the search bar above and it will show up here."
  - Middle right (40%): "What to fix first": list of ranked items with `Fix first` (red tint) / `Worth checking` (amber tint) pills, e.g. "'kava drinks' has no match · 38 searches · consider stocking: kratom seltzers". If the visitor searched something with zero results, their term is at the top, pill `Just now`.
  - Bottom: "Journey replay": a horizontal timeline of one shopper: `searched "linen shirt but not white"` → `AI replied` → `clicked Sage Linen Shirt` → `added to cart` → `checkout $34.99`, with timestamps in mono. Clicking a row in Top searches loads that query's journey.
- Mobile: KPIs 2×2; tables become stacked cards; journey becomes vertical.
- Motion: KPI numerals count from 0 over 900ms ease-out-expo once, when the panel is 30% in view; table rows stagger 30ms; the fix-first items slide 8px. Switching 7/30/90 crossfades numbers (160ms) and re-counts from the previous value, not from zero.

**S6 Install**

- Three steps in a row (each: a 40px mono step number in green, H3, 15px body): 01 Install from the Shopify App Store · 02 Your catalogue indexes itself from Shopify webhooks · 03 The bar matches your theme automatically.
- Beneath: the **theme-matching demo**. A segmented control "Minimal / Boutique / Bold" above a compact bar + three result cards. Switching changes CSS variables (font family, accent, radius, border weight) with a 300ms crossfade: Minimal (Inter-like, black, 4px radius, hairline), Boutique (serif, warm brown, 16px radius), Bold (heavy grotesk, bright blue, 0px radius, thick border). Caption: "Three different themes. Nothing was configured."
- Mobile: steps stacked; demo full width.

**S7 Compare**

- A 4-column strip, 1px Line table: Native Shopify search · Chatbot apps · Enterprise search (Klevu, Searchspring) · Growsearch. Four rows: Reads full sentences · Lives in the search bar itself · Live this week · Flat monthly price. Green ✓ or Ink 3 em dash. Growsearch column has a paper-deep background. Link: "See the full comparison, including the same search run through both →" (to `/compare`).
- Mobile: the table scrolls horizontally with the row labels sticky left.

**S8 Pricing**

- Monthly / Yearly toggle (yearly shows "save 7–15%"). Three cards: **Beacon** $49, 5,000 searches/month · **Compass** $99, 20,000 searches, pill "Most picked", 1.5px Ink border · **Atlas** $199, unlimited. Same six-item "Everything included" list on all three (natural-language search, never-a-dead-end recovery, assistant and follow-ups, analytics and journey replay, theme matching, email support from the founder). Button on each: "Start 14-day trial" → App Store. Under the cards, 14px Ink 3: "Billed through Shopify. No revenue share, no seat minimums. Cancel any time." No fourth card, no "contact us".
- Mobile: stacked, Compass first.
- Motion: toggle crossfades prices 160ms; cards rise 12px on reveal, 60ms stagger.

**S9 Fit**

- Two columns. Left: H2, body, link "Read the honest version →" (`/fit`). Right: a small white card, the **fit check**: two sliders (Products in your catalogue: 20 → 5,000, log scale · Sessions that use search: 0 → 40%) and a verdict line that updates live: "Worth a trial" (green) / "Probably wait" (Ink 3) with one sentence of reason. Thresholds: under ~100 products or under ~5% search sessions → wait.
- Mobile: stacked.

**S10 FAQ**

- Two columns: H2 sticky left (serif 48px), accordion right. Questions Geist 17px 600, answers 16px Ink 2. Chevron rotates 200ms; height animates 240ms ease-out-quart. One open at a time.

**S11 Final CTA** (paper deep)

- Centred. H2 serif 56px, one line of body, a single input (store URL, 56px tall, pill) with a green "Show me" button inside it → `/try?store=`. Below: "or" and "Install on Shopify" as a secondary. That is the whole section.

**Footer**: five columns (A6), the brand line, the black Shopify App Store badge (official, never recoloured), "WooCommerce and BigCommerce: coming soon" as plain text, legal links, social icons in Ink 3.

**Smooth scroll**: Lenis, lerp 0.09, disabled on touch devices and when `prefers-reduced-motion` is set. With reduced motion, all transforms are removed and only 200ms opacity fades remain; the typewriter is replaced by a static placeholder and the first canned query renders immediately.

### A5. Where 3D or rich motion earns its place

**No three.js in Direction A.** The premium here comes from the product being real and the typography being disciplined; a WebGL scene would compete with the storefront for attention and cost the LCP budget that the hero demo needs. If the founder insists on one 3D moment for A, the only honest candidate is in S5: the zero-result list rendered as translucent "ghost" product slabs on a shelf, labelled with the searched terms and counts ("kava drinks × 38"), making the point that every miss is a product you could stock. Build it last, cut it first.

**One rich 2D/SVG moment** that must be built: the **x-ray parse** (used in S3 step 1 and on the product page). The query sits in a mono pill; under the relevant words, 1.5px green brackets draw in (stroke-dashoffset, 300ms, 80ms stagger, ease-out-quart) and a 12px mono tag rises 6px under each bracket (`WARM`, `RAIN`, `COMMUTE`, `≤ $20`, `NOT white`, `FIXED → linen`). Tags are green on green tint, 4px radius. When the query changes, tags FLIP to their new positions rather than popping. It is small, cheap, and it is the most "AI" thing on the page without a single sparkle.

### A6. Subpages and navigation

**Header nav** (desktop): `Growsearch ▾` (Overview `/growsearch`, Features `/growsearch/features`, Analytics `/growsearch#analytics`, Demo store (modal)) · `Pricing` · `Compare` · `Resources ▾` (Blog, Help centre, Is it a fit?, About) · right: `See demo` (secondary), `Install on Shopify` (primary). The dropdowns are simple 2-column lists with 13px Ink 3 notes, 12px radius, 1px Line, no icons, no mega-menu imagery.

**Footer**: Product (Growsearch, Features, Pricing, Try on your store, Demo store) · Compare (vs Shopify search, vs Klevu, vs Searchspring, vs chatbots, vs recommendation apps) · Resources (Blog, Help centre, Is it a fit?, Newsroom) · Company (About, Contact, Affiliates) · Legal (Privacy, Terms). Then the brand line and the App Store badge.

**Pages the prototype should include**, with outline and key headline:

1. **Home** (above).
2. **Growsearch** `/growsearch`: H1 "The search bar, explained." Sections: compact demo (the same panel, no store strip) · "Ten things your shoppers feel" (six rows: the six shopper-facing rows from `rows-data.ts`, each a two-column row with copy left and the existing feature video right, inside a 16px-radius white frame on paper so the orange videos read as product footage) · "Ten things you see" (the four merchant rows, same treatment) · analytics anchor: the dashboard panel from S5 · install steps · FAQ (`GROWSEARCH_FAQ`) · final CTA. The `/growsearch/features` page can become a redirect to this page's rows; one product page is enough.
3. **Pricing** `/pricing`: H1 "One flat number. Every plan has everything." Sections: toggle + three cards (S8) · "What counts as a search" explainer (three short paragraphs) · the "over your plan" promise ("search keeps working; we never switch your storefront off") · comparison table of the three tiers (searches, stores, support) · FAQ (`PRICING_FAQ`) · CTA.
4. **Compare** `/compare`: H1 "The same search, run through both." Hero is a **before/after slider**: a storefront with native Shopify results on the left and Growsearch results on the right, a draggable 2px green divider with a round handle; the query is in a mono pill above and can be swapped from five chips. Then: capability table (reuse `CapabilityTable` data) · "Where each alternative is right" (honest short paragraphs for native / chatbot / enterprise / recommendation apps) · FAQ · CTA. Drop the third-party benchmark figures; they are other vendors' numbers.
5. **Is it a fit?** `/fit`: H1 "Not every store needs this." Hero: the fit check tool, full size (two sliders, verdict, one paragraph explanation). Then "A good fit if" (four rows) · "Not a fit if" (four short cards, paper deep) · "On WooCommerce? Wait." (one honest paragraph) · FAQ · CTA "Still not sure? Send us your store" (contact).
6. **Try** `/try`: keep the current flow. H1 "See Growsearch on your own store." Left: the form card; right: the three "what happens next" steps. Restyle only.
7. **Contact** `/contact`: H1 "Talk to the person who built it." One short form (store URL, email, message) and a paragraph: founder-led, replies in a day, "if it's not a fit we'll say so".
8. **About** `/about`: H1 "An ecommerce AI studio with one product, on purpose." Three short sections: what Growmerce is · why only Growsearch · what comes next (the roadmap comes from zero-result data) · FAQ (`ABOUT_FAQ`).

Affiliates, blog and help centre keep their current structure and inherit the new tokens.

### A7. New assets

- **Demo catalogue photos (40)**. Art direction, matching the existing 12 tiles: single product, centred, on a warm cream seamless background (`#F2EEE6`), soft daylight from the upper left, gentle contact shadow, slight warmth, no props except where the product needs context (a mug can have steam, a candle can be lit). Straight-on or 3/4 view, product fills 70% of frame. Square 1:1, generate at 1024², deliver WebP at 512² (tiles) and 1024² (hover/zoom). Not transparent; the uniform cream is what keeps the grid calm. Appendix A names every product so the image model can generate them in one batch with one style prompt.
- **Fictional store wordmark**: "NORTHFIELD GENERAL" as SVG text in Geist 600, letter-spaced, with a small 16px line-drawn leaf or pine mark in sage. Any fictional name works; it must not be a real store.
- **Theme-matching demo**: no images; three CSS variable sets.
- **Growmerce mark recolour**: `mark.svg` in Ink `#141311` and in white.
- **Pricing glyphs**: beacon, compass, globe, 1.5px line, 24px artboard.
- **Open Graph image**: the storefront panel with "linen shirt but not white" answered, on paper, with the headline. 1200×630.
- **Compare page**: the native Shopify "no results" side needs one honest screenshot of a default theme's search results page; the existing `native-search-capture.md` process covers it.

### A8. Three things that make it premium, three ways a builder ruins it

**Premium**

1. **Type discipline.** Serif only at H1/H2, one weight, one italic word per headline at most. Everything else is Geist at four sizes. The result reads as a magazine wrapping a product, which is the whole idea.
2. **The storefront must look like a real, nice store.** Own wordmark, own accent, real photography, a cart count that moves, category taglines, a "See all results" link that goes nowhere but exists. If it looks like a wireframe, the page says "mock-up"; if it looks like a store, the page says "this is what you'd get".
3. **Lines, not shadows; paper, not white.** One shadow on the panel. Everything else is 1px Line on paper with white cards. Warm, flat, and quiet is what makes the green buttons and the serif headlines land.

**Ruin**

1. **Orange creeping back** "just for a warm accent" in the chart or a pill. Then it is the old site in a new font. Amber and red exist only inside the dashboard.
2. **Too much motion.** Reveals larger than 16px, slower than 500ms, or on every element. The storefront's own animations (results, assistant, cart) are the show; the page chrome should barely move.
3. **Screenshots instead of live DOM.** A blurry PNG of a dashboard in a 24px-radius card is the single fastest way to make the merchant section look like every other Shopify app listing. Build the dashboard as components.

---

## Direction B — "Instrument"

### B1. Concept

Growsearch as the instrument a merchant operates. The first screen is a dark studio stage. Behind the headline stands a wall of real product cards on shelves, lit like a shop window at night. A search bar floats in front of it. Type, and the wall responds physically: the query is parsed into mono tags under the bar, matched products lift off the shelves and line up in front of you, everything else dims; search for something the store doesn't stock and the front row empties, the camera pans to the next bay, and the nearest real products light up. Under the bar runs a ledger ticker: every search, click and cart, timestamped, the way the merchant sees it.

The visual world is warm graphite, a sharp grotesk for display, a monospace for everything that is a number or a label, and one signal colour, a warm yellow, used like a highlighter. The merchant analytics section is the page's only light-paper block: the lights come on when you get to the numbers.

Why it fits this niche and buyer: the ecommerce manager lives in dashboards and judges tools by whether they can see what happened. This direction sells **mechanism and measurement**: you watch the bar understand a sentence, and you watch the sale get logged. It is also the showpiece: the 3D wall is a real, physical demonstration of "search that understands", not decoration, because it is driven by the same engine. Against the category's flat blue SaaS pages it looks like a product that takes itself seriously.

### B2. Positioning and messaging

**Hero headline options**

1. **"Search that understands shoppers, and shows you the receipts."** ← use this. Both halves of the product in one line, and it has a voice.
2. "Know what every shopper meant. Sell it to them." Sharp, but hides the word "search" from the five-second test.
3. "Search that reads the sentence. Analytics that read the sale." Accurate, slightly cold.

**Kicker**: `GROWSEARCH — AI SEARCH FOR SHOPIFY`

**Subhead**: "Shoppers type sentences. Growsearch reads the price, the colour, the 'not white', fixes the typo, and when you don't stock it, offers the nearest thing you do. Then it shows you which searches became orders. Installs in minutes."

**CTAs**: primary **Install on Shopify** (yellow). Secondary **Try it on your store** (`/try`). The bar on the stage is the real call to action.

**Proof line** (mono): `LIVE ON THE SHOPIFY APP STORE · 14-DAY TRIAL, NO CARD · FROM $49/MO`

**Sections, headline + one line of body**

| # | Section | Headline | Body |
|---|---|---|---|
| S1 | Hero | Search that understands shoppers, and shows you the receipts. | (subhead above) |
| S2 | X-ray | How it reads a sentence. | Price, colour, material, negation, intent. Every word is used; none are required. |
| S3 | Dead end | When you don't stock it, it finds the next shelf. | Typos corrected, intent kept, nearest real products offered. The miss is logged for you. |
| S4 | Assistant | Narrowing you can watch. | "Only under $20" drops the rest in place. Add to cart from the results. No separate chatbot. |
| S5 | Fast first | First results in milliseconds. Smarter ones a moment later. | Native results render instantly. The AI ranking lands on top of them, never instead. |
| S6 | Ledger (paper) | Every search, on the record. | Search-attributed revenue, zero-result terms, journey replays, and a ranked list of what to fix first. |
| S7 | Install | Three steps. No developer. | Install from the App Store. Your catalogue indexes itself. The bar matches your theme on its own. |
| S8 | Compare | Not a chatbot. Not a platform migration. | Native search matches words; chatbots sit beside the store; enterprise search takes a quarter and a contract. |
| S9 | Pricing | Flat price. Whole product. | Tiers change the search volume, nothing else. 14-day trial, billed through Shopify. |
| S10 | Fit | Small catalogue? You may not need us yet. | Under about a hundred products, menus do the job. Check in thirty seconds. |
| S11 | FAQ | Questions merchants ask. | (six items) |
| S12 | Final CTA | Point it at your store. | Type your store URL; we draw Growsearch on your storefront in about twenty seconds. |

**Footer brand line**: same sentence as A, set in mono at 13px.

### B3. Visual system

**Colour**

| Role | Hex | Notes |
|---|---|---|
| Stage (page background) | `#0E0F11` | Warm graphite. Never pure black, never blue-black. |
| Stage 2 (raised sections) | `#15171A` | Alternate sections, dropdowns. |
| Surface (cards on dark) | `#1C1F23` | Search bar, pricing cards, result list. |
| Border | `#2A2E34` | Default 1px on dark. |
| Hairline | `#22262B` | Section dividers, table rules, dot grid. |
| Text primary | `#F2F1ED` | Warm white, not `#FFF`. |
| Text secondary | `#A7ABB3` | Body on dark. |
| Text muted | `#6E737C` | Labels, ticker. |
| Signal (accent) | `#F5D547` | Primary button fill, matched tokens, selected series, focus ring. Hover `#FFE066`. Tint on dark `rgba(245,213,71,0.12)`. |
| Paper (light insert) | `#F4F3F0` | S6 ledger and pricing table body. Paper text `#121315`, paper secondary `#5B5F66`, paper line `#DDDBD5`. |
| Good / in stock | `#7FD6A8` | Dashboard only. |
| Attention | `#F5D547` | Same as Signal, used as "worth checking". |
| Dead end / fix first | `#F0614A` | Zero-result rows, "fix first" pill. Never in marketing copy. |
| Data series | signal `#F5D547`, ice `#8CC8FF`, mint `#7FD6A8`, coral `#F0614A`, baseline `#5A6069` | On paper the same hues darkened one step: `#B89A12`, `#2F7FC4`, `#1F8F5B`, `#C8422E`. |
| Growmerce mark | Text primary on stage; Stage on Signal buttons | |

Rule for Signal: it appears on screen in at most three places at once: the primary button, the parsed tokens, and one highlighted number or series. If a fourth yellow thing is visible, remove one. That restraint is the difference between "instrument" and "caution tape".

Contrast: Signal on Stage 13.5:1, Text secondary on Stage 7.3:1, Text muted on Stage 3.9:1 (labels 12px mono and above only, never body).

**Typography**

| Role | Family | Weight / axis | Size / leading / tracking |
|---|---|---|---|
| Display H1 | Archivo (variable) | 600, `wdth` 95 | `clamp(40px, 5.6vw, 76px)` / 1.0 / −0.02em |
| H2 | Archivo | 600, `wdth` 95 | `clamp(30px, 3.6vw, 48px)` / 1.04 / −0.015em |
| H3 | Archivo | 600, `wdth` 100 | 22px / 1.2 |
| Body | Inter | 400 | 16px / 1.6 (17px on paper sections) |
| Body small | Inter | 400 | 14px / 1.5 |
| Buttons | Inter | 500 | 14.5px, tracking +0.005em |
| Eyebrow, labels, tags, ticker | JetBrains Mono | 500 | 12px / 1 / +0.16em uppercase (tags), +0.04em (ticker, mixed case) |
| Numbers everywhere | JetBrains Mono | 500 | tabular, 32px KPIs, 14px tables, 40px prices |

Archivo's width axis is the instrument signature: display at `wdth` 95 looks like signage; never go below 90 (it turns into a poster font) and never use it for body.

**Grid and spacing**: 12 columns, content max 1240px, 24px gutters, 40px side padding (20px mobile). Sections are divided by full-bleed 1px hairlines rather than by background changes; section padding 96px desktop, 64px mobile. Tighter than A on purpose: 8px rhythm, 16px headline-to-body, 28px body-to-CTA. Dense where there is data, empty where there is a headline.

**Corners**: buttons and inputs 8px, cards 12px, large panels 20px, tags 4px. Nothing is a pill except the toggle thumb.

**Borders and shadows**: 1px Border on every surface; hairlines inside. No shadows on cards. The floating bar has `0 30px 80px -40px rgba(0,0,0,0.8)` so it sits in front of the wall. No glows, no bloom, no coloured shadows.

**Iconography**: 1.5px stroke, square-ish joins, Text secondary, 20px grid, aligned to the mono baseline. No illustration. The assistant has no avatar; it is labelled `ASSISTANT` in mono.

**Imagery**: the same 40 product photos as A (cream background), because in this direction they are *cards*: thin slabs with a printed photo, which is literally what a product card is. On the dark stage the cream faces read as lit shelves. No cutout objects floating in black; that is the AI-startup trope this direction avoids by keeping everything a physical card on a physical shelf.

**Texture**: an 8px dot grid at `rgba(255,255,255,0.04)` behind the hero only, masked out under the copy with a radial gradient so the headline sits on clean graphite. Nowhere else.

### B4. Home page, section by section

Header: 64px, Stage at 80% with `backdrop-filter: blur(10px)`, 1px Hairline underneath from the start. Mark + wordmark in Text primary; nav links Text secondary, Text primary on hover (120ms); "Try it on your store" secondary and "Install on Shopify" Signal primary at 38px tall. Mobile: mark, Install, hamburger (full-height Stage 2 sheet).

**S1 Hero** (1440 wide, `min-height: max(100vh, 760px)`)

- The r3f canvas fills the section behind everything (B5 has the scene). The DOM layer:
  - Left column, x 80 → 600px, vertically centred: kicker (mono Signal), H1 (three lines at 76px), subhead (Text secondary, max 48ch), CTA row, proof line. The copy sits on a radial mask that fades the dot grid and dims the wall behind it to 55% so the type stays readable.
  - Bottom centre, 120px from the bottom edge: the **bar**, 720 × 60px, Surface, 1px Border, radius 12, a 2px Signal caret, placeholder in mono Text muted. Enter or the "→" button submits; the typewriter cycles the canned queries until focus.
  - Under the bar, 12px gap: the **parse tags**, a row of 4px-radius chips, mono 12px, Signal text on Signal tint, each `LABEL value`: `CATEGORY shirt` · `MATERIAL linen` · `NOT white`. They appear per token as the parser reads it.
  - Right of the bar, the **front row**: HTML labels (drei `<Html>`) under each lifted product: name 13px Inter, price 13px mono, a 28px "Add" button in Signal. Up to six.
  - Bottom edge: the **ticker**, 36px tall, Hairline above, mono 12px Text muted, scrolling left at 60px/s with a pause on hover: `12:04:31  SEARCH "linen shirt but not white"  →  5 RESULTS  →  CLICK Sage Linen Shirt  →  ADD TO CART $34.99  →  CHECKOUT`. Each demo search the visitor runs is appended to the ticker live.
- Mobile (<1024px): no canvas. A pre-rendered poster of the wall (B7) sits behind at 45% opacity with a bottom fade to Stage. Copy stacked, H1 40px, bar full width at 52px, tags scroll horizontally, front row becomes a 2-column card grid under the bar, ticker stays at the bottom of the section.
- Motion (DOM): kicker and H1 lines rise 16px, 600ms ease-out-expo, 70ms stagger; the bar rises 20px at +350ms; tags pop `scale(0.9) → 1` in 180ms ease-out-quart, 70ms apart; front-row labels fade in 120ms after their slab arrives; the ticker starts after the first result. Typing: the caret blinks at 1s; the bar's border goes Signal at 40% in 150ms.

**S2 X-ray**

- Stage 2 background, hairlines above and below. The sentence is set huge in Archivo 64px Text primary, max 1000px, e.g. "something warm for a rainy commute, under $40". Under the relevant words, 1.5px Signal brackets draw in (SVG, stroke-dashoffset, 500ms ease-out-quart, 90ms stagger) and mono tags rise under them: `INTENT warm` · `CONTEXT rain · commute` · `PRICE ≤ 40`. Under the sentence, a row of five query buttons (secondary style) swaps the sentence; words FLIP to new positions (380ms) and brackets redraw.
- Right of the sentence on wide screens (or below on narrow), three mono-labelled cards on Surface: `01 READS` "price, colour, material, negation, intent" · `02 FIXES` "'linnen shrit' → linen shirt" · `03 FALLS BACK` "no kava drinks → kratom seltzers".
- Mobile: sentence 32px, tags stack beneath, cards stack.

**S3 Dead end** (second use of the 3D scene; B5 describes the camera move)

- Split: left 40% text (eyebrow, H2, body, and a mono "what happened" list: `SEARCH "kava drinks"` · `0 EXACT MATCHES` · `NEAREST SHELF: kratom seltzers` · `LOGGED FOR MERCHANT ✓`), right 60% a second canvas (or the 2D fallback: the wall as a CSS grid of cards) showing two bays. On entering the viewport: the bay on the left empties (slabs recede and dim), the camera pans right 1.5 units, three slabs in the right bay lift and brighten. A "Replay" mono button under it.
- Below, a one-line typo example in the same style: `"linnen shrit"` → `FIXED → linen shirt` → six slabs.
- Mobile: text, then the 2D fallback (always 2D on mobile), then the typo line.

**S4 Assistant**

- Split: right 45% text, left 55% a **results list** on Surface (not a grid): rows with 56px photo, name, mono price, "Add". Above the list the bar shows "skincare"; a follow-up input at the bottom of the list reads "only under $20". On scroll-enter the follow-up types itself; rows with price > 20 get their price struck through in Text muted (120ms) then collapse (height → 0, 320ms ease-out-quart, 40ms stagger); the remaining four re-space. Then "Add" on the sunscreen flips to "Added" and a cart count in the list header bumps. The visitor can type their own follow-up.
- Mobile: text, then the list.

**S5 Fast first**

- Short section, max 880px. H2, body. A horizontal mono timeline 0 → 600ms with two markers (`40ms FIRST RESULTS`, `350ms AI RANKING`) and the caption "typical, measured on the demo store". "Replay" animates a Signal fill along the track (linear, real time) while a compact results list next to it re-orders with FLIP at the second marker.

**S6 Ledger** (paper section, the page's only light block)

- Full-bleed Paper. Everything inside uses the paper text colours; Signal is replaced by its darkened step `#B89A12` for selected states. H2 in Archivo ink, body. Then the **ledger panel**, 1240 × ~780px, white, 1px paper line, radius 20:
  - KPI strip: four tiles with 32px mono numerals (same numbers as A), 7/30/90 control.
  - "Top searches" as a ledger table: hairline rows, mono numbers right-aligned, zero-result rows marked with a coral dot and the text `0 RESULTS`. First group **"From your searches on this page"** with the visitor's queries marked `JUST NOW`. Empty state copy as in A.
  - "What to fix first": ranked list with `FIX FIRST` (coral) and `WORTH CHECKING` (darkened Signal) pills; the visitor's zero-result term at the top if there is one.
  - "Journey replay": vertical ledger: `12:04:31 SEARCH "linen shirt but not white"` · `12:04:32 AI "Which option best matches…"` · `12:04:41 CLICK Sage Linen Shirt` · `12:04:55 ADD TO CART $34.99` · `12:06:10 CHECKOUT $34.99`. Clicking a Top searches row loads that journey; the visitor's own hero searches have real journeys (whatever they clicked and added).
- Mobile: KPIs 2×2, tables as stacked rows, ledger stays vertical.
- Motion: on reveal the panel's numbers count from 0 over 900ms ease-out-expo; ledger rows type in top to bottom (opacity, 30ms stagger). Hovering a row shows a 2px Signal-dark bar at its left edge.

**S7 Install**

- Three columns on Stage 2, each led by a mono `01` / `02` / `03` in Signal, H3 and 15px body. Beneath: the theme-matching demo (same behaviour as A6's, styled on Surface): "Minimal / Boutique / Bold" segmented control, compact bar and three cards reskin via CSS variables, 300ms crossfade, caption "Three themes. Nothing configured."

**S8 Compare**

- Matrix table on Stage, hairline rules, mono header row: Native · Chatbots · Enterprise (Klevu, Searchspring) · Growsearch. Rows: reads sentences · in the bar itself · live this week · flat monthly price. Signal ✓, Text muted —. Growsearch column has a Signal 2px top rule. Link to `/compare`.
- Mobile: horizontal scroll, sticky row labels.

**S9 Pricing**

- Three Surface cards, Border 1px; Compass has a 2px Signal top rule and a mono `MOST PICKED` pill. Prices 40px mono, "/mo" 14px Text muted; monthly/yearly toggle; same six-item list; "Start 14-day trial" (Signal on Compass, secondary on the others); note line as in A. No fourth card.
- Mobile: stacked, Compass first.

**S10 Fit**

- Two columns: text, then the fit-check card (two sliders, verdict in mono: `WORTH A TRIAL` in mint / `PROBABLY WAIT` in Text muted). Link to `/fit`.

**S11 FAQ**

- Single column, max 820px, hairline-separated rows, Inter 17px 500 questions, chevron rotate 200ms, height 240ms.

**S12 Final CTA**

- The bar, again, 100px taller than in the hero (72px), alone on Stage with the dot grid: placeholder "yourstore.com", Signal "Show me" button inside → `/try?store=`. H2 above, "or Install on Shopify" link below.

**Footer**: Stage 2, five columns (same structure as A6), brand line in mono, App Store badge, legal, socials in Text muted.

**Smooth scroll**: Lenis, lerp 0.08, off on touch. Reduced motion: canvas renders a static frame (no drift, no spring; results snap), tags appear without pop, ticker is static text.

### B5. The 3D scene, specified for a three.js / r3f specialist

Two uses of one scene component: the hero wall (S1) and the "next shelf" (S3). Build S1 first; S3 reuses it with a different initial state and camera move. **The scene must respond to the search engine; if it ever becomes decoration, cut it.**

**Canvas**: fills the hero section; `dpr=[1, 1.75]`; `antialias`; `toneMapping: ACESFilmic`, exposure 1.05; `outputColorSpace: sRGB`; transparent clear colour so the CSS Stage and dot grid show through; `frameloop="always"` only while the hero is in view (switch to `"demand"` when scrolled past). Lazy-load the canvas after the DOM hero paints (dynamic import, `ssr: false`); the DOM hero with the poster is the LCP, never the canvas.

**Units**: 1 unit ≈ 10cm. Product cards are 1.0 × 1.25 × 0.035 units (a 4:5 card, 3.5mm thick).

**Objects**

- 40 **slabs**: drei `<RoundedBox args={[1, 1.25, 0.035]} radius={0.05} smoothness={4}>`. Six-material array: front face `MeshStandardMaterial` with the product photo (cream-background WebP, 512², `colorSpace: sRGB`, anisotropy 8), `roughness 0.9`, `metalness 0`; the other five faces cream `#EDE9E1`, `roughness 0.95`. No clearcoat, no sheen: this is matte card stock.
- 5 **shelves**: `BoxGeometry(11, 0.06, 1.3)` in `#1A1C20`, `roughness 0.9`, `metalness 0.05`, one per row, at y = row baseline − 0.66. A **back wall** plane 14 × 9 at z = −1.6 in `#131417`, `roughness 1` (it exists to receive shadows and to stop the stage looking like a void).
- Rest layout: 8 columns × 5 rows. `x = (col − 3.5) × 1.22 + 1.6` (the wall is offset right so it sits behind the right 60% of the viewport), `y = (row − 2) × 1.5`, `z = −1.2`, each slab leaning back 6° (rotation.x = −0.105) on its shelf with jitter: rotation.y ±3°, x offset ±0.04, so it reads as hand-placed. Deterministic jitter (seeded by index) so SSR poster and client match.

**Lighting** (the whole premium is here)

- Key: `RectAreaLight` 6 × 6, colour `#FFF2DC`, intensity 7, at (−4, 5, 6) looking at (1, 0, −1). This is the softbox; it gives the cream faces a gentle top-left gradient.
- Rim: `DirectionalLight` colour `#CFE3FF`, intensity 0.6, at (6, 3, 4), `castShadow`, shadow map 2048, `shadow.bias −0.0005`, `shadow.radius 4` (PCFSoft). Slabs cast onto shelves and the back wall; this contact is what makes them physical.
- Ambient `0.22`, colour `#FFF8EE`.
- drei `<Environment preset="studio" environmentIntensity={0.3} />`, background off. No HDRI visible, no reflections stronger than a hint.
- No bloom, no god rays, no fog. drei `<ContactShadows>` under the front row only (y of the lifted slabs − 0.63, opacity 0.45, blur 2.2, far 3, resolution 1024).

**Camera**

- `PerspectiveCamera fov 30`, rest position (0.8, 0.4, 10.2), looking at (1.4, 0.1, 0).
- Mouse parallax: target offset ±0.25 x, ±0.12 y from pointer position, `damp` with lambda 4 (drei `easing.damp3`). Off on touch and with reduced motion.
- Scroll link: as the hero scrolls out (progress 0 → 1 over the hero's height), camera z 10.2 → 7.6 and y 0.4 → 1.5, lookAt y 0.1 → −0.4 (you end up looking down at the front row as the section leaves). Direct map through a damp with lambda 6; no easing curve on top.

**Interaction with the engine**

- **Idle**: slabs sit on shelves. Every 7s one random slab lifts 0.03 and settles (spring), like a card being nudged. Subtle enough to miss.
- **Query parsed** (engine returns ranked matches): matched slabs (max 6) animate to the **front row**: positions `x = 2.2 + (i % 3) × 1.3`, `y = (i < 3 ? 0.55 : −0.95)`, `z = 2.4`, rotation (0, 0, 0), scale 1.12. Spring: stiffness 120, damping 18, mass 1, staggered 35ms by rank. Unmatched slabs stay put; their front material `color` lerps from white to `#8C8C8C` over 400ms (they dim, they do not disappear). Front-row HTML labels fade in 120ms after each arrival.
- **New query**: current front row springs back to its shelf slots (stiffness 140, damping 20) while new matches lift; slabs that are in both sets just re-grid (FLIP in 3D is free here: same spring, new target).
- **Zero result**: front row returns to shelves, all slabs dim to `#6E6E6E` for 500ms, then the camera pans +1.6 x over 600ms (expo out) to the "next bay": the three nearest-category slabs brighten to white first, then lift into the front row. The bar's tag row shows `NO MATCH kava drinks` (coral) then `NEAREST kratom seltzers` (Signal). After 4s idle the camera drifts back.
- **Follow-up filter** ("only under $20"): front-row slabs that fail the filter drop: `y −= 3` with gravity (duration 520ms, ease-in-quad), rotation.x += 0.4, opacity → 0 after 300ms (material `transparent`); survivors re-grid with the spring.
- **Hover** (desktop): raycast throttled to 30Hz; hovered slab tilts up to 4° toward the pointer and lifts 0.05, damp lambda 8; cursor pointer; click = same as "Add" (cart bump in the DOM).
- **Load**: slabs start 0.6 above their shelf slot at opacity 0 and drop in (spring stiffness 180, damping 22), stagger 18ms column-major from the left, total ≈ 1.1s. Shelves and wall are already there.

**Performance budget**: 40 meshes × 2 materials, one shadow-casting light, no post-processing. Target 60fps on an M1 Air and a 2022 mid Android; if the device reports `hardwareConcurrency ≤ 4` or `deviceMemory ≤ 4`, use the 2D fallback. Textures: one 4096² atlas (8 × 5 tiles of 512²) with per-slab UV offsets on the front material (cheap: set `map.offset/repeat` on a cloned texture per slab, or a tiny `onBeforeCompile` uniform) so there is one image request. Dispose on unmount. The 2D fallback is the same state machine rendered as a CSS grid of cards with the same springs via CSS transitions; it is also what S3 uses on mobile.

**S3 reuse**: mount the same component with `bays={2}` (two 4 × 3 walls side by side, 2 units apart), camera rest at (0, 0.3, 8.5) looking at (0, 0, 0), and run the zero-result sequence on enter (left bay empties, pan to right bay, three lift). Also a "Replay" button. Lower budget: `dpr=[1, 1.5]`, shadows off, ambient up to 0.3.

### B6. Subpages and navigation

Same header, footer and page list as A6; the differences are in surface, not structure.

1. **Home** (above).
2. **Growsearch** `/growsearch`: H1 "The search bar, taken apart." Sections: compact bar + 2D wall (no canvas on this page) · "What your shoppers feel" (six rows; the existing feature videos sit inside a Surface frame with a 12px radius and a mono caption; the orange in them reads as footage) · "What you see" (four rows) · the ledger panel · install · FAQ · CTA.
3. **Pricing**: H1 "Flat price. Whole product." Cards on Stage, then a **paper** comparison table of the three tiers (the page's light block), "what counts as a search" in three mono-numbered paragraphs, the over-plan promise, FAQ, CTA.
4. **Compare**: H1 "Same query. Two instruments." Hero: two terminal-style panels side by side, mono header `NATIVE SEARCH` / `GROWSEARCH`, the same query typed into both at once (typewriter in sync), the left returning `0 results` and the right returning cards; five query buttons swap it. Then the capability matrix (S8 full version), honest paragraphs per alternative, FAQ, CTA. No third-party benchmark figures.
5. **Is it a fit?**: H1 "Check before you install." Hero: the fit tool full size; the verdict rendered as a mono readout. Then good fit / not a fit rows, the WooCommerce paragraph, FAQ, contact CTA.
6. **Try**: keep the flow; the form card on Surface, the three steps as a mono-numbered list.
7. **Contact**: H1 "Talk to the person who built it." Form on Surface; founder paragraph.
8. **About**: H1 "One product, on purpose." The studio story in three short sections and `ABOUT_FAQ`.

### B7. New assets

- **Demo catalogue photos (40)**: identical set and art direction to A7 (cream background, soft top-left light, square). They serve as the card faces. Also export a **4096² atlas** (8 × 5, 512² each) with a JSON map of index → UV offset for the WebGL wall.
- **Hero poster** for mobile and no-WebGL: render the wall at rest from the hero camera at 1920 × 1200, PNG → WebP, with the gradient to Stage baked at the bottom. Produce it from the real scene once it exists (screenshot the canvas), not from an image model, so it matches.
- **Fictional store**: no wordmark needed in B (the store strip does not exist); the ticker and labels carry the demo.
- **Growmerce mark** in Text primary `#F2F1ED` and in Stage `#0E0F11` (for Signal buttons).
- **Pricing glyphs**: same three, in Text secondary.
- **Open Graph image**: the hero at the moment "linen shirt but not white" has lifted five slabs, 1200 × 630.
- **Compare page**: one honest native-search "no results" capture, as in A7.

### B8. Three things that make it premium, three ways a builder ruins it

**Premium**

1. **The lighting and materials of the wall.** Matte card stock, one soft key light, real cast shadows on real shelves, a back wall. Get this right and it looks like a photograph of a shop at night; get it wrong and it looks like a game menu. Spend the time here, not on post-processing.
2. **Restraint with Signal.** Three yellow things on screen at most. Everything else is warm white and grey on graphite, with hairlines. The yellow then reads as a highlighter on the words that matter.
3. **Mono numbers, tabular, aligned.** The ledger, the ticker, the prices and the tags all share one monospace at one tracking. When the numbers line up, the product looks like it measures things.

**Ruin**

1. **Bloom, glow, gradients, fog.** Any of them turns the stage into "AI startup". If a slab needs to look selected, it comes forward and gets brighter; it does not glow.
2. **A wall that does not listen.** If the slabs do their own animation and the search just shows a list, the 3D is decoration and the page is slower for nothing. The wall must move because of what was typed, every time.
3. **Jank or a heavy load.** A canvas that stutters on a laptop, or a hero that waits for three.js before showing the headline, loses the merchant in the first five seconds. DOM first, poster first, canvas when ready, 2D fallback without shame.

---

## Closing note: which one I would bet on

**Bet on A, "Shopfront."** The buyer is a store owner, and the question in their head is "will this look right on my store and will it sell". A answers that in the first screen with their own kind of UI: a nice storefront whose search bar does the thing. It is light like the Shopify admin they live in, it has no WebGL risk, it loads fast on the phones many merchants browse on, and the serif-on-paper look is genuinely distinctive against a category that is uniformly blue sans. It is also the direction that gets the honesty of the brand across: the fit check, the "not a chatbot, not a six-week project" compare strip, the one flat price.

B is the better demo and the better screenshot. The wall responding to a sentence is the most memorable thing either direction has, and if the founder wants the site to feel like a serious instrument for an operator, B does that. Its risks are real: dark pages lose some of the "this is for a normal shop" feeling, the scene has to be lit like a photograph or it reads as a game, and it needs a disciplined performance budget. If B is chosen, the lighting section in B5 is the thing to get right first, and the 2D fallback must be good enough to ship on its own.

Whichever wins, build the engine, the search log and the "From your searches on this page" bridge first. That bridge is the argument.

---

## Appendix A. Demo catalogue (40 products)

Seven categories. Tags drive intent matching; `neighbour` on a category is what zero-result recovery falls back to. Prices chosen so "under $20", "under $40" and "only under $20" each cut a visible set. All names are fictional.

| # | Product | Category | Colour | Price | Material / tags |
|---|---|---|---|---|---|
| 1 | White Linen Shirt | shirts | white | 34.99 | linen, summer, light |
| 2 | Sage Green Linen Shirt | shirts | green | 34.99 | linen, summer, light |
| 3 | Dusty Blue Linen Shirt | shirts | blue | 34.99 | linen, summer, light |
| 4 | Beige Linen Shirt | shirts | beige | 32.99 | linen, summer, light |
| 5 | Mauve Linen Shirt | shirts | pink | 34.99 | linen, summer, light |
| 6 | Charcoal Linen Shirt | shirts | grey | 34.99 | linen, summer, light |
| 7 | Wooden-Handle Umbrella | outdoor | cream | 29.00 | rain, commute, gift |
| 8 | Waxed Cotton Rain Jacket | outdoor | olive | 129.00 | rain, warm, commute, bulky, waterproof |
| 9 | Merino Scarf | knitwear | oatmeal | 39.00 | warm, wool, commute, winter, gift |
| 10 | Ribbed Wool Beanie | knitwear | charcoal | 24.00 | warm, wool, commute, winter |
| 11 | Insulated Travel Mug | kitchen | black | 28.00 | warm, commute, coffee, gift |
| 12 | Wool Socks, 3-pack | knitwear | mixed | 22.00 | warm, wool, winter, cosy |
| 13 | Fleece-Lined Gloves | knitwear | black | 26.00 | warm, commute, winter |
| 14 | Pour-Over Kettle | kitchen | steel | 59.00 | coffee, gift, brewing |
| 15 | Stoneware Mug | kitchen | cream | 18.00 | coffee, tea, gift |
| 16 | Morning Blend Coffee Beans | pantry | brown | 16.00 | coffee, gift, beans |
| 17 | Hand Coffee Grinder | kitchen | walnut | 45.00 | coffee, gift, brewing |
| 18 | Coffee Lover's Gift Set | kitchen | mixed | 64.00 | coffee, gift, set |
| 19 | Vitamin C Serum | skincare | amber | 24.00 | face, brightening |
| 20 | Daily Moisturiser | skincare | white | 18.00 | face, hydrating |
| 21 | Mineral Sunscreen SPF 30 | skincare | white | 19.00 | face, sun, summer |
| 22 | Gentle Cleanser | skincare | white | 14.00 | face, cleanse |
| 23 | Lip Balm | skincare | clear | 8.00 | lips, winter, gift |
| 24 | Night Cream | skincare | white | 32.00 | face, hydrating, night |
| 25 | Kratom Seltzer, Ginger Lime | drinks | green | 3.99 | relaxing, sparkling, seltzer, botanical |
| 26 | Kratom Seltzer, Tropical Punch | drinks | teal | 3.99 | relaxing, sparkling, seltzer, botanical |
| 27 | Kratom Seltzer, Coconut Breeze | drinks | blue | 3.99 | relaxing, sparkling, seltzer, botanical |
| 28 | Kratom Shot, Noble Roots | drinks | brown | 4.49 | relaxing, shot, botanical |
| 29 | Sparkling Water, Lemon | drinks | clear | 2.49 | sparkling, water |
| 30 | Cold Brew Can | drinks | black | 4.00 | coffee, cold, can |
| 31 | Cedar Soy Candle | home | cream | 22.00 | cosy, gift, scent, warm |
| 32 | Moon Lamp | home | white | 39.00 | light, gift, bedroom |
| 33 | Linen Throw | home | oatmeal | 58.00 | cosy, warm, linen, sofa |
| 34 | Ceramic Vase | home | sand | 34.00 | decor, gift |
| 35 | Incense Set | home | mixed | 15.00 | scent, relaxing, gift |
| 36 | Wool Cushion | home | grey | 44.00 | cosy, warm, wool, sofa |
| 37 | Leather Card Holder | accessories | tan | 38.00 | gift, leather, wallet |
| 38 | Canvas Tote | accessories | natural | 25.00 | bag, commute, everyday |
| 39 | Enamel Pin Set | accessories | mixed | 12.00 | gift, small |
| 40 | Insulated Water Bottle | accessories | green | 29.00 | commute, everyday, gift |

Category neighbours for recovery: `kava` → drinks (relaxing, botanical) → "kratom seltzers"; `hoodie`/`sweater`/`jumper` → knitwear; `coat`/`parka` → outdoor; `sneakers`/`shoes` → knitwear (socks) with the honest line "We don't stock shoes"; `perfume` → home (scent); `tea` → kitchen (mug) and drinks; `laptop`/`phone` → accessories with "We don't stock electronics".

Existing tiles that already match: umbrella, scarf, beanie, mug, candle, moon-lamp, shirt-sage, shirt-blue, shirt-beige, and the three kava cans can stand in for 25–28 until the kratom set is generated.

## Appendix B. Canned queries and what each must do

| Query | Parse | Expected result |
|---|---|---|
| `linen shirt but not white` | category shirts, material linen, NOT white | 2–6 (five shirts) |
| `skincare under $20` | category skincare, price ≤ 20 | 20, 21, 22, 23 |
| `gift for someone who loves coffee` | tag gift + tag coffee (coffee weighted) | 18, 14, 17, 16, 15, 11 |
| `something warm for a rainy commute` | tags warm + rain + commute | 7, 8, 9, 10, 11, 13 |
| `kava drinks` | no match → neighbour drinks/relaxing | zero result → 25, 26, 27, 28 and the log entry |
| `linnen shrit` | typo fix (Damerau–Levenshtein ≤ 2, tokens ≥ 5 chars; ≤ 1 for 4) | tag `FIXED → linen shirt`, 1–6 |
| `warm but not bulky` | tag warm, NOT tag bulky | 9, 10, 12, 13, 31, 33, 36 (jacket excluded) |
| follow-up `only under $20` | price filter on the current set | current set minus > 20 |
| follow-up `in blue` | colour filter on the current set | current set, blue only |
| follow-up `show me sunscreens instead` | replace category within skincare | 21 |
| `something for a rainy day under $30` | tags rain + price ≤ 30 | 7 (umbrella), then nearest: 38 |

Parser rules the copy depends on: negation window is the two tokens after "not", "no", "without", "but not"; price phrases "under / below / less than / max $N" (≤), "around $N" (±20%), "between $A and $B"; colours map to the catalogue's colour vocabulary with synonyms (navy → blue, cream → white/beige, charcoal → grey); "gift", "present" are tags; "someone who loves X" lifts X to the top weight. Ranking: category 3, tag 2, colour 1, name token 1, price is a hard filter. Zero result means no item scored above 0 after typo correction; recovery picks the neighbour category of the best-guess token and returns its top four by price ascending.

The assistant's lines (keep them short, no exclamation marks): "Which option best matches '{query}'?" · "Showing {n} products." · "We don't stock {term}. The closest thing we do have: {neighbour}." · "Fixed '{typo}' to '{fixed}'." · "Narrowed to {n} under ${price}."

## Appendix C. Motion tokens (both directions)

| Token | Value |
|---|---|
| ease-out-quart | `cubic-bezier(0.25, 1, 0.5, 1)` |
| ease-out-expo | `cubic-bezier(0.16, 1, 0.3, 1)` |
| ease-in-quad | `cubic-bezier(0.11, 0, 0.5, 0)` |
| spring-card (FLIP, slabs) | stiffness 170, damping 24, mass 1 |
| spring-lift (B front row) | stiffness 120, damping 18, mass 1 |
| spring-bump (cart count) | stiffness 400, damping 22 |
| reveal | 480ms, translateY 12px → 0, opacity 0 → 1, ease-out-quart, threshold 30% |
| stagger-cards / stagger-text | 40ms / 60ms |
| hover | 160ms, ease-out-quart |
| accordion | 240ms height, 200ms chevron |
| typewriter | 38ms/char type, 16ms/char delete, 1,400ms hold (A); B does not delete, it clears with a 120ms wipe |
| count-up | 900ms ease-out-expo, tabular numerals, once per view |
| reduced motion | transforms off, 200ms opacity only, typewriter off, canvas static |
