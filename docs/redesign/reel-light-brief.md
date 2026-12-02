# Reel Light: shared brief (round 4, 2026-12-02)

Read this whole file before writing code. It is the same for every agent in
this round; your own task message says which piece is yours.

## What the user said

- They like **Search Reel** (`/proto/ember/v3`): its flow, the "each section is
  a scene" film idea, the hand holding a phone, the slates.
- But it is **too dark**. They prefer the colours of **Clear story**
  (`/proto/ember/v2`): the light, warm Ember palette. Mix the two: Reel's flow
  and cinema language, v2's colours and light.
- The home page today is almost all Growsearch. **Growmerce Agent is about to
  launch and will be the flagship.** The home page must be about **Growmerce,
  the company, and what it does**, with a glimpse of each tool. No single tool
  fills the page.
- Each tool gets **its own page**.
- Even Search Reel's home reads as a Growsearch page. It must read as a
  company home.

## The company and the tools (use only these facts)

**Growmerce** is an AI studio that builds tools for online stores (Shopify now;
WooCommerce and BigCommerce later). Every tool has the same goal: help
shoppers find the right thing and buy it, without the store owner hiring
anyone or writing code. Today the tools install from the Shopify App Store.

**Growmerce Agent** (flagship, launching soon, not live yet). Source of truth:
`~/Desktop/digital-salesman-app/docs/app-store-submission/growmerce-agent-listing.md`.
- A shopping assistant on the store. Shoppers tap to **talk, or type**, and ask
  for what they need in their own words.
- It finds matching products from a description, answers questions from the
  product details, and **points to each product it mentions on the page**.
- When asked, it opens pages, **adds items to the cart** and shares the
  store's current offers.
- Signed-in customers can ask about their orders.
- The owner chooses its name, look and instructions, and **reads every
  conversation**.
- Its mascot is a little white plush shop (awning roof with two orange
  notches, big charcoal eyes, charcoal headset). It has no name.
- Do not state a price for the Agent. Status label: "Launching soon".
  CTA: "Get early access" (link it to the Ember contact/demo route that
  already exists; do not build a new form).
- Never invent statistics, customers, reviews or quotes.

**Growsearch** (live). Facts are in `src/app/proto/ember/v3/_components/copy.ts`
(each line cites its source). Search bar that understands how shoppers type:
typos, "not white", plain-words asks, budgets in the sentence, and the closest
thing when you don't stock it. From $49/month, 14 days free, no card, no cut
of sales. Results always come from the demo engine
(`src/components/proto/search-engine.ts`, `useDemoSearch`), never hard-coded.
Queries known to work well: "cofee gear under $50", "linen shirt not white",
"something warm for a rainy commute", "kava drinks", "runing shoes under $100",
"hedphones for the train", "skincare under $20".

There is no third tool to show. A small "more on the way" is fine; no named
fake products.

## Assets you can use

- **Mascot: use the plush kit, never the flat 2D sprite.** The user called the
  2D sprite "a blob of orange". Overview of every image:
  `~/Desktop/mascot-3d/plush-kit-for-reels/overview.png`.
  Web copies in `public/r2/reel/plush/`:
  - `e-*.webp` expressions (happy, wink, surprised, thinking, love, sorry,
    confused, on-it, sleepy, laughing, delighted) and `p-*.webp` poses (wave,
    point-left, hop, talk, thumbs-up, front, back). 900×900, transparent.
  - `close/closeup-*.webp`: 720×1280 transparent, the face rising from the
    bottom edge (happy, talk, love, surprised, wink).
  - `orange/r-*.webp`: 720×1280 full frames on brand orange (hero-bottom,
    peek-bottom, peek-side, lying, white-studio, closeups).
  - **A real-time 3D plush model is being built in parallel** at
    `src/components/proto/reel/mascot3d/` (route `/proto/ember/reel/mascot`).
    Don't wait for it; use the plush images. Leave a clearly marked spot
    (a comment `MASCOT-3D SLOT`) where the 3D model would be the hero, and the
    lead will swap it in.
  - Kit rules (from its README): brand colours only, orange `#FD571E`, white,
    charcoal `#18202A`. Don't stretch, recolour or redraw it, no fingers, no
    new AI-made poses, **no shopping bags, speech bubbles or sparkles drawn on
    or around it**, and **don't give the mascot a name**. (The widget's
    default assistant name "Sam" stays out of the site copy; label the chat
    header "Shop assistant".) `p-point-left` can be mirrored to point right.
- Agent widget UI: `public/r2/reel/agent/shots/1..7-*.png` are the App Store
  listing slides (1600×900). Use them as reference for the **real widget UI**
  (white chat card, header with the mascot, grey reply bubble, product cards
  with a black footer and white "Add" pill, dark voice pill with an orange
  mic). Rebuild that UI in HTML/CSS; don't paste whole slides, their headlines
  and drawn people would clash with the page. The real widget CSS is in
  `~/Desktop/digital-salesman-app/extensions/chat-bubble/assets/chat.css`,
  `call-pill.js`, `presence.css` (read only). App icon:
  `public/r2/reel/agent/growmerce-agent-icon.svg`.
- Growsearch / Ember: `public/r2/ember/` (assets listed in
  `src/app/proto/ember/_components/assets.ts`), the hand-phone photo
  component `PhotoPhone`, product thumbs via `Thumb` in `_components/ui.tsx`.
- The 3D G (`src/components/proto/r2/ember/`) has "VOICE · SOON" baked into
  its ribbon. Avoid it, or only use it where that ribbon can't be read.
- New images: if you truly need one, describe it in your final report instead
  of generating it. The user wants GPT models used only for image assets, and
  only after they approve.

## The big one: say much less

The live site is too wordy and stuffed with content. The user wants the
**opposite** to restore balance: far fewer sections, far fewer words, more
air, more image. Rough budget for a home page: **5 to 7 scenes**, each with
**one headline (max ~8 words) and at most one short line**. No FAQ, no feature
lists, no paragraphs, no "how it works" step walls, no logo strips beyond one
quiet line. If a scene needs a caption to make sense, the visual is wrong.
Tool pages may be a little longer, but the same rule applies per scene.

## Look

- **Colour**: v2's light warm palette. Tokens are in
  `src/app/proto/ember/ember.module.css` (`--bone #fbf5ee`, `--sand #f6e7d8`,
  `--ember #ff7a33`, `--vermilion #e8431f`, `--deep`, `--oxblood`, `--plum` for
  ink, `--ink`). Mostly bone/sand backgrounds. A dark scene is allowed only as a
  short accent (one band at most), never the base.
- **Keep from Reel**: scenes with a slate label (like a film clapper), a
  "rec" dot, scene numbers, cuts between scenes, the hand holding a phone, a
  phone that actually types and answers, a scene rail/progress, the cinematic
  pacing (one idea per full-height scene).
- **Taste** (the user's own words, from past rounds): visual first; 3D, glass,
  hand-and-phone heroes, glowing light, floating glass UI cards; very little
  copy: big short headlines, one or two lines of body. Word walls were
  rejected as "AI slop". Check every section for word walls.
- Type: Archivo (display, has a width axis) and IBM Plex Mono, already loaded
  by `src/app/proto/ember/layout.tsx`.

## Engineering rules

- This repo's Next.js has breaking changes. Read the relevant guide in
  `node_modules/next/dist/docs/` before using an API you're unsure of.
- Work only inside your own folder(s) named in your task. You may **import**
  from `src/app/proto/ember/_components`, `src/app/proto/ember/v2`, `v3`, and
  `src/components/proto` but **must not edit** anything outside your folders.
  Copy a component into your folder if you need to change it.
- The Ember layout (`src/app/proto/ember/layout.tsx`) already wraps your page
  with the shared Nav, Footer, smooth scroll and demo modal. The Nav uses
  `data-em-tone="ink" | "bone"` on sections to pick its colours; mark your
  sections. Don't edit Nav; the lead will add the Agent link to it afterwards.
- CSS Modules, one `*.module.css` per page folder. Never write
  `backdrop-filter` together with `-webkit-backdrop-filter` in the same rule:
  this repo's Turbopack drops both. Write only `backdrop-filter`.
- Respect `prefers-reduced-motion`. No horizontal scroll at 390 px. It must
  work on a phone and a 1440 px laptop. At most one WebGL canvas per page.
  Pause animations that are off screen.
- Plain everyday English in all copy. Short sentences.
- `npx tsc --noEmit -p .` (errors about `LayoutProps` / `RouteContext` are
  Next's generated types and can be ignored) and
  `npx eslint <your folders>` must be clean.
- A shared dev server is running at `http://localhost:3197`. Check your pages
  there. Puppeteer is available as `puppeteer-core` with the system Chrome
  (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`); take
  screenshots at 1440×900 and 390×844, scroll through every section, and look
  at them yourself before you report. Full-page screenshots drop
  backdrop-filter layers, so screenshot per viewport while scrolling instead.
  Keep scripts and screenshots in your own scratchpad, not the repo.
- Do not commit, push, or start/stop servers on ports 3196/3197.

## Report back

Your route(s), the idea in two lines, the scene list, what you verified
(screenshots looked at, viewport sizes, tsc/eslint), and anything you are
unsure about or would want an image made for.

---

# Round 4b (2026-12-02, after the user's review)

Everything above still holds. This part overrides it where they differ.

## What the user said

- They **like A ("The counter") and C ("Reels") very much**. They do not
  want B ("The storyboard"); it is deleted.
- But neither home was suitable **to show the whole company's work and give
  an overview of it**.
- **"Reels" should just be a section inside the first design (A).**
- About A's hero (headline "Every shop needs someone at the counter", the
  hand holding a phone with the plush assistant listening, the glass card
  listing the two tools): they **really, really like this design and want to
  keep it or use it somewhere**. But it leans toward the two tools. **The
  home hero has to sit one step higher in the hierarchy and be about the
  company.** "The rest of the page is good. It's just the hero that gives
  that feeling."
- **A hand holding a phone in the hero of both the home page and the
  Growsearch page is redundant and not unique.**

## What the lead decided

- **One home page** now, at `/proto/ember/reel` (`reel/page.tsx` and its
  parts in `reel/_home/`, which is home A moved). There is no picker any more.
- **Hierarchy: company first, tools second.** The home hero is about
  Growmerce: an AI studio that builds tools for online stores, so shoppers
  find the right thing and buy it, with no hiring and no code. It must not
  look like a screenshot of one tool being used. It may hint that there are
  several tools, but it is not a tool picker either.
- **The hand-holding-a-phone shot appears exactly once on the whole site:
  as the hero of the Growmerce Agent page.** A's counter hero moves there
  almost as is ("Every shop needs someone at the counter" fits the Agent:
  it is that someone). No hand-and-phone photo on the home page or the
  Growsearch page.
- **Growsearch gets a new hero** that is not a phone held in a hand.
- The 3D plush (`_tools/Mascot3D.tsx`) is still welcome; keep one WebGL
  canvas per page at most.
- Copy budget unchanged: say much less. One headline (max ~8 words) and at
  most one short line per scene.

## The untouched snapshot of home A

A copy of home A exactly as the user saw it is at
`/private/tmp/claude-501/-Users-ishaangupta--t3-worktrees-growmerce-landing-t3-195cbd70/e82aaf8a-6ee0-4523-a465-36110a0bd995/scratchpad/home-a-snapshot/`
(`page.tsx`, `a.module.css`, `_components/`). Read from it; never edit it.
The user's screenshot of the hero they love:
`/Users/ishaangupta/.t3/userdata/attachments/76e4cc8e-7245-42e5-8977-540608120dc1-71b9e45f-9c38-42d3-bace-6971f8e5f469.png`.

## Who owns what (three agents work at the same time)

- Home agent: `reel/page.tsx`, `reel/_home/`, `reel/c/` (it may move C's
  parts into `_home/` and then delete `reel/c/`).
- Agent-page agent: `reel/agent/`.
- Growsearch agent: `reel/growsearch/`.
- Nobody edits `reel/_tools/`, `src/app/proto/ember/_components/`, the nav or
  footer. Copy a part into your own folder if you need to change it.
- Dev server: `http://localhost:3197` (shared; don't start or stop it).
  A scroll-and-screenshot script you can copy:
  `/private/tmp/claude-501/-Users-ishaangupta--t3-worktrees-growmerce-landing-t3-195cbd70/e82aaf8a-6ee0-4523-a465-36110a0bd995/scratchpad/rev/walk.cjs`
  (args: route width height tag; env OUT = output folder). Use your own
  scratchpad folder for output.
