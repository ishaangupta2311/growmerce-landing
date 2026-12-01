# Round 2: build rules for every agent

The design source of truth is `docs/redesign/round2.md`; the hero mocks are
`docs/redesign/r2-mock-<n>.html`. This file is how the work is split and the
rules every builder follows. Read both before you start.

Repo/worktree: `/Users/ishaangupta/.t3/worktrees/growmerce-landing/t3-195cbd70`.
Next.js 16.3 App Router (breaking changes vs. older versions: read
`node_modules/next/dist/docs/` for anything you are unsure of; middleware is
called Proxy), React 19, Tailwind v4, three 0.185, @react-three/fiber 9.7,
@react-three/drei 10.7, lenis. **Do not add dependencies** (no
@react-three/postprocessing: fake bloom with additive sprites/emissive halos).

A dev server for this checkout runs at http://localhost:3195 (also reachable
on the tailnet). Never start another, never kill it, never run `next build`.

## Who does what

| Concept | Route (builder: Fable) | 3D components (Astra) | Images (Sol) |
|---|---|---|---|
| 1 Lantern | `src/app/proto/lantern/` → `/proto/lantern` | `src/components/proto/r2/lantern/` | `public/r2/lantern/` |
| 2 Daylight | `src/app/proto/daylight/` → `/proto/daylight` | `src/components/proto/r2/daylight/` | `public/r2/daylight/` |
| 3 Ember | `src/app/proto/ember/` → `/proto/ember` | `src/components/proto/r2/ember/` | `public/r2/ember/` |
| 4 Prism | `src/app/proto/prism/` → `/proto/prism` | `src/components/proto/r2/prism/` | `public/r2/prism/` |

Each agent writes only inside its own folders. `src/app/proto/layout.tsx`
(noindex for all of /proto) already exists.

### The 3D handoff
Astra builds each concept's scenes as self-contained client components in
`src/components/proto/r2/<concept>/`, each with:
- a default-exported component the page loads with
  `next/dynamic(() => import(...), { ssr: false })`, taking only simple props
  (e.g. `scrollProgress: { current: number }` written by the page, an
  `onSelect(tool)` callback, a `poster` it shows until ready, `reducedMotion`);
- its own tiering and poster fallback (rules in round2.md §0.5), so the page
  never needs to know about WebGL;
- a `README.md` documenting the exact props, wrapper sizing, z-index/pointer
  notes and which poster asset it uses;
- a lab page at `src/app/proto/r2-lab/<concept>/page.tsx`;
- **`READY.md` written last**, when the component is finished and verified.

Builders: build every section first with the mock's CSS/SVG stand-in in place
of the 3D. When `READY.md` exists in your concept's 3D folder, swap the real
component in following its README. If it does not exist by the time the rest
of your site is finished, leave the stand-in wired behind one import and say
so in your report; the lead will integrate.

### The images
Sol writes finished assets to `public/r2/<concept>/<ID>.webp` (or `.png`
where alpha matters and webp alpha looks wrong), named by the IDs in
round2.md's shot lists, with `<ID>.json` sidecars holding measured screen
corners for phone shots, and a `public/r2/<concept>/MANIFEST.md` listing what
exists. Builders: use an asset if it exists; if not yet, use a tasteful CSS
stand-in and reference the final path in one place so swapping is trivial.

## Shared modules (use them; don't edit them)
- `@/components/proto/catalog` (43 products, `productImage(id)`),
  `@/components/proto/search-engine` (`search`, `refine`, `locateReadings`,
  `looksLikeFollowUp`, `SAMPLE_QUERIES`), `@/components/proto/useDemoSearch`
  (headless typewriter + search state; has `paused` for off-screen panels),
  `@/components/proto/search-log` (+ `<SearchLogHydrator/>` from
  `@/components/proto/SearchLogHydrator`, mount once in your layout).
- `@/components/proto/actions`: real form endpoints (`requestDemoAccess`,
  `startStorePreview`, `sendContact`, `SHOPIFY_APP_LISTING`). **Never submit
  them while testing**: they write to the production database. Test
  validation paths only.
- `@/components/proto/scroll` (`startSmoothScroll(options)` for Lenis,
  `lockScroll()` for modals/sheets) and `@/components/proto/useModal`
  (Escape, focus trap, focus return, scroll lock).
- `@/components/proto/GrowmerceMark` (the G mark in `currentColor`).

## Pages per concept
Home (Growmerce, the studio and its lineup), Growsearch (its own page), Pricing,
About (with the contact form). Nav and footer per round2.md §0.3. Blog, help,
affiliates, privacy and terms link to the live pages (`/blog`, `/help`,
`/affiliates`, `/privacy`, `/terms`); "Try it on your store" may link to the
live `/try` page.

## The founder's bar (non-negotiable)
Visual-first, real 3D and rendered imagery, glass and light, huge short
headlines, and **the copy budgets in round2.md**. Round 1 was rejected as
"AI slop websites full of word walls". Before you finish, count the visible
words on your home page; if a section reads like a paragraph, cut it.

## Lessons from round 1 (each of these cost a bug fix; don't repeat them)
1. **Global class clash:** the live `src/app/globals.css` defines
   `.js .reveal { opacity: 0 }` (and `.hero-enter`, `.gs-*`, `.cta-*`,
   `.marquee-*`, `.stack-*`, `.dock-*`, `.orbit-*`, `.draw-line`,
   `.selected`). Prefix your own global-ish class names (e.g. `ln-reveal`).
2. **CSS modules beat Tailwind:** unlayered CSS overrides every Tailwind
   utility regardless of specificity. Put module rules that share elements
   with utilities inside `@layer components { … }`.
3. **`padding: N 0` shorthands** on a class that sits beside your container
   class wipe out its side gutters. Use `padding-block`.
4. **`backdrop-filter` on a sticky header** makes it the containing block for
   `position: fixed` children: render mobile sheets as the header's sibling.
5. **Scroll lock:** use `lockScroll()` (locks `<body>` and pauses Lenis);
   never `overflow: hidden` on `<html>` (sticky headers break).
6. **Scroll anchoring:** a sticky element whose contents change can make
   Chrome jump the page; give such a section `overflow-anchor: none`. Panels
   that autoplay off-screen must not change height (use `paused`).
7. **FLIP:** measure only when the item list actually changes, and cancel
   running animations before measuring.
8. **zustand v5:** never return a new array/object from a selector; select the
   stable value and derive outside.
9. **Absolutely positioned `sr-only` inside a horizontal scroller** escapes it
   and widens the page; make the scroller `position: relative`.
10. **IntersectionObserver thresholds** on elements taller than the screen
    never fire on short screens; cap the threshold by
    `innerHeight / elementHeight`.
11. Dashboard numbers must add up; no invented claims (reply times, speeds,
    stats). Facts are in round2.md §0.2.

## QA before you report
- `npx tsc --noEmit -p .` and `npx eslint <your folders>` clean.
- Headless screenshots: `NODE_PATH=$PWD/node_modules node /tmp/gmshots/shot.cjs <url> <out.png> <w> <h> <fullPage 1|0>`
  (prints console errors), split tall shots with
  `python3 /tmp/gmshots/split.py <png> <prefix> 2400` and look at them. Every
  page at 1440 and 390; home also at 1024 and 768. Nothing wider than the
  viewport (`node /tmp/gmshots/overflow.cjs <url> <width>` reports overflow
  after scrolling through). No console errors.
- Write your own puppeteer-core scripts in `/tmp/<concept>/` for interactions
  (Chrome at `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`).
- Do not commit. The lead commits.

## Corrections after review (apply in every concept)
- "Pick your colours" was wrong in the spec: the bar matches the store's theme
  automatically ("there is nothing to design", src/lib/faqs.ts). Say "It
  matches your theme".
- Growsearch already includes a shopping assistant and search analytics. The
  "soon" tools must not read as those: Assistant · soon = a store-wide shopping
  assistant beyond the search bar; Analytics · soon = store-wide merchant
  analytics beyond search; Voice · soon = voice shopping.
- Seeded numbers (SEEDED_TOTALS / SEEDED_TERMS) are illustrative. Wherever
  they appear, label them visibly ("Demo store ·"); never present them as
  Growsearch results, and never show computed "in 0.2 s" timings.
- Client-side navigation now resets Lenis to the top centrally
  (src/components/proto/scroll.ts). Don't add your own fix.
- Every modal and mobile sheet uses `useModal` (focus trap, Escape, focus
  return, scroll lock). Escape in a dropdown returns focus to its button.
