# Growmerce redesign, round 2

Design direction for round 2, written 2026-10-25 by the design sub-agent for the lead who will build the prototypes. This is the brief, the 3D specification and the image shot lists; there is no app code in it. The companion hero mocks are `docs/redesign/r2-mock-1.html` to `r2-mock-4.html` (section 6).

Contents: 0 rules and shared facts · 1 Lantern · 2 Daylight · 3 Ember · 4 Prism · 5 the recolour of the current design · 6 mocks, the bet, appendices.

---

## 0. Read this first

### 0.1 Round 1's verdict, turned into rules

The founder's words: *"ai slop websites full of word walls … you didn't use any tips that I gave you about 3d, 2d, vector illustrations … you made the entire main page about the one tool Growsearch, instead of having it as a separate page … 4 unique designs, each different in its concept, design scheme, flow … find some ways to use 3d design elements … one site with our current design but with a slightly tweaked colour scheme."* Everything below follows from that.

1. **Home is Growmerce.** The home page sells the studio and its lineup of tools. Growsearch is the live example and gets its own page at `/growsearch`; the home page links to it and never becomes it.
2. **One dominant visual per hero**: a real-time 3D object, or a photographed hand and phone, with glass UI cards floating around it. Short headline, one-line subhead, two buttons. Nothing else above the fold.
3. **Copy budgets are hard.** Home page: under about 220 visible words, nav and footer excluded, and the micro-copy inside UI cards counts. Growsearch page: 300. A section that needs more words is the wrong section; cut the section, not the budget.
4. **Every concept has one real-time 3D scene on the home hero and at most one more on the site.** It is interactive (pointer, hover, scroll) and it means something: the tools docking into the store, the cloth reacting to typing, the lineup printed on the ribbon, the funnel rising. Never a spinning ornament. Budgets and fallbacks are in 0.5.
5. **Rendered imagery is generated** (GPT 6.1 Sol) from the shot lists in each concept. Phones are always photographed with a blank, bright, matte screen and we composite the real UI onto them (recipe in 0.6). No image carries text; the model cannot set type.
6. **Honesty.** Only Growsearch is live. AI Shopping Assistant, Merchant Analytics and Voice shopping are "soon"; mobile, video and CRM (the old pricing art) are "later" and appear only as ghosted icons where a lineup is shown in full. No customer logos, no testimonials, no invented numbers. The only figures on the site are prices, the trial length, and the demo store's own results.
7. **The four concepts differ in concept, palette, typography, flow and the kind of 3D or imagery.** What they share: the facts in 0.2, the nav structure in 0.3, the demo engine in 0.4, the build rules in 0.5.

### 0.2 Facts every concept must carry

- **Growmerce** is an ecommerce AI studio. It builds and runs its own AI tools that plug into online stores. The founder's line, "The high street of AI tools for ecommerce", is used verbatim in one concept (Ember) and paraphrased in the others.
- **Growsearch** is the first and only live tool: an AI search bar for Shopify stores. Shoppers type the way they talk ("linen shirt but not white", "gift for someone who loves coffee") and get real products. It never dead-ends (typos fixed, unstocked items recovered to the nearest shelf), it has a built-in shopping assistant that takes follow-ups, and it gives the merchant analytics on which searches became orders. It installs in minutes from the Shopify App Store. Plans: Beacon $49/mo, Compass $99/mo (most picked), Atlas $199/mo; 14-day free trial; no card; billed through Shopify.
- **Coming next:** AI Shopping Assistant, Merchant Analytics, Voice shopping ("soon"); mobile, video, CRM ("later").
- **Platforms:** Shopify live; WooCommerce and BigCommerce coming.
- **Also real:** the affiliate programme (`/affiliates`), the blog (`/blog`), the help centre (`/help`), the demo store (email-gated password), the "Try it on your store" preview (`/try`), the contact form. Founder-led, small team.

### 0.3 Nav and footer: structure shared, skin per concept

- **Nav:** Growmerce mark + wordmark · Home · Growsearch · Tools (a small menu: Growsearch, live; Assistant, Analytics, Voice, soon) · Pricing · About · one CTA. The CTA label per concept: **Install on Shopify** (Lantern, Ember), **Try it free** (Daylight), **Install Growsearch** (Prism). Sticky; each concept says how it changes after 80px of scroll. Mobile: a full-height sheet with the same six items and the CTA.
- **Footer:** four columns. Growmerce (About, Blog, Affiliates, Contact) · Growsearch (Overview, Pricing, Try it on your store, Demo store, Help centre) · Tools (Assistant · soon, Analytics · soon, Voice · soon) · Legal (Privacy, Terms). Social: LinkedIn, Instagram, X. "© 2026 Growmerce". One line of brand copy at most: "An ecommerce AI studio. One tool live, more on the bench."

### 0.4 The demo engine and what the cards show

`src/components/proto/search-engine.ts` exposes `search(q)` and `refine(prev, text)` over the 43-product catalogue in `catalog.ts`; every product has a transparent 720×720 cut-out at `/proto/catalog/<id>.webp`. `useDemoSearch.ts` already drives a typewriter through `SAMPLE_QUERIES` and lets the visitor take over; `search-log.ts` keeps the visitor's own searches for the analytics section ("From your searches on this page"). Build every search card, phone screen and demo panel on top of this engine, never on hand-typed fake results; the exact outcomes for the hero queries are in Appendix A so the mocks and the build agree.

### 0.5 Build rules for every 3D scene

- **Stack already installed:** `three 0.185`, `@react-three/fiber 9.7`, `@react-three/drei 10.7`, `lenis 1.3`. Add `@react-three/postprocessing` only for Lantern's Bloom.
- **One `<Canvas>` per page**, `dpr={[1, 1.5]}`, `gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}`, `frameloop="demand"` while off-screen (IntersectionObserver), `always` while visible. Lazy-load the scene chunk with `next/dynamic({ ssr: false })` behind a poster image so the poster is the LCP, not the canvas.
- **Budgets:** ≤ 120k triangles on screen, textures ≤ 2048 (Ember's ribbon text is the one exception at 8192×256), one `MeshTransmissionMaterial` with `backside` per scene, `samples ≤ 6`, `resolution ≤ 1024`. Use drei's `<PerformanceMonitor>` to step down (samples 4, resolution 512, no Bloom) when the frame rate drops.
- **Tiers:** desktop ≥ 1280px and a healthy monitor → full scene. 900–1280px or a degraded monitor → light tier. Below 900px, no WebGL2, `navigator.hardwareConcurrency < 4`, or `prefers-reduced-motion` → the concept's poster image with CSS motion. Every scene names its poster asset.
- **Interaction rules:** pointer parallax is damped (0.08–0.12) and never exceeds ±14°; scroll-driven progress comes from Lenis, is clamped 0–1 over the hero's own height, and is reversible; hover states show an HTML label (drei `<Html>`), never a tooltip inside the GL scene; every clickable 3D object has a DOM twin for keyboard and screen readers.
- **Motion tokens:** entrances `0.9s cubic-bezier(0.22, 1, 0.36, 1)`; idle floats 6–11s sine; springs `stiffness 120, damping 18`.

### 0.6 Compositing the UI onto a photographed phone

Each phone shot in the lists gives its screen corners as fractions of the image's width and height, in the order TL, TR, BR, BL. These are *targets for the art direction*; after generation, measure the real corners once (any image editor) and store them with the asset.

Render the screen UI as a normal DOM element at the phone's native CSS size (390×844 for an iPhone-class screen), place it at the image's top-left with `transform-origin: 0 0`, and apply the projective transform that maps its four corners onto the measured points (multiply the fractions by the image's rendered width and height):

```js
// matrix3d() that maps a w×h element onto four corner points tl,tr,br,bl (px)
function homography(w, h, [tl, tr, br, bl]) {
  const src = [[0, 0], [w, 0], [w, h], [0, h]], dst = [tl, tr, br, bl];
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i], [X, Y] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -X * x, -X * y]); b.push(X);
    A.push([0, 0, 0, x, y, 1, -Y * x, -Y * y]); b.push(Y);
  }
  const [a, b2, c, d, e, f, g, h2] = solve(A, b); // Gaussian elimination, 8×8
  return `matrix3d(${a},${d},0,${g}, ${b2},${e},0,${h2}, 0,0,1,0, ${c},${f},0,1)`;
}
function solve(A, b) {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const k = M[r][c] / M[c][c]; for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j]; }
  }
  return M.map((r, i) => r[n] / r[i]);
}
```

Clip the UI with the screen's own rounded rectangle (a `clip-path: inset(0 round 44px)` on the element before the transform), and add a 1px inner shadow so the composite reads as behind glass. Recompute on resize. Phone screens on the cards are rendered by the same demo component as the live panel, so they stay truthful.

---

## 1. Concept 1 — "Lantern"

**The idea.** At night a high street is a row of lit windows, and Growmerce is the shop whose light comes from inside. One glass shopping bag, lit from within by the G mark, refracts an aurora while the four tools orbit it and, as you scroll, dock inside it: tools that plug into a store. It draws on Airlume (deep indigo, the light-curtain stripes, glass cards, the dashed path, little 3D sparkles) and on Nebula's dark statement section, and goes past both with real refraction and a docking interaction that *is* the brand message.

### 1.1 Palette

| Token | Value | Role |
|---|---|---|
| `ink` | `#070A1F` | page background of dark sections |
| `indigo` / `indigo-2` | `#141A4D` / `#1B2168` | hero depth, gradient stops, dark card fills |
| `electric` | `#4F6BFF` (pressed `#3F55E8`) | the primary: CTAs, live states, focus rings, chart bars |
| `glow` | `#8FA4FF` | highlights, sparkline, hover text on dark |
| `ice` | `#E8EDFF` | primary text on dark |
| `mist` | `rgba(232,237,255,.66)` | secondary text on dark |
| `ember` | `#FFB15C` (tint `#FFD39B`) | the one warm accent: live dot, end of the headline gradient, sparkle, the "not white" chip, the last bar |
| `paper` | `#F4F6FF` | light sections (blue-tinted, never pure white) |
| `slate` | `#2A2F55` on dark, `#C9D1F2` on light | hairlines |
| glass recipe | fill `rgba(255,255,255,.07)`, border `rgba(255,255,255,.16)`, `inset 0 1px 0 rgba(255,255,255,.35)`, `backdrop-filter: blur(18px) saturate(140%)`, shadow `0 30px 60px -24px rgba(0,0,0,.7)` | every floating card |

Why it holds together: one blue hue (≈ 230°) does everything from the page to the button by changing lightness only; the single second hue, ember (≈ 35°), is the near-complement of that blue and is used in doses under two percent of any screen. No violet, no teal, no third colour. Light sections are blue-tinted white so both halves of the page belong to one family.

Contrast (WCAG): ice on ink 16.8:1, ice on indigo-2 12.3:1, white on electric 4.3:1 (AA for large text only, so the CTA fill is the gradient `#5F79FF → #3F55E8` with the label over its darker half, and any small white text on a flat fill uses `#3F55E8`, 5.7:1), electric on paper 4.0:1 (large text only; body links on paper use ink), ember on ink 10.9:1.

### 1.2 Typography

- **Sora** (Google Fonts): 700 for display at `letter-spacing -0.035em`, `line-height 1.0`; 300/400 body; 500 UI and nav.
- **JetBrains Mono** 500 for micro labels: 11px, `+0.08em`, uppercase (card labels, orbit labels, status pills).
- Two type sizes per screen, never more: display 86 / 64 / 44 px by breakpoint, body 18 / 17 / 16 px.

### 1.3 Hero (mock: `docs/redesign/r2-mock-1.html`)

- **Stage.** Full-bleed ink → indigo radial, the light-curtain stripes brightest low and central, soft vignette. Nav sits transparent over it.
- **Copy, centred.** Eyebrow pill with an ember dot: "Growmerce · an ecommerce AI studio". H1 (5 words): **"Plug AI into your store."** with "AI" in a glow→white→ember gradient. Subhead (18 words): "Growmerce builds AI tools that install into Shopify in minutes. Growsearch is live; more are on the bench." CTAs: electric pill **Install Growsearch →** (Shopify App Store listing), ghost-glass **See the lineup** (scrolls to section 2).
- **Scene band, 450px tall under the CTAs.** The glass bag centred (scene A). Four glass tool icons orbit it on a dashed elliptical path with mono labels: "Growsearch · live" lit with an ember dot; "Assistant · soon", "Analytics · soon", "Voice · soon" at 60% opacity.
- **Floating glass cards, exact content.**
  1. Left top, 290px: label "● Growsearch · live on Shopify"; white search bar "linen shirt but not white" with an electric go button; chips `linen shirt`, `not white` (ember outline) and the count "4 matches"; three product tiles from the catalogue: linen-shirt-sage $34, linen-shirt-sky $34, linen-shirt-sand $32 (cut-outs on white→ice tiles).
  2. Right top, 264px: label "● Searches that became orders"; "31%" with "last 30 days"; a ten-bar sparkline whose last bar is ember. (A demo-store figure; the tooltip says "demo store".)
  3. Right bottom, 262px: "Never a dead end"; bar "kava drinks" with an amber pill "0 in stock"; row "Nearest shelf → Calming botanical drinks" (the engine's own recovery label).
  4. Left bottom, 236px: "The lineup": Growsearch LIVE, Assistant SOON, Voice SOON.
- **Motion.** Headline and subhead rise in (0.9s, 22/1/0.36/1), cards appear 200ms apart after the CTAs, then drift with the pointer at three depths (0.6 / 0.8 / 1.0).

### 1.4 The 3D, precisely

**Scene A, the lantern bag (home hero).** One `<Canvas>` covering the scene band (1440×450 at desktop, transparent), `dpr=[1,1.5]`, `PerspectiveCamera fov 32` at (0, 0.15, 6.2) looking at (0, 0.1, 0).

- *Backdrop inside the canvas.* A 12×6 plane at z −3 carrying the light-curtain shader plus the aurora (three soft radial blobs: ember at 35%, electric at 90%, violet-blue at 50%, all in the fragment). This is what the glass bends; without it transmission looks grey.
- *Bag body.* `RoundedBoxGeometry 1.15 × 1.35 × 0.55`, radius 0.12, 6 segments, open at the top by rendering a second inner `RoundedBox 1.05 × 1.25 × 0.45` with `side: BackSide` to fake wall thickness. Material: drei `MeshTransmissionMaterial { transmission 1, thickness 0.9, roughness 0.07, ior 1.45, chromaticAberration 0.045, anisotropicBlur 0.25, distortion 0.18, distortionScale 0.4, temporalDistortion 0.08, color #DCE4FF, attenuationColor #4F6BFF, attenuationDistance 2.2, backside true, backsideThickness 0.4, samples 6, resolution 1024 }`.
- *Handle.* `TorusGeometry r 0.34, tube 0.045, arc π` on the top edge, same material at `samples 2`.
- *Inner light.* The G mark extruded from `public/brand/mark.svg` (`ExtrudeGeometry depth 0.06`, no bevel), 0.55 units tall inside the bag at z 0; `MeshStandardMaterial { color #E8EDFF, emissive #FFFFFF, emissiveIntensity 2.4 }` plus a `PointLight #8FA4FF intensity 6 distance 3 decay 2` at its centre, so the bag glows from within. `Bloom { threshold 0.9, intensity 0.6, mipmapBlur }` on this scene only.
- *Orbiting tools.* Four groups on a ring of radius 2.1, tilted 18° about X, phases 0/90/180/270°, period 26s. Each: `RoundedBox 0.42, radius 0.1`, `MeshPhysicalMaterial { color #9FB0FF, transmission 0.85, thickness 0.5, roughness 0.12, clearcoat 1, clearcoatRoughness 0.1, ior 1.4 }` with an inner icon mesh (lens = torus 0.1/0.02 + a cylinder handle; bubble = rounded box 0.16×0.12 + a small cone; waveform = five capsules; chart = three boxes). The live one's icon is emissive white 1.6; the three "soon" are emissive glow 0.6 with roughness 0.4 (frosted).
- *Lights.* `Environment preset "city"` intensity 0.5, blur 0.6; `RectAreaLight 4×3, #E8EDFF, 3.5` at (−3, 3, 2) aimed at the origin (key); `PointLight #FFB15C 2.5` at (2.5, −0.5, −1.5) behind right (the warm rim: the complement, as light); ambient 0.15.
- *Idle.* Bag floats ±0.05 in y (6s sine) and yaws ±7° (11s); handle sways 1.5°; stripes drift.
- *Interaction.* Pointer: the bag yaws toward it up to ±14° and pitches ±6° with 0.12 damping; the tools follow with a 150ms spring lag. Hover a tool: scale 1.18, its label brightens, the inner light pulses once. Click: route to that tool's page. **Scroll** (0→1 across the hero's own height, Lenis-driven): the tools spiral inward and dock inside the bag mouth (positions lerp to (±0.25, 0.2, ±0.1)), the inner light rises 2.4→4.0 and the curtain brightens 30%. At 1 the bag sits open with four lit tools inside. Reversible.
- *Light-curtain shader* (the backdrop plane; also the CSS fallback's model). 44 vertical bands; brightness per band = `smoothstep(0.35, 1, fbm(x·44 + t·0.05, 3 octaves)) · pow(1 − uv.y, 1.6)`; colour = `mix(indigo, electric, brightness)`; bands within 0.12 of `pointer.x` gain +0.25.
- *Budget.* ≤ 90k triangles, one transmission object with backside, four light ones without. Above 1280px with a healthy `PerformanceMonitor`: samples 6, resolution 1024, Bloom. 900–1280px or a degraded monitor: samples 4, resolution 512, no Bloom. Below 900px, no WebGL2, `hardwareConcurrency < 4` or reduced motion: the poster L-02 with CSS float, CSS curtain, and the tools as a row of glass chips.

**Scene B, the lens (Growsearch page hero).** A glass magnifier (`TorusGeometry r 0.9, tube 0.08` rim in clearcoat black + a lens disc with `MeshTransmissionMaterial { ior 1.6, thickness 0.35, roughness 0.02, chromaticAberration 0.08 }`) hovers over the live search bar. The query text it magnifies is a drei `<Text>` (Sora 500) mirrored from the input's state, so the lens genuinely refracts the words; results stay DOM. Spring-follows the pointer; while the typewriter runs it parks over the word currently being read and the readings ("colour", "not", "price") appear as mono labels tethered to its rim. Mobile: not mounted; a 2D glass circle sits over the input.

### 1.5 Rendered imagery (GPT 6.1 Sol), 9 assets

| ID | Asset | Prompt and art direction | Output |
|---|---|---|---|
| L-01 | Aurora backdrop (CSS fallback, OG image base) | "Abstract aurora of soft light on a deep indigo night sky; one amber-orange band lower left, one electric-blue band upper right, a faint violet haze between; perfectly smooth, no stars, no horizon, no text; cinematic, 16:9." | 2048×1152 JPG |
| L-02 | Glass bag poster (mobile hero, final CTA, OG) | "Product render of a transparent glass shopping bag with a glass handle, glowing softly white from inside, refracting blue and amber light; black studio background; three-quarter view; ultra clean Octane render; no text, no logo." The G is composited by us. | 2048² PNG, transparent |
| L-03 a–d | Glass tool icons (lineup tiles) | "A single 3D icon made of clear frosted glass with a blue inner glow: a magnifying glass [a speech bubble / a sound waveform of five bars / a three-bar chart]; floating; soft studio light from upper left; isolated on a transparent background; three-quarter front view; no text." | 4 × 1024² PNG |
| L-04 | Glass sparkle | "Four-point star of clear glass with a white core and blue-amber refraction, isolated, transparent background." | 512² PNG |
| L-05 | Night high street (About band) | "Blurred bokeh photograph of a quiet European high street at night, warm shop windows glowing, wet pavement reflections, deep blue dusk, no people, no readable signs, 3:2." | 2400×1600 JPG |
| L-06 | Hand + iPhone, dark (Growsearch page and Try) | "Photograph of a hand holding a dark iPhone from below at a three-quarter angle; dark navy studio background; soft blue key light from upper left and a warm amber rim light from the right; the screen is a flat, evenly lit light grey (#E8EDFF) with no reflections and no interface; cropped at the wrist; 4:5 portrait." Target screen corners as fractions of (width, height): TL (0.36, 0.17), TR (0.66, 0.15), BR (0.70, 0.74), BL (0.40, 0.78). Re-measure on the final render. | 2048×2560 PNG |
| L-07 | Frost tile | "Seamless tileable texture of frosted glass, faint blue, very subtle." | 1024² PNG |
| L-08 | Footer / 404 ornament | "Glass shopping bag, side view, half out of frame, dark background" (crop of L-02 is acceptable) | 1600×600 PNG |
| L-09 | Founder portrait (real photo, not generated) | Grade to a blue key + amber rim to sit with L-06. | — |

### 1.6 Home page flow (≈ 187 visible words)

| # | Section | Visual | Headline | Body | Motion / interaction | Words |
|---|---|---|---|---|---|---|
| 1 | Hero (ink) | scene A, four glass cards | Plug AI into your store. | the 18-word subhead | docking on scroll, pointer parallax | 84 |
| 2 | The lineup (paper) | four glass tiles with L-03 icons; the live tile lit, the others frosted | One studio. A shelf of tools. | per tile one line: Growsearch "Search that gets what shoppers mean." · Assistant "A shop assistant inside the search bar." · Analytics "Which searches became orders." · Voice "Say it instead of typing it." Status pills. One line under: "Shopify today · WooCommerce and BigCommerce next." | tiles tilt 6° toward the pointer (CSS 3D), icon lifts 8px; live tile links to /growsearch | 36 |
| 3 | Meet Growsearch (ink) | three glass cards that are UI: "something warm for a rainy commute" → shell-jacket-navy, rain-jacket-yellow, merino-beanie-rust; "hedphones for the train" → fixed to headphones, one result (headphones-black $199); "Top searches" list of three with order counts | Meet Growsearch. | Shoppers type like they talk. It finds the product. | cards at three depths; CTA "See Growsearch →" | 40 |
| 4 | Live in minutes (paper) | Airlume-style dashed path with three nodes; a glass sparkle (L-04) travels it | Live in minutes. | Install from the App Store · It matches your theme · Go live | the path draws on scroll | 13 |
| 5 | Final CTA (ink) | L-02 bag, small, over the curtain | Start with Growsearch. | Free for 14 days. No card. | CTAs: Install Growsearch · Try it on your store | 14 |

Nothing else. No stats row (no honest numbers to put in it), no logos, no FAQ on the home page.

### 1.7 Growsearch page flow (≈ 294 words)

| # | Section | Visual | Headline | Body / UI | Motion |
|---|---|---|---|---|---|
| 1 | Hero (ink) | the live demo in one wide glass panel (search bar, chips, assistant line, results grid of catalogue cut-outs, follow-up input) with scene B's lens over the bar | Search that understands shoppers. | "Type the way you'd ask a shop assistant. Growsearch finds the product, fixes the typo and never shows an empty page." CTAs Install on Shopify · Try it on your store | typewriter cycles `SAMPLE_QUERIES`; the visitor can take over; lens tracks the word being read |
| 2 | Three moments (paper) | three phone frames (L-06 crop or CSS frames) | Say it how you'd say it. / Never a dead end. / Narrow by talking. | twelve words each, e.g. "Price, colour, 'not white', 'for a rainy commute': it reads the whole sentence." | horizontal scroll-snap on desktop |
| 3 | Assistant (ink) | glass chat card over the results | A shop assistant, built in. | "Follow-ups refine what's on screen: 'only under $30', 'in black', 'cheapest first'." | the follow-up types itself, results re-sort live |
| 4 | Merchant analytics (paper) | glass dashboard: searches, zero-result searches, became orders; list "From your searches on this page" fed by `search-log.ts` | See which searches sold. | "Every query is logged, including the ones you couldn't answer, so you know what to stock next." | numbers count up; the visitor's own queries appear in the list |
| 5 | Install + platforms | App Store badge, three steps, three platform marks with status dots | In your theme's clothes, in minutes. | "Matches your fonts, colours and corners. Shopify today; WooCommerce and BigCommerce next." | — |
| 6 | Pricing teaser | three glass plan cards, Compass lit with an ember tag | One flat price. Everything included. | Beacon $49 · Compass $99, most picked · Atlas $199 · 14-day trial, no card, billed through Shopify | link to /pricing |
| 7 | FAQ, three items | glass accordion | Questions merchants ask. | Q ≤ 8 words, A ≤ 18 words: replaces or runs alongside native search; what happens with a typo or an unstocked item; how it is billed | — |
| 8 | CTA | | Install Growsearch. Free for 14 days. | | |

### 1.8 Pricing, About/Contact

- **Pricing.** The top third is the indigo stage with the curtain; three glass cards in a row, Compass raised 16px with an ember "most picked" tag; monthly/yearly toggle in a glass pill; one line under: "Every plan has the whole product; tiers only change search volume." Then paper: a six-item "What's included" checklist, three FAQs, CTA.
- **About / Contact** (one page). Paper. L-05 as a full-bleed band with "A studio, not a suite." and two lines: "Growmerce is a small team that builds AI tools for stores and runs them in production. Growsearch first; the rest when it has earned them." Founder photo (real), two-line bio, LinkedIn. Contact: a glass form (name, email, store URL, message) on an indigo band; micro-line "We reply within a working day."

### 1.9 Nav and footer

Nav transparent over the hero, then a floating glass pill (56px, blur 20) after 80px of scroll; links in mist, current in ice; CTA electric **Install on Shopify**. Footer on ink: the small lit G, four columns, an ember dot before "Growsearch · live", one brand line.

### 1.10 Mobile

Hero stacks: eyebrow, H1 at 44px, subhead, full-width CTAs, then the L-02 bag at 70vw with two cards overlapping its corners (the Growsearch card and the 31% card); CSS curtain. Scene A does not mount under 900px; the docking becomes a four-chip row that lights in sequence as it enters the viewport. Never more than two glass cards per viewport.

### 1.11 Three details that make it expensive, three mistakes to avoid

Details: (1) real refraction, the aurora and the orbiting icons must bend and double through the bag (chromatic aberration 0.045, backside on); a blur is not glass. (2) One glass recipe on every card, and inside the cards only UI with mono labels, never prose. (3) Light has a direction: key from upper left, ember rim from the right, on the bag, the icons and the cards alike; the sparkline's last bar is ember for the same reason.

Mistakes: (1) drifting into violet or purple; keep the hue at 225–235° everywhere, and the aurora's violet blob never reaches text or UI. (2) Letting hero copy grow: one headline, one subhead, two buttons; any bullet list a stakeholder adds belongs on the Growsearch page. (3) Shipping the full transmission material to every laptop; follow the budget tiers in 1.4.

---

## 2. Concept 2 — "Daylight"

**The idea.** White, air and one living thing: a sheet of coloured silk that moves when the shopper speaks. A hand holds a phone over a peach→rose→violet aurora; the aurora is a real-time cloth that ripples with every keystroke and flushes when results land, so the hero shows a store listening. It draws on Enblox (white minimum, bold sans with one italic serif line, aurora behind a hand and phone, a full-bleed photographic gradient section) and goes beyond it by making the gradient a responsive surface and the phone a working product.

### 2.1 Palette

| Token | Value | Role |
|---|---|---|
| `white` | `#FFFFFF` | the page, everywhere |
| `ink` | `#111113` | headlines, primary button, nav |
| `graphite` | `#5E5E6B` | body and captions (6.4:1 on white) |
| `hair` | `#E9E9EE` | hairlines, outline buttons |
| `peach` | `#FFB088` | aurora stop 1 (the brand's orange, softened) |
| `rose` | `#FF6F91` | aurora stop 2; the live dot |
| `violet` | `#8A6CFF` | aurora stop 3 |
| `sun` | `#FFD37A` | aurora stop 4 |
| `rose-ink` | `#D23A68` | the only coloured text: links on hover, "live" labels (4.6:1 on white) |
| glass recipe | fill `rgba(255,255,255,.58)`, border `rgba(255,255,255,.85)`, `inset 0 1px 0 #fff`, blur 22px, shadow `0 30px 60px -30px rgba(80,40,120,.35)` | the two hero cards and the dashboard card |

Why it holds together: all UI chrome is achromatic (ink, graphite, hair on white), so the only colour on the page is the aurora, and the aurora is a single analogous sweep from orange through pink to violet, which is why it reads as one light rather than four colours. The brand's orange survives as the peach stop and nowhere else.

### 2.2 Typography

- **Inter Tight** 700 for display, `letter-spacing -0.045em`, `line-height 0.98`; 600 for numerals in cards.
- **Instrument Serif** 400 italic for exactly one line per screen (the eyebrow line in the hero, the second half of the section-2 headline). Never a whole sentence, never body.
- **Inter** 400/500 for body (17px / 1.55) and UI (13–14px). Nav and the outline button are 11.5px uppercase, `+0.12em`.

### 2.3 Hero (mock: `docs/redesign/r2-mock-2.html`)

- **Nav.** Wordmark left, five links centre, outline pill right: TRY IT FREE →.
- **Copy, centred, white above the aurora.** Serif italic line: "An ecommerce AI studio." H1 (5 words, two lines): **"Shoppers talk. / Your store listens."** Subhead (14 words): "Growmerce builds AI tools that plug into Shopify. The first, Growsearch, is live today." One black pill: **Install Growsearch — free for 14 days →**, and a text link under it: "See the lineup".
- **The silk** (scene A) occupies a band from y ≈ 440 to the bottom, dying into white at every edge.
- **The hand and phone** (D-02) rise from the bottom edge, phone tilted about −7°, centred. The screen carries the live Growsearch UI composited with the homography from 0.6: shop header "Northfield General · Cart 0", search bar with the ✦ glyph "gift for someone who loves coffee", chips `gift` `coffee` and "6 matches" (the engine's answer), assistant line "Six things a coffee person would actually use.", then the first four product tiles from the catalogue: Glass Pour-Over Set $42, Hand Coffee Grinder $65, Stoneware Mug $18, Ethiopia Single-Origin Beans $16, each with a black "Add" pill (Travel Tumbler $29 and Gooseneck Kettle $54 sit below the fold of the screen).
- **Two glass cards only.** Left of the phone, 250px: label "Understood", chips `gift` `coffee`, one line "Growsearch reads the sentence, not the keywords in it." Right of the phone, 236px: label "Results", "6" with "in 0.4 s", three thumbnails. Both numbers are bound to the engine's outcome, never typed in.
- **Bottom corners.** Left: "The lineup" as a four-line list with dots (Growsearch · live in rose; Assistant, Analytics, Voice · soon). Right: "Shopify App Store / 14-day free trial / No card. Billed through Shopify."
- **Motion.** Copy fades up; the phone rises 60px over 1.1s; the cards slide in from the phone's edges; the silk is always moving slowly.

### 2.4 The 3D, precisely

**Scene A, the silk (home hero).** A full-width transparent `<Canvas>` behind the hand image (1440×520 at desktop), `dpr=[1,1.5]`, `PerspectiveCamera fov 24` at (0, 0.1, 7.5) with a −6° pitch so the sheet reads as lying down behind the phone.

- *Mesh.* `PlaneGeometry 7.2 × 3.2`, 220 × 100 segments (≈ 44k triangles, one draw call, no lights).
- *Vertex shader.* `z = 0.16·fbm(uv·vec2(2.2,1.6) + t·0.06) + 0.08·sin(uv.x·9 + t·0.4) + Σ pokes`, where each poke is `a_i · exp(−|uv − p_i|² / 0.035)` decaying as `e^(−age/1.1)`; a ring buffer of 8 pokes as uniforms.
- *Fragment shader.* Normal from `dFdx/dFdy` of world position. Base colour = a four-stop gradient along `(uv.x + 0.35·n)` through peach `#FFB088`, rose `#FF6F91`, violet `#8A6CFF`, sun `#FFD37A`. Sheen = `pow(1 − dot(N,V), 2.5) · 0.35` added as white, which is what makes it silk rather than a flat gradient. Alpha = smoothstep on a rounded-rectangle SDF of uv so the sheet fades into the page (no CSS mask needed). Add 4% hash grain to kill banding.
- *Interaction.* Pointer move → a poke at the pointer's uv (amplitude 0.12). Each keystroke in the hero's typewriter or the visitor's own typing → a poke at the phone screen's projected uv (amplitude 0.06), so the cloth visibly reacts to words. Results landing → the gradient phase shifts +0.08 toward violet over 600ms and eases back. **Scroll:** amplitude × (1 + 0.6·progress) and the sheet's far edge lifts 0.3 units (it unfurls) while the phone image translates up at 0.5× scroll.
- *Phone light.* A CSS radial gradient (rose 25%) positioned at the screen's centre bleeds onto the hand image's lower edge, so the phone appears to light the hand.
- *Budget and fallback.* 120 × 54 segments at dpr 1 under 900px (still live; it is cheap). No WebGL2 or reduced motion: D-01 still, static.

**Scene B, the 3D phone (Growsearch page hero).** `RoundedBox 1.0 × 2.1 × 0.09`, radius 0.12, `MeshPhysicalMaterial { color #15151A, metalness 0.6, roughness 0.35, clearcoat 1 }` with a 0.02 bevel ring in `#7C7C86`; the screen is a plane carrying drei `<Html transform occlude distanceFactor={1.2}>` that hosts the live demo component, so it stays DOM-interactive and crisp. Starts at yaw −28°, pitch 6°; rotates to face the camera over the first 60% of the hero's scroll so the visitor can type when it is square-on; when not typing, pointer tilt ±6° on a spring; `ContactShadows` below, opacity 0.3. The silk from scene A is reused behind it at 60% amplitude. Mobile: a plain DOM phone frame (D-08), no canvas.

### 2.5 Rendered imagery (GPT 6.1 Sol), 9 assets

| ID | Asset | Prompt and art direction | Output |
|---|---|---|---|
| D-01 | Silk still (fallback, OG) | "A soft sheet of silk-like light lying horizontally on pure white, flowing left to right from peach-orange through pink-rose to violet with a pale yellow glow underneath; very smooth, slightly out of focus, no objects, no text; 2:1." | 2048×1024 JPG |
| D-02 | Hero hand + iPhone | "Studio photograph of a dark-skinned hand holding a natural-titanium iPhone from below at a 20° angle, thumb along the side edge; pure white seamless background; soft diffuse key light; subtle peach and violet rim light on the fingers; the screen is a flat, evenly lit light grey (#F2F2F2) with no reflections and no interface; cropped at the wrist; 4:5 portrait." Target screen corners (fractions of width, height): TL (0.37, 0.14), TR (0.66, 0.10), BR (0.71, 0.70), BL (0.42, 0.76). Re-measure after generation. | 2048×2560 PNG, hand cut out on transparent |
| D-03 | Second hand + iPhone, from the right (About, Try) | Same brief, hand entering from the right at 35°, phone upright. Corners: TL (0.30, 0.12), TR (0.60, 0.16), BR (0.57, 0.78), BL (0.26, 0.72). | 2048×2560 PNG |
| D-04 | Full-bleed gradient portrait (home section 3) | "Profile portrait of a person in a studio holding two paper shopping bags, eyes closed, calm, lit by a gradient of violet light from the left and orange light from the right; background is the same gradient; cinematic, 16:9, no text." | 2880×1620 JPG |
| D-05 a–d | Clear glass tool icons (lineup) | "A single clear glass 3D icon of a magnifying glass [speech bubble / five-bar waveform / three-bar chart] with faint pink and violet refraction, floating on pure white, soft shadow below, transparent background, no text." | 4 × 1024² PNG |
| D-06 | Fine grain tile | "Seamless fine film grain, neutral grey." | 512² PNG |
| D-07 | Glass G (About) | "A letter-like abstract glass form (we will mask to the G), clear glass on white with pink-violet refraction, transparent background." We composite the mark over it. | 1024² PNG |
| D-08 | iPhone front frame, blank | "Front view of a natural-titanium iPhone, screen flat light grey (#F2F2F2), transparent background, no reflections." Corners: TL (0.055, 0.025), TR (0.945, 0.025), BR (0.945, 0.975), BL (0.055, 0.975). | 1600×3200 PNG |
| D-09 | Linen shirts flat-lay (Growsearch page) | "Flat-lay of five folded linen shirts in white, sage, sky blue, sand and black on a white surface, soft daylight, top-down, 3:2, no text." | 2400×1600 JPG |

### 2.6 Home page flow (≈ 181 visible words)

| # | Section | Visual | Headline | Body | Motion / interaction | Words |
|---|---|---|---|---|---|---|
| 1 | Hero | silk, hand + phone with the live UI, two glass cards | Shoppers talk. Your store listens. | 14-word subhead | silk reacts to typing; phone rises; cards slide in | 81 |
| 2 | Designed for stores (white) | left: bold sans with the serif italic tail; right: one short paragraph; under: four thin columns, each a D-05 icon, a name, one line, a status | Designed for stores that sell *with less friction.* | "Growmerce builds AI tools that plug into Shopify. Growsearch is live; Assistant, Analytics and Voice are next." Columns: Growsearch "Search that reads the sentence." · Assistant "Answers inside the search bar." · Analytics "Which searches became orders." · Voice "Say it, don't type it." | columns fade up in sequence; the live column's icon has the rose dot | 55 |
| 3 | Full-bleed gradient photo | D-04 edge to edge | Search that gets what people mean. | — (CTA "Meet Growsearch →" in white) | the headline is pinned while the photo scrolls 0.4× | 8 |
| 4 | Three phones (white) | three D-08 frames with composited UI: understands / never dead-ends / sells (analytics) | Say it. Find it. Sell it. | captions of five words each | frames parallax at 0.9 / 1.0 / 1.1 | 21 |
| 5 | Install line | App Store badge + three platform marks with dots | — | "Live on Shopify in minutes. WooCommerce and BigCommerce next." | — | 9 |
| 6 | CTA | silk again, small | Start free. No card. | — (pill "Install Growsearch") | silk ripples as the button enters | 7 |

### 2.7 Growsearch page flow (≈ 280 words)

| # | Section | Visual | Headline | Body / UI | Motion |
|---|---|---|---|---|---|
| 1 | Hero | scene B's 3D phone with the live demo, silk behind, serif line "Your search bar, *listening.*" | Search that understands shoppers. | "Shoppers type like they talk. Growsearch finds the product, fixes the typo and never shows an empty page." CTAs Install on Shopify · Try it on your store | phone turns to face you on scroll; typing pokes the silk |
| 2 | Moments | three D-08 phones, scroll-snapped | Say it how you'd say it. / Never a dead end. / Narrow by talking. | 12 words each | horizontal snap on desktop |
| 3 | Assistant | a chat card beside the phone | A shop assistant, built in. | "'Only under $30', 'in black', 'cheapest first': follow-ups refine what's on screen." | the follow-up types itself |
| 4 | Analytics | white dashboard card with a hair border; sparkline in rose-ink; "From your searches on this page" | See which searches sold. | "Every query logged, including the ones you couldn't answer." | numbers count up |
| 5 | Linen flat-lay band | D-09 with the chips `linen shirt` `not white` overlaid | Reads "not white". | — | chips pin to the photo on scroll |
| 6 | Install + platforms | badge, three steps | Live in minutes, in your theme's clothes. | "Matches your fonts, colours and corners. Shopify today; WooCommerce and BigCommerce next." | — |
| 7 | Pricing teaser | three white cards, the silk only behind Compass | One flat price. Everything included. | Beacon $49 · Compass $99 most picked · Atlas $199 · 14-day trial, no card | link to /pricing |
| 8 | FAQ (3) + CTA | | Questions merchants ask. / Start free. No card. | three Q&A ≤ 26 words each | — |

### 2.8 Pricing, About/Contact

- **Pricing.** White. Serif line "Simple, *on purpose.*"; three white cards with hair borders, Compass with the silk softly behind it and a rose-ink "most picked"; monthly/yearly segmented control in ink; one line: "Every plan has the whole product; tiers only change search volume." Three FAQs. CTA.
- **About / Contact.** Serif statement at 48px: "A small studio that ships." Then one paragraph (≤ 30 words), founder photo in a 4:5 frame with the peach-violet rim grade, LinkedIn. Contact form: four fields, hair borders, ink button; D-03 hand to the right with the contact confirmation on its screen.

### 2.9 Nav and footer

Nav: 88px, white, wordmark, five links, outline pill; becomes a 56px white bar with a hairline after scroll. Footer: a hairline, four columns in 13px graphite, one brand line, social glyphs in ink. No colour in the footer.

### 2.10 Mobile

The serif line, H1 at 46px (three lines), subhead, full-width ink pill. The silk band runs behind the phone at 120 × 54 segments. D-02 shows at 86vw rising from the bottom with the UI composited; the two cards become one card under the phone ("Understood · 3 results in 0.4 s"). Lineup and proof lines move to section 2.

### 2.11 Three details that make it expensive, three mistakes to avoid

Details: (1) the silk has a sheen computed from its normals, so it catches light as it moves; a static gradient here is the whole concept failing. (2) The hand is lit by the aurora: the generated photo must carry peach and violet rim light on the fingers, and the CSS glow under the screen completes it. (3) Restraint in type: one italic serif line per screen, Inter Tight at −0.045em, nothing bold below 36px except numerals.

Mistakes: (1) grey text on top of the gradient; copy sits on white, the silk sits below it. (2) Cards everywhere; Daylight has two glass cards in the hero and almost none after. (3) A floating phone without a hand on desktop; the hand is the warmth of this concept, so if D-02 is not ready, use the 3D phone from scene B rather than a bare device frame.

---

## 3. Concept 3 — "Ember"

**The idea.** A poster, not a page: a full-bleed gradient from plum through vermilion to amber, the founder's own line set huge, editorial metadata at the corners, and at the centre a sculptural ceramic G with a glossy orange ribbon wrapping it, the tool names printed along the ribbon and travelling as you scroll. The lineup literally wraps the brand. It draws on Nebula (the warm poster gradient, the giant translucent wordmark, the metadata at the edges, the dark grey-statement section) and Turnover (a sculpture with a printed ribbon, glass controls beside it), and it is the one concept that keeps the brand's orange, in depth and gradient rather than as a flat fill.

### 3.1 Palette

| Token | Value | Role |
|---|---|---|
| `plum` | `#2A0B12` | top of the poster gradient, text on sand |
| `oxblood` | `#7A1512` | gradient stop 2 |
| `vermilion` | `#E8431F` | gradient stop 3, the ribbon, large-text accents on bone |
| `ember` | `#FF7A33` | gradient stop 4, hover glow |
| `amber` | `#FFB76B` | gradient foot, warm highlights |
| `sand` | `#F6E7D8` | text on the poster, the sculpture, the pill CTA |
| `bone` | `#FBF5EE` | light sections |
| `ink` | `#141010` | dark sections (a warm black) |
| `smoke` | `#8C8585` | the big grey statement text on ink (5.2:1) |
| glass recipe (warm) | fill `rgba(255,236,216,.12)`, border `rgba(255,236,216,.28)`, `inset 0 1px 0 rgba(255,255,255,.3)`, blur 18px | cards and round buttons on the poster |

Why it holds together: every colour sits on one warm arc from red-violet through orange to yellow (hues 345° → 35°), and the neutrals are warm too (sand, bone, a brown-black ink), so there is no cool colour anywhere to fight the orange. The poster gradient is what makes orange premium here: it is never a flat `#ff5a1f` block, always a slope with grain.

Contrast: sand on plum 15:1, plum on sand 15:1 (the pills), sand on the deep ribbon red `#B92E14` 5.0:1, sand on vermilion 3.3:1 (large text only, which is why small text on the poster lives in its upper half and mono labels are never placed over the vermilion band), ink on bone 17.5:1, vermilion on bone 3.7:1 (large text only; small accents on bone use plum), smoke on ink 5.2:1.

### 3.2 Typography

- **Archivo** (variable: weight 100–900, width 62–125) does everything. Display 600 at width 100, `letter-spacing -0.035em`, `line-height 0.92`, 116px desktop; the giant translucent wordmark is 800 at width 125 (`font-stretch: 125%`); lede 400 at 22px; UI 500.
- **IBM Plex Mono** 400/500, 12px, for every metadata label (the editorial corner labels, card labels, status).
- Headline fades: the H1 has a vertical mask from 100% to 28% opacity, exactly as Nebula does, which is what makes it feel printed into the gradient.

### 3.3 Hero (mock: `docs/redesign/r2-mock-3.html`)

- **Stage.** Vertical gradient `#2A0B12 → #6E1313 (26%) → #C8341B (54%) → #EE6A2C (78%) → #FFB76B`, with a radial amber light at the foot and 11% film grain in soft-light. Nav on top: sand mark and wordmark, five links, sand pill **Install on Shopify**.
- **Metadata (mono, sand 78%).** Under the nav: "Growmerce / Ecommerce AI studio" at the left, "Lineup / Four tools, one shelf" at a third, "Platform / Shopify · live" at the centre. Mid-height: "01 — Growsearch / Live on the App Store" left, "02 — Assistant / Coming soon" right. Bottom right: "Scroll ↓".
- **Headline, top left, 116px, two lines:** **"The high street / of AI tools."** (6 words, the founder's own tagline). **Lede, top right, 392px wide, 22px (18 words):** "Growmerce builds AI tools that plug into online stores. Growsearch is live; the rest are on the way."
- **Giant wordmark.** "GROWMERCE" at 284px, Archivo 800 width 125, sand at 16%, centred behind the sculpture, bleeding off both edges.
- **The sculpture (scene A)** centred, 620px square: a sand ceramic G with a vermilion ribbon looping around it one and a half times, words along the ribbon: GROWSEARCH · LIVE · ASSISTANT · SOON · ANALYTICS · SOON · VOICE · SOON.
- **Glass controls, right, Nebula's player stack:** three 58px round buttons: search (filled sand, active), chat bubble, waveform. Clicking one spins the ribbon until that tool's word faces the camera.
- **One glass card, bottom left, 340px:** label "● Growsearch · a shopper typed"; bone bar "linen shirt but not white" with an amber pill "4 matches"; four tiles: linen-shirt-sage, -sky, -sand, -black.
- **Motion.** Headline rises in with the mask; metadata labels type in (mono, 20ms per character); the ribbon text is always travelling; grain is static (never animate grain).

### 3.4 The 3D, precisely

**Scene A, the G and the ribbon (home hero).** `<Canvas>` 620×560 at desktop centred in the poster, transparent, `dpr=[1,1.5]`, `PerspectiveCamera fov 30` at (0, 0.1, 6).

- *The G.* `ExtrudeGeometry` of the mark path from `public/brand/mark.svg` (normalise to 2.2 units tall), `depth 0.42, bevelEnabled true, bevelThickness 0.05, bevelSize 0.04, bevelSegments 6, curveSegments 24`. Material: `MeshPhysicalMaterial { color #F3DCC6, roughness 0.55, metalness 0, clearcoat 0.3, clearcoatRoughness 0.5, sheen 0.6, sheenColor #FFB76B, sheenRoughness 0.8 }` (a matte warm ceramic). The "+" of the mark is a separate mesh with `emissive #FF7A33, emissiveIntensity 0.8`.
- *The ribbon.* A flat strip built from a `CatmullRomCurve3` helix around the G: radius 1.45, pitch 0.55, 1.6 turns, tilted 14° about Z and 18° about X; sample 600 points, extrude a 0.24-wide strip perpendicular to the curve's normal (custom `BufferGeometry` with UVs: u along the length 0→1, v across). Material: `MeshPhysicalMaterial { color #E8431F, roughness 0.22, clearcoat 1, clearcoatRoughness 0.08, side DoubleSide, map: textTexture, emissiveMap: textTexture, emissive #F6E7D8, emissiveIntensity 0.35 }`. `textTexture` is a `CanvasTexture` 8192×256 (anisotropy 8, `RepeatWrapping`) with "GROWSEARCH · LIVE · ASSISTANT · SOON · ANALYTICS · SOON · VOICE · SOON · " in Archivo 700, 150px, sand, repeated to fill; the canvas background is the ribbon orange so the map carries both. `texture.offset.x` advances 0.02/s plus `0.9 × scrollProgress`, so the words travel along the ribbon and faster as you scroll.
- *Lights.* `DirectionalLight #FFD9B0 2.0` from (3, 4, 2) (warm key); `DirectionalLight #FF7A33 0.6` from (−3, 1, 1) (fill); `SpotLight #FFFFFF 1.2` from (0, 2, −3) (rim); `Environment preset "sunset"` 0.35; `ContactShadows` below at y −1.4, opacity 0.4, blur 2.5, color `#3A0A0A`.
- *Idle.* The G yaws ±6° (10s sine); the ribbon's text flows; a 2% breathing scale on the ribbon.
- *Interaction.* Drag to rotate the G (OrbitControls, `enableZoom false`, `enablePan false`, azimuth limited ±40°, polar fixed, damping 0.08); the ribbon rotates with it. Hover the ribbon: the text pauses and the word under the pointer (from the hit's `uv.x` → index into the word list) brightens (`emissiveIntensity 1.0` through a second "highlight" uniform); cursor becomes a pointer; click routes to that tool's page. The three round glass buttons set `texture.offset.x` targets so the chosen word rotates to the front. **Scroll:** as the hero leaves, the camera dollies from z 6 to z 3.6 and pitches onto the front loop so the ribbon's words fill the frame, which becomes the transition into section 2's ticker.
- *Budget.* G ≈ 40k triangles, ribbon ≈ 7k; one 8192×256 texture (2MB). Fallback under 900px, no WebGL2, or reduced motion: E-02 (rendered sculpture) with a CSS marquee of the ribbon words under it.

**Scene B, the glass wordmark (Growsearch page hero).** Behind the hand + phone photo (E-03), the word "GROWSEARCH" as 3D glass text: drei `<Text3D>` with an Archivo 800 typeface JSON, `size 1.4, height 0.25, bevel 0.02`, `MeshTransmissionMaterial { transmission 1, thickness 0.6, roughness 0.12, ior 1.45, chromaticAberration 0.03, color #FFE3C8 }`, refracting the poster gradient (rendered as a backdrop plane). Pointer parallax ±4°; scroll slides it right to left across the hero at 0.3×. Mobile: not mounted; the translucent CSS wordmark (as on the home hero) instead.

### 3.5 Rendered imagery (GPT 6.1 Sol), 9 assets

| ID | Asset | Prompt and art direction | Output |
|---|---|---|---|
| E-01 | Poster gradient with grain (fallback, OG) | "A vertical colour field from deep plum-black at the top through oxblood and vermilion to warm amber at the bottom, with fine film grain, perfectly smooth transitions, no objects, no text; 4:5." | 2048×2560 JPG |
| E-02 | Sculpture poster (mobile hero, OG) | "3D render of a thick matte cream ceramic letter-like sculpture with a glossy orange satin ribbon wrapping around it one and a half times, warm studio light from the upper right, deep orange background, cinematic depth of field, no text." We replace the letter with our extruded G in post, or use it only as a mobile poster. | 2048² PNG, subject cut out |
| E-03 | Hand + iPhone, silhouette (Growsearch page hero) | "Photograph of a hand in a dark sleeve holding an iPhone up from the bottom of the frame, the hand half in silhouette against a warm orange-to-amber gradient background, strong warm rim light on the knuckles; the screen is a flat, evenly lit pale cream (#FFE9D6) with no reflections and no interface; 4:5 portrait." Target screen corners (fractions of width, height): TL (0.34, 0.22), TR (0.63, 0.20), BR (0.65, 0.73), BL (0.37, 0.76). Re-measure after generation. | 2048×2560 PNG |
| E-04 a–d | Ceramic tool icons (lineup ticker) | "A single small sculptural icon in matte cream ceramic: a magnifying glass [speech bubble / five-bar waveform / three-bar chart], warm light, soft orange shadow, isolated on transparent background, no text." | 4 × 1024² PNG |
| E-05 | Shopkeeper's hands (About) | "Close photograph of a shopkeeper's hands wrapping a parcel in brown paper at a wooden counter, lit by warm amber light from a window, dark background, no faces, no text, 3:2." | 2400×1600 JPG |
| E-06 | Paper grain tile | "Seamless fine paper grain, warm cream." | 512² PNG |
| E-07 | Round glass button set | "Three round frosted glass buttons on a warm orange gradient, soft highlights, transparent background." (reference only; we build them in CSS) | 1024×512 PNG |
| E-08 | iPhone front frame, blank cream screen | As D-08 with screen `#FFE9D6`. | 1600×3200 PNG |
| E-09 | Amber light leak | "Soft amber light leak on black, for screen-blend overlays, 16:9." | 1920×1080 JPG |

### 3.6 Home page flow (≈ 201 visible words)

| # | Section | Visual | Headline | Body | Motion / interaction | Words |
|---|---|---|---|---|---|---|
| 1 | Poster hero | gradient, scene A, wordmark, metadata, one card | The high street of AI tools. | 18-word lede | ribbon travel, drag, scroll dolly | 72 |
| 2 | Lineup ticker (bone) | the ribbon's words become four big tiles sliding horizontally, each with an E-04 icon; ghosted tail "Mobile · Video · CRM — later" | Four tools. One shelf. | per tile a line: Growsearch "Search that reads the sentence." live · Assistant "Answers inside the bar." soon · Analytics "Which searches became orders." soon · Voice "Say it, don't type it." soon | tiles drift with scroll (horizontal scrub, 0.6×); live tile has a vermilion rule | 33 |
| 3 | Statement (ink) | Nebula's dark section: big smoke text left, E-08 phone right with the "something warm for a rainy commute" results composited; label "01 / Growsearch" | Shoppers don't search in keywords. They ask in sentences. | — (CTA "See Growsearch →" in sand) | statement words brighten from smoke to sand line by line as you scroll | 28 |
| 4 | Three moments (ink) | three warm-glass cards in a row with UI: understands / fixes "hedphones" / top searches | Understands. Never dead-ends. Shows the receipts. | UI only | cards slide in from the right on scroll | 33 |
| 5 | In minutes (bone) | three mono-numbered steps on a thin vermilion rule; platform marks with dots | In your store in minutes. | Install from the App Store · It matches your theme · Go live. "Shopify today, WooCommerce and BigCommerce next." | the rule draws | 21 |
| 6 | CTA band | the poster gradient flipped (amber top → plum bottom), the sculpture small at the right | Start with Growsearch. | "14 days free. No card. Billed through Shopify." | pill "Install on Shopify" | 14 |

### 3.7 Growsearch page flow (≈ 290 words)

| # | Section | Visual | Headline | Body / UI | Motion |
|---|---|---|---|---|---|
| 1 | Poster hero | E-03 hand + phone with the live demo composited on the screen, scene B's glass "GROWSEARCH" behind, metadata corners ("Growsearch / AI search for Shopify", "Plans / from $49", "Trial / 14 days") | Search that understands shoppers. | lede (≤ 18): "Shoppers type like they talk. Growsearch finds the product, fixes the typo and never shows an empty page." CTAs: sand pill Install on Shopify · text link Try it on your store | the typewriter runs on the phone; the glass wordmark slides on scroll |
| 2 | Live demo (ink) | a full-width warm-glass panel with the real search UI, big, typeable; sample chips under it | Try it. | — | — |
| 3 | Moments (ink) | three statements in smoke→sand, each with a small UI card | Say it how you'd say it. / Never a dead end. / Narrow by talking. | 12 words each | line-by-line brighten |
| 4 | Analytics (bone) | dashboard card with vermilion bars; "From your searches on this page" | See which searches sold. | "Every query logged, including the ones you couldn't answer, so you know what to stock next." | bars grow |
| 5 | Install + platforms (bone) | steps on a rule | Live in minutes. | "Matches your fonts, colours and corners. Shopify today; WooCommerce and BigCommerce next." | — |
| 6 | Pricing (poster strip) | three sand cards on the gradient, Compass raised | One flat price. Everything included. | Beacon $49 · Compass $99 most picked · Atlas $199 · 14-day trial, no card | link |
| 7 | FAQ (3) + CTA | bone | Questions merchants ask. / Start with Growsearch. | three Q&A ≤ 26 words | — |

### 3.8 Pricing, About/Contact

- **Pricing.** The poster gradient as a 60vh strip with the H1 "One price per store." and the three sand cards overlapping its bottom edge onto bone; Compass raised with a vermilion "most picked" tag; mono metadata corners ("Billing / through Shopify", "Trial / 14 days, no card"). Toggle in a sand pill. Included list, three FAQs, CTA band.
- **About / Contact.** Ink. Big smoke statement "A small studio that ships." brightening to sand; E-05 photo band; founder portrait graded warm; a 30-word paragraph; contact form in a warm-glass card on the poster gradient.

### 3.9 Nav and footer

Nav: sand on the poster, ink on bone sections (swap on intersection), vermilion on ink sections for the current item only; pill CTA sand/plum. Footer: ink, a thin vermilion rule at the top, mono labels for column heads, one brand line in smoke.

### 3.10 Mobile

Headline at 54px on top of the gradient, lede under it; metadata reduces to two corners; the sculpture becomes E-02 at 80vw with a CSS marquee of the ribbon words (12px mono) beneath; the glass card sits under it; the round buttons become a three-chip row. Grain overlay stays (it is one image).

### 3.11 Three details that make it expensive, three mistakes to avoid

Details: (1) grain and dithering: the gradient must have film grain (11% soft-light) and the canvas needs `dithering: true`, or the slope bands on every laptop screen. (2) The ribbon's text must be sharp: an 8192-wide texture with anisotropy 8, never a 2048. (3) The headline mask fade and the giant wordmark at 16% are what make it a poster; keep both, and keep the layout asymmetric, headline left and lede right.

Mistakes: (1) using the live site's flat `#ff5a1f` anywhere; Ember's oranges are always inside a gradient or deepened to vermilion. (2) Centring everything; this concept is editorial and off-axis. (3) Adding glass cards with paragraphs onto the poster; one card, UI only.

---

## 4. Concept 4 — "Prism"

**The idea.** Growmerce as a glass instrument bench. A light lavender world where the merchant's funnel stands as glass cylinders of liquid on a glass dish, each tool is a glass cube waiting to be set on the bench, and a bento of dark and light tiles shows every tool as working UI. It draws on Squice (lavender glass, 3D glass cylinders on a dish, glass cubes, a bento that mixes dark and light cards, purple accents) and on Airlume's light card grid, and it goes beyond them by making the cylinders real data: on the Growsearch page they fill with the visitor's own searches.

### 4.1 Palette

| Token | Value | Role |
|---|---|---|
| `frost` | `#F3F2FA` | the page |
| `lavender` | `#E4E1F7` | tints, tags, panel gradient foot |
| `iris` | `#6B5BFF` (pressed and small text `#5546E0`) | the primary: CTAs, liquid, icons, live states |
| `plum` | `#1B1733` (gradient to `#241E45`) | dark tiles and the footer; iris at 10% lightness, never black |
| `ink` | `#16142B` | text |
| `mauve` | `#6F6B8C` | secondary text (4.5:1 on frost at ≥ 14px) |
| `apricot` | `#FFC89A`, text on it `#5A3A1A` | the one warm accent: LIVE tags, the dot, the "not black" chip outline, a warm light in the scene |
| white glass | fill `rgba(255,255,255,.7)`, border `#fff`, `inset 0 1px 0 #fff`, blur 10px, shadow `0 20px 40px -30px rgba(60,50,120,.3)` | light tiles, facts row, ghost buttons |
| dark glass | `linear-gradient(135deg,#1B1733,#241E45)` + `radial-gradient(500px 200px at 90% 0%, rgba(107,91,255,.45), transparent)` | dark tiles |

Why it holds together: one violet-blue family runs from the page (frost) through the primary (iris) to the dark tiles (plum), so light and dark cards are the same colour at different lightness; the single accent, apricot, sits at the split complement of iris and is used only for "live" and "warm" moments. The warm point light in the 3D scene is the same apricot, so UI and glass share one light.

Contrast: ink on frost 16.2:1, white on iris 4.6:1, iris on frost 4.1:1 (large text; small iris text uses `#5546E0`, 5.7:1), white on plum 17.3:1, mauve on frost 4.5:1, apricot tag text 6.8:1.

### 4.2 Typography

- **Outfit** 700 for display, `letter-spacing -0.03em`, `line-height 0.98`; 600 for the big numerals in the facts row and the dark card.
- **DM Sans** 400/500 for body (18px / 1.5) and UI (14px).
- **DM Mono** 400/500, 10.5–11px, uppercase, `+0.08em`, for every label on glass (cylinder names, cube captions, tags, card labels).

### 4.3 Hero (mock: `docs/redesign/r2-mock-4.html`)

- **The panel.** One rounded glass container (16px inset, radius 36) holding the whole first screen: white → lavender gradient with an iris bokeh top right and an apricot bokeh low right; the nav sits inside it.
- **Left column.** Eyebrow "● Growmerce · ecommerce AI studio" (mono). H1 (5 words): **"Instruments for the modern store."** Subhead (16 words): "Growmerce builds AI tools for Shopify stores. Growsearch is live. Assistant, Analytics and Voice are next." CTAs: iris pill **Install Growsearch →**, white-glass pill **See the lineup**.
- **The dark strip** (Squice's), 600 × 232 under the copy: label "● Growsearch · live on Shopify"; white bar "sneakers not black"; chips `sneakers`, `not black` (apricot outline); two result tiles with "Add": Leather Court Sneaker $120, Everyday Running Shoe $95; footer line "2 matches · the black pair left out, as asked". All from the engine.
- **Right half: the bench** (scene A). The glass dish with four liquid cylinders labelled in mono, Searches · Results · Add to cart · Orders, descending; three glass cubes floating above it: Growsearch (lit, LIVE tag in apricot), Assistant · soon, Voice · soon; two small glass pebbles.
- **Under the panel: the facts row**, four white-glass chips, each a numeral and a mono tag: "14 days free · TRIAL", "$49 / month, from · PRICING", "Minutes to install · SETUP", "No revenue share · BILLING". True facts only; this replaces the stats row we cannot honestly fill.
- **Motion.** Panel fades up; cylinders pour on first view; cubes bob; the facts row slides up last.

### 4.4 The 3D, precisely

**Scene A, the bench (home hero).** `<Canvas>` 620×580 in the panel's right half, transparent, `dpr=[1,1.5]`, `PerspectiveCamera fov 28` at (2.4, 1.9, 5.0) looking at (0, 0.4, 0): elevated three-quarter, like Squice.

- *Backdrop.* A plane at z −3 carrying the panel's lavender gradient and the two bokeh blobs, so the glass refracts something.
- *Dish.* `CylinderGeometry r 1.6, h 0.08, 96 segments` plus a `TorusGeometry r 1.6, tube 0.04` lip. `MeshTransmissionMaterial { transmission 1, roughness 0.05, thickness 0.3, ior 1.5, color #FFFFFF, chromaticAberration 0.02, backside true, samples 6, resolution 1024 }`: the one backside material in the scene.
- *Cylinders, four.* `CylinderGeometry r 0.28`, heights 1.0 / 0.82 / 0.52 / 0.36 (searches, results, add-to-cart, orders; demo-store proportions), on an arc across the dish at x −0.9, −0.3, 0.3, 0.9. Shell: `MeshPhysicalMaterial { transmission 0.9, thickness 1.2, roughness 0.12, ior 1.45, color #FFFFFF, attenuationColor #B1A7FF, attenuationDistance 1.5 }`. Liquid: an inner cylinder `r 0.25`, height = fill × shell height, `MeshPhysicalMaterial { color #6B5BFF, emissive #6B5BFF, emissiveIntensity 0.25, roughness 0.3 }`, with a slightly lighter meniscus disc and a 0.004 vertex ripple. Fill animates 0 → value over 1.4s (ease-out cubic, 120ms stagger) on first view.
- *Cubes, three.* `RoundedBox 0.5, radius 0.1`, `MeshPhysicalMaterial { transmission 1, thickness 0.5, ior 1.45, clearcoat 1, roughness 0.08 }` for the live one, `roughness 0.35` (frosted) for the two "soon"; an inner icon mesh (lens / bubble / waveform) in iris, emissive 0.8 live and 0.3 soon. Positions (−1.6, 1.9, 0.4), (0.9, 2.3, −0.3), (1.9, 1.4, 0.6); bob ±0.05 over 7–9s; tumble 0.05 rad/s.
- *Lights.* `Environment preset "studio"` 0.8; `RectAreaLight 3×3 #E4E1F7 2.5` from above left; `SpotLight #FFFFFF 1.5` at (−2, 4, 3), angle 0.5, penumbra 0.8; `PointLight #FFC89A 1.2` at (2.5, 0.8, 1.5), the apricot accent as light from the lower right; `ContactShadows` at y −0.05, opacity 0.35, blur 2.4, color `#3B2F7A`.
- *Idle.* Dish rotates 0.03 rad/s; cubes bob; the liquid surfaces ripple.
- *Interaction.* Pointer: camera orbits ±4° (damped). Hover a cylinder: it rises 6% and a mono label appears ("Orders · 31% of searches"). Hover a cube: it spins to face the camera and its label appears ("Growsearch · live"); click routes to the tool's page. **Scroll** (0→1 over the hero's height): the dish tilts 8° toward the camera and the three cubes descend and settle on the dish rim in a row with a small overshoot spring: the lineup lands on the bench; the liquids re-pour as the dish levels. Reversible.
- *Budget.* ≤ 70k triangles; one backside transmission (the dish). Tiers per 0.5; fallback poster P-02 with CSS float, the cubes as glass chips.

**Scene B, the bench in analytics mode (Growsearch page).** The same component beside the live demo panel, with the cubes removed and the four cylinders fed by the visitor's session: each search they run pours into *Searches*, each result shown into *Results*, each "Add" into *Add to cart*, and the demo's checkouts into *Orders*, on top of a baseline from the sample data; the label reads "From your searches on this page". A fifth, thin vial lights apricot when a search returns nothing ("kava drinks"), which is the honest-analytics moment. Mobile: the P-02 poster with the four numbers as text.

### 4.5 Rendered imagery (GPT 6.1 Sol), 9 assets

| ID | Asset | Prompt and art direction | Output |
|---|---|---|---|
| P-01 | Lavender glass backdrop (panel, fallback, OG) | "A soft pale lavender studio backdrop with two large out-of-focus bokeh lights, one violet-blue upper right and one warm apricot lower right, smooth, airy, no objects, no text; 16:9." | 2048×1152 JPG |
| P-02 | Bench poster (mobile hero, OG) | "3D render of a shallow clear glass dish holding four glass cylinders filled to different levels with violet-blue liquid, tallest on the left; above them three small clear glass cubes floating, one glowing faintly; lavender studio background, soft top-left light, gentle contact shadows, Octane, no text." | 2048² PNG, subject cut out |
| P-03 a–d | Glass cubes with icons inside (bento, lineup) | "A single clear glass cube with rounded edges, inside it a small violet-blue [magnifying glass / speech bubble / five-bar waveform / three-bar chart] icon, floating, lavender studio light, transparent background, no text." | 4 × 1024² PNG |
| P-04 | Glass pebbles | "Three clear glass pebbles of different sizes with violet refraction, transparent background." | 1024×512 PNG |
| P-05 | Linen shirts flat-lay on lavender (bento tile) | "Flat-lay of four folded linen shirts in sage, sky blue, sand and black on a pale lavender surface, soft daylight, top-down, 4:5, no text." | 1600×2000 JPG |
| P-06 | Hand + iPhone on lavender (Growsearch spotlight) | "Photograph of a hand holding an iPhone from the lower right over a pale lavender surface, top-down three-quarter view, soft studio light with a faint violet rim; the screen is a flat evenly lit near-white (#F7F7FB) with no reflections and no interface; 4:5." Target screen corners (fractions of width, height): TL (0.33, 0.20), TR (0.63, 0.24), BR (0.60, 0.80), BL (0.30, 0.76). Re-measure after generation. | 2048×2560 PNG |
| P-07 | Frost tile | "Seamless frosted glass texture, faint lavender." | 1024² PNG |
| P-08 | Plum tile texture | "Very dark violet-navy surface with a soft violet light bloom in one corner, 16:9." | 1600×900 JPG |
| P-09 | Merchant desk (About) | "Top-down flat-lay of a small online shop's packing desk on a lavender surface: parcels, tissue paper, a label printer, a laptop corner, soft light, no text, no logos, 3:2." | 2400×1600 JPG |

### 4.6 Home page flow (≈ 183 visible words)

| # | Section | Visual | Headline | Body | Motion / interaction | Words |
|---|---|---|---|---|---|---|
| 1 | Hero panel + facts row | scene A, the dark strip, four facts | Instruments for the modern store. | 16-word subhead; dark-strip UI; four facts | pour, bob, cubes land on scroll | 90 |
| 2 | Bento, six tiles (frost) | (a) light wide: "Never a dead end": bar "kava drinks" → "We don't stock kava. Closest thing on the shelf: calming botanical drinks." with three drink thumbnails · (b) light tall: P-05 flat-lay with chips `linen shirt` `not white` and "4 matches" · (c) dark: "Top searches this week": gift for a coffee lover, kava drinks (0), linen shirt but not white, with order counts · (d) light: three P-03 cubes, "Assistant · Analytics · Voice", tag soon · (e) iris: "Installs in minutes from the Shopify App Store." with the badge · (f) light small: three platform marks, "WooCommerce and BigCommerce next." | One studio. A shelf of tools. | UI only, ≤ 12 words per tile | tiles rise 24px in a 60ms stagger; hover lifts 4px; the dark tile's list counts up | 55 |
| 3 | Growsearch spotlight | dark wide card, P-06 hand + phone with the live UI composited | Meet Growsearch. | Shoppers type like they talk. It finds the product. | CTA "See Growsearch →"; the phone's typewriter runs when in view | 13 |
| 4 | Pricing tiles | three white-glass tiles, Compass in plum with an apricot "most picked" | One flat price. Everything included. | Beacon $49 · Compass $99 · Atlas $199 · 14-day trial, no card | hover lifts; link to /pricing | 20 |
| 5 | CTA | the facts row's style, one wide tile | Start free today. | — (pill Install Growsearch) | — | 5 |

### 4.7 Growsearch page flow (≈ 285 words)

| # | Section | Visual | Headline | Body / UI | Motion |
|---|---|---|---|---|---|
| 1 | Hero panel | left: the live demo in a white-glass panel (bar, chips, assistant line, results grid, follow-up input); right: scene B's bench in analytics mode | Search that understands shoppers. | "Type the way you'd ask a shop assistant. Growsearch finds the product, fixes the typo and never shows an empty page." CTAs Install on Shopify · Try it on your store | each search pours into the cylinders |
| 2 | Moments bento | three tiles, UI each: understands ("something warm for a rainy commute" → three products) · never dead-ends ("kava drinks" recovery) · narrow by talking ("only under $30" refines the coffee results to three) | Say it. Find it. Narrow it. | ≤ 10 words per tile | tiles rise in |
| 3 | Assistant tile (dark) | chat card | A shop assistant, built in. | "Follow-ups refine what's on screen instead of starting over." | the follow-up types itself |
| 4 | Analytics (frost) | the bench again, small, beside a white dashboard card with "From your searches on this page" | See which searches sold. | "Every query is logged, including the ones you couldn't answer, so you know what to stock next." | numbers count up |
| 5 | Install + platforms | iris tile with the badge, three steps, platform marks with dots | Live in minutes. | "Matches your fonts, colours and corners. Shopify today; WooCommerce and BigCommerce next." | — |
| 6 | Pricing tiles | as home section 4, plus the toggle | One flat price. Everything included. | plan lines | — |
| 7 | FAQ (3) + CTA | white-glass accordion | Questions merchants ask. / Start free today. | three Q&A ≤ 26 words | — |

### 4.8 Pricing, About/Contact

- **Pricing.** Frost. H1 "One price per store." Three glass tiles, Compass inverted to plum with the apricot tag; a glass segmented control for monthly/yearly; the facts row reused under the tiles; an included-list tile; three FAQs; CTA.
- **About / Contact.** Frost. P-09 as a wide tile; "A small studio that ships." and a 30-word paragraph in a light tile; founder portrait in a 4:5 glass frame; contact form in a plum tile with white-glass fields.

### 4.9 Nav and footer

Nav: a floating glass pill from the start (64px, inside the panel at the top; after 80px of scroll it detaches and floats 16px from the top edge, blur 16); links in ink, current in iris; CTA iris pill **Install Growsearch**. Footer: plum, lavender text, apricot dot before "Growsearch · live", one brand line.

### 4.10 Mobile

The panel goes full-width with a 12px inset; H1 44px; the dark strip follows the copy; the bench becomes P-02 at 80vw with the four cylinder labels under it as a 2×2 mono grid; the facts row is a 2×2 grid; the bento is a single column that keeps the light/dark alternation. Scene A does not mount under 900px.

### 4.11 Three details that make it expensive, three mistakes to avoid

Details: (1) glass needs something to refract: the lavender gradient and both bokeh blobs sit behind the bench inside the canvas; without them transmission renders grey. (2) Contact shadows under every object in the scene and the same soft shadow under every card, so the 3D and the UI sit on one table. (3) Dark tiles are plum with an iris bloom, never black, and the page is frost, never white.

Mistakes: (1) over-filling the bento; twelve words per tile is the ceiling. (2) More than three cubes or any extra glass ornament; the bench is the hero, not a shelf of props. (3) Letting the cylinder proportions become fake stats: label them by stage, never with invented totals, except on the Growsearch page where they are the visitor's own numbers.

---

## 5. The recolour of the current design

The current site keeps its layout, type and motion exactly. Only colour values change. Three palettes follow; the lead builds a switcher so the founder can flip between them on the real pages.

### 5.1 Why the current scheme reads as polarising

- The primary `#ff5a1f` is HSL 16°, **100% saturation**, 56% lightness: maximum chroma at mid lightness. It is used 50 times as a fill and 230 times as text, always against pure white (`#ffffff`) or near-black (`#171717`), which is the highest possible contrast of chroma and value at once. That is the glare.
- There is **one hue on the whole site**. `coral` is the same orange one step lighter; `cream` and `peach` are tints of it; the neutrals are pure grey. Nothing complements the orange, so the eye never rests and every orange element competes with every other.
- White text on the primary is **3.1:1**, below AA for normal text, which is why the buttons and the hero blocks feel loud and hard to read at the same time.

The method for all three palettes: (1) take the primary down in chroma and a step darker so white text passes; (2) add a real second hue, complementary or analogous, in small doses; (3) warm the neutrals so they belong to the primary's family; (4) keep the tints but shift them toward the new primary. Each palette also gains two tokens the current scheme lacks: `brand-text` (the primary as used for small text, which may be darker than the fill) and a `secondary` with its own tint.

### 5.2 Token mapping

| Token (`@theme`) | Current | **A · Terracotta & Teal** | **B · Marigold & Plum** | **C · Vermilion & Ink** |
|---|---|---|---|---|
| `--color-brand` (fills, buttons, hero blocks, bands) | `#ff5a1f` | `#C94E2A` | `#E0761F` | `#CF3D28` |
| `--color-brand-bright` (large headline accents, band highlights) | `#ff5a1f` | `#D8582F` | `#E0761F` | `#E34A31` |
| `--color-brand-text` (new: eyebrows, links, small accents) | — | `#C94E2A` | `#B85610` | `#CF3D28` |
| `--color-coral` (unused by components today; keep for arbitrary values) | `#ff6b35` | `#E08A6A` | `#F0A062` | `#F07A63` |
| `--color-charcoal` (headings, dark fills) | `#171717` | `#1F1A17` warm ink | `#231726` plum-black | `#1E2A44` navy ink |
| `--color-cream` (nav, banded sections) | `#fff4ee` | `#FBF6F1` | `#FFF8EE` | `#FFF6F2` |
| `--color-peach` (tiles, chips, card borders) | `#ffe4d6` | `#F6E3D8` | `#FFE9CF` | `#FBE0D6` |
| `--color-body-mute` (body text) | `#4a4a4a` | `#4D4540` | `#52414D` | `#4A4F5E` |
| `--color-muted` (captions) | `#8a8a8a` | `#7A6F67` | `#7A6A75` | `#6E7486` |
| `--color-line` (hairlines) | `#e5e5e5` | `#EAE1DA` | `#EFE4E6` | `#E9E6E6` |
| `--color-logobar` | `#d9d9d9` | `#D9CFC6` | `#DCD0D4` | `#D5D3D6` |
| `--color-secondary` (new) | — | teal `#176B6A` | berry `#7A2E5A` | slate `#5C6B8A` (the ink itself is the big complement) |
| `--color-secondary-tint` (new) | — | `#E2F0EE` | `#F5E6EE` | `#E6EAF2` |
| `--shadow-glow` | `rgba(255,92,26,.16)` | `rgba(201,78,42,.16)` | `rgba(224,118,31,.18)` | `rgba(207,61,40,.16)` |
| `--shadow-glow-lg` | `rgba(255,92,26,.2)` | `rgba(201,78,42,.2)` | `rgba(224,118,31,.22)` | `rgba(207,61,40,.2)` |
| `body` background / colour | `#ffffff` / `#000000` | `#FFFFFF` / `#1F1A17` | `#FFFFFF` / `#231726` | `#FFFFFF` / `#1E2A44` |
| `::selection` | `#ff5c1a` on white | `#C94E2A` on white | `#E0761F` with `#231726` text | `#CF3D28` on white |
| neutral panel (the `#f5f5f5` in Faq and PricingPlans) | `#f5f5f5` | `#F6F1EC` | `#F8F2F4` | `#F5F4F6` |

**Derived tokens in the lead's working tree.** The uncommitted work in this worktree (09:58 today) already moves several literals into `@theme static` tokens and makes the glow shadows `color-mix(var(--color-brand) …)`, which is exactly what the switcher needs. Those derived tokens re-skin with these values (each is the palette's brand mixed with white at the same fraction the current token uses; `brand-deep` is 17% black; `shadow-warm` is the shadow ink from 5.3):

| Derived token | Current | **A** | **B** | **C** |
|---|---|---|---|---|
| `--color-brand-deep` | `#d4400c` | `#A74123` | `#BA621A` | `#AC3321` |
| `--color-brand-2` | `#ff7c45` | `#D36F52` | `#E69049` | `#D86150` |
| `--color-brand-glow` | `#ff8a5c` | `#D88066` | `#E99D5E` | `#DD7465` |
| `--color-brand-pale` | `#ffb188` | `#E4A694` | `#EFBA8F` | `#E79E93` |
| `--color-brand-mist` | `#ffcdb5` | `#EEC7BC` | `#F5D4B8` | `#F0C2BB` |
| `--color-apricot` | `#ffd2b0` | `#EEC8BC` | `#F5D4B9` | `#F0C2BC` |
| `--color-blush` | `#f0d3c1` | `#E4D0C6` | `#EBD9CB` | `#E8D0CA` |
| `--color-peach-deep` | `#ffe0cf` | `#F4DBD4` | `#F9E3D2` | `#F5D8D4` |
| `--color-peach-soft` | `#ffe9de` | `#F7E6E1` | `#FBECE0` | `#F8E4E1` |
| `--color-cream-soft` | `#fff6f1` | `#FCF5F3` | `#FDF7F2` | `#FCF4F2` |
| `--color-cream-pale` | `#fffaf6` | `#FDF9F7` | `#FEFAF7` | `#FDF8F7` |
| `--color-shadow-warm` | `#602c0e` | `#4A2618` | `#542C14` | `#3C1E18` |

`--shadow-glow` / `--shadow-glow-lg` need no per-palette value once they read `var(--color-brand)`.

Where the secondary goes (same places in all three): the mega-menu's non-orange icon tiles, the "live" status dots, link hover underlines, the second series in the analytics art, the "most picked" tag on Compass, and the focus ring on form fields. It never becomes a button.

Character of each:

- **A · Terracotta & Teal.** Earthy and grown-up. Orange goes to clay; the complement is a deep teal; the neutrals are warm stone. The most "premium" of the three and the furthest from today.
- **B · Marigold & Plum.** Sunnier and more editorial. A yellow-leaning orange with a deep plum counterweight and a berry secondary (orange → red → purple is an analogous run). Buttons carry **dark text** (see contrast), which is also what makes this one feel designed rather than default.
- **C · Vermilion & Ink.** The boldest and the closest in energy to today. The orange deepens to a red-leaning vermilion and headings go navy ink, so the big type itself is the complement. Cool-leaning neutrals.

### 5.3 Hard-coded colours to replace

Convert these to tokens first (the switcher cannot reach literals), then the mapping above does the rest. File references are from `src/components/site` unless noted.

| Where | Current | A | B | C |
|---|---|---|---|---|
| `PricingBand.tsx:11` band fill `bg-[#ff5a1f]` | flat orange | `linear-gradient(135deg,#C94E2A,#B8431F)` | `linear-gradient(135deg,#E0761F,#B2384F)` (marigold → berry) | `linear-gradient(135deg,#CF3D28,#A8301E)` |
| `PricingBand.tsx:20` bloom `bg-[#ffd2b0]/20` | | `#F2C9B4/25` | `#FFD9A8/25` | `#F6C3B4/25` |
| `MegaMenuParts.tsx:24–26` TINTS blue / green / purple tiles | `#eaf1fd/#3a6fd8`, `#e7f6ee/#2b9a5e`, `#f1ebfb/#7a4bd6` | teal `#E2F0EE/#176B6A`, sage `#E7F0E3/#4F7A52`, clay `#EFE7E3/#7A5A4A` | berry `#F5E6EE/#7A2E5A`, olive `#EEF1E3/#5F7A3A`, mauve `#F3E8EC/#8A3C6A` | ink `#E6EAF2/#1E2A44`, green `#E4F0EA/#2B7A5E`, violet `#ECE8F2/#5B4A8A` |
| `PlatformMegaMenu.tsx:59–69` partner tiles | `#eef6e7`, `#f4ecf5`, `#eff0f4` | `#EDF3E6`, `#F3ECF1`, `#EFEFEC` (warmed; partner colours stay) | `#EEF3E4`, `#F6EDF3`, `#F2EFF1` | `#EBF3E8`, `#F2ECF4`, `#EDEFF4` |
| `SearchGrowth.tsx:106,202,224`, `Hero.tsx:80,241`, `EveryStore.tsx:208` shadows | `rgba(96,44,14,x)` | `rgba(74,38,24,x)` | `rgba(84,44,20,x)` | `rgba(60,30,24,x)` |
| `HeaderMegaMenu.tsx:157` menu shadow | `rgba(73,28,8,.32)` | `rgba(52,30,22,.32)` | `rgba(58,30,40,.32)` | `rgba(30,42,68,.28)` |
| `HeaderMegaMenu.tsx:100`, `Navbar.tsx:195`, `PricingPlans.tsx:84`, `globals.css` `cta-primary` shadows | `rgba(255,90,31,x)` | `rgba(201,78,42,x)` | `rgba(224,118,31,x)` | `rgba(207,61,40,x)` |
| `Navbar.tsx:129,239,279`, `PricingPlans.tsx:55,85`, `InstallWaitlist.tsx:244`, `DemoStoreButton.tsx:192`, `cta-primary-inverse` | `rgba(23,23,23,x)` | `rgba(31,26,23,x)` | `rgba(35,23,38,x)` | `rgba(30,42,68,x)` |
| `PricingPlans.tsx:135`, `Faq.tsx:56` | `#f5f5f5` | `#F6F1EC` | `#F8F2F4` | `#F5F4F6` |
| `globals.css` `::selection` | `#ff5c1a` | `#C94E2A` | `#E0761F` + text `#231726` | `#CF3D28` |
| `public/brand/*.svg`, `public/img/pages/search-insights-panel.svg`, `ai-*.svg`, `pricing-orbit/*` | `#FF5A1F` / `#eb5213` | `#C94E2A` | `#E0761F` | `#CF3D28` |
| PNGs with baked orange (`hero-search-mockup.png`, `hero-revenue-macbook.png`, `growsearch-badge.png`, `combines-it-all.png`) | | switcher stop-gap: `filter: saturate(.82) brightness(.93) hue-rotate(-3deg)`; regenerate for the winner | `filter: hue-rotate(10deg) saturate(.9)` | `filter: hue-rotate(-7deg) saturate(.92) brightness(.96)` |
| `src/app/products/ai-search/components/InstallAccordion.tsx:103` swatch `#1f3a5f`, `src/app/v/4/*` | product/archived art | leave | leave | leave |

Palette B also changes two text colours by rule, not by token: `cta-primary` and the nav's "Get started" pill use `text-charcoal` instead of `text-white` (dark text on marigold, 5.6:1), and the pricing band's eyebrow uses `text-charcoal/70` instead of `text-white/80`. The hero staircase keeps white at 96px (large text, 3.1:1 passes AA-large).

### 5.4 Contrast notes (WCAG 2.x ratios)

| Pair | Current | A | B | C |
|---|---|---|---|---|
| white on `brand` (buttons, bands) | 3.1 ✗ | **4.6 ✓** | 3.1 (large only → dark text on buttons, see above) | **4.8 ✓** |
| `brand-text` on white (eyebrows, links) | 3.1 ✗ | 4.6 ✓ | 4.8 ✓ | 4.8 ✓ |
| `brand-text` on `cream` | 2.9 ✗ | 4.2 (13px bold eyebrows on cream are borderline; use `charcoal` there or accept) | 4.6 ✓ | 4.5 ✓ |
| `brand-bright` on white (headline accent words, ≥ 36px) | 3.1 ✓ large | 3.9 ✓ large | 3.1 ✓ large | 4.0 ✓ large |
| `charcoal` on `cream` / on `peach` | 16.6 / 14.5 | 16.1 / 13.9 | 16.3 / 14.6 | 13.4 / 11.4 |
| `body-mute` on white / on `cream` | 8.9 / 8.0 | 9.4 / 8.7 | 9.5 / 9.0 | 8.2 / 7.7 |
| `muted` on white | 3.5 ✗ | 4.9 ✓ | 5.1 ✓ | 4.7 ✓ |
| `secondary` on white / on its tint | — | 6.3 / 5.4 | 8.9 / 7.4 | 5.0 / 4.3 (slate is for ≥ 14px 500 text or icons only) |
| white on the pricing band's darker end | — | 5.4 | 7.9 (berry end) | 6.1 |

Two things improve in all three: the primary passes AA as text on white, and `muted` finally passes for captions. The only regressions to watch are `brand-text` on `cream` in A and the dark-text buttons in B, both noted above.

### 5.5 Building the switcher

Tailwind v4 emits each `@theme` token as a CSS variable and every utility reads it (`bg-brand` → `var(--color-brand)`, `ring-brand/15` → `color-mix(... var(--color-brand) 15%, transparent)`), so the whole site re-skins from one rule per palette:

```css
html[data-palette="a"] { --color-brand: #C94E2A; --color-brand-bright: #D8582F; --color-brand-text: #C94E2A; … }
html[data-palette="b"] { … }
html[data-palette="c"] { … }
```

Steps: (1) add `--color-brand-text`, `--color-secondary`, `--color-secondary-tint` to `@theme` and switch `section-eyebrow`, link hovers and the mega-menu tiles to them; (2) replace the literals in 5.3 with tokens or with `var(--…)` arbitrary values (the shadows become `--shadow-brand: rgba(...)` and `--shadow-ink: rgba(...)`); (3) run `sed` over the SVGs listed to swap `#FF5A1F`/`#eb5213` for `var(--color-brand)` via `fill="currentColor"` where they are inlined, or export one copy per palette where they are files; (4) apply the PNG filters per palette as a class on the images; (5) a small floating control (bottom-left, `A / B / C / current`) that sets `data-palette` and stores it in `localStorage`. Nothing in layout changes, which is the point.

---

## 6. Hero mocks

Four standalone HTML files, one per concept, each a 1440×900 first screen with inline CSS, Google Fonts, the real catalogue cut-outs from `public/proto/catalog/`, and CSS/SVG stand-ins for the 3D and the photography. Open them from this folder in a browser, or screenshot them with the lead's script:

```
NODE_PATH=/Users/ishaangupta/.t3/worktrees/growmerce-landing/t3-195cbd70/node_modules \
node /tmp/gmshots/shot.cjs file:///Users/ishaangupta/.t3/worktrees/growmerce-landing/t3-195cbd70/docs/redesign/r2-mock-1.html /tmp/gmshots/r2-mock-1.png 1440 900 0
```

| File | Concept | What is real in the mock | What is a stand-in |
|---|---|---|---|
| `r2-mock-1.html` | Lantern | palette, Sora/JetBrains Mono, light curtain, the four glass cards with engine-true content, the orbit and labels | the bag is CSS glass with an inner aurora, not refraction; the tool icons are flat SVG in glass tiles |
| `r2-mock-2.html` | Daylight | palette, Inter Tight + Instrument Serif, the silk (blurred CSS blobs), the phone UI with engine-true results, the two cards, the lineup and proof corners | the phone is CSS and has no hand (D-02 is the photograph); the silk does not move |
| `r2-mock-3.html` | Ember | palette and grain, Archivo + IBM Plex Mono, the poster gradient, the metadata corners, the giant wordmark, the ribbon with the tool names on an SVG path, the glass controls and card | the G is a layered SVG (an extrusion fake), the ribbon is flat SVG with gradients |
| `r2-mock-4.html` | Prism | palette, Outfit + DM Sans + DM Mono, the glass panel, the dark strip with engine-true results, the cylinders and cubes as CSS glass, the facts row | the bench is CSS (ellipses and gradients), no refraction or shadows from light |

Each was screenshotted and corrected at least twice during this round (collisions, upside-down ribbon text, a bag that read as a flat slab, counts that did not match the engine). The screenshots the lead saw last are in `/tmp/gmshots/r2-mock-<n>.png`.

## 7. Which I'd bet on

**Lantern** first. It is the clearest brand story (tools dock into the store), it is the only one whose hero animation explains the business without a sentence, and glass on dark forgives more than glass on light when the 3D is still being tuned. **Prism** second: it is the most buildable to a high finish (glass on lavender with a static camera), and its analytics bench is the most honest demo of the merchant side. **Ember** if the founder wants to keep orange: it is the only concept where the brand colour looks expensive, and it uses their own tagline. **Daylight** if they want photography and warmth over 3D; its risk is entirely in the quality of the hand photograph and the silk's sheen.

Whichever wins, the recolour (section 5) should ship anyway: it costs a day and removes the glare from the live site while the new one is built.

---

## Appendix A. What the engine returns for the hero queries

Verified on 2026-10-25 by running `search()` / `refine()` from `src/components/proto/search-engine.ts`. Build every card from the engine, but this is what to expect.

| Query | Chips | Result | Products (id · price) |
|---|---|---|---|
| linen shirt but not white | linen shirt · not white | 4 matches, none in white | linen-shirt-sage $34 · linen-shirt-sky $34 · linen-shirt-sand $32 · linen-shirt-black $36 |
| gift for someone who loves coffee | coffee · gift | 6 matches | coffee-beans-ethiopia $16 · mug-sage $18 · travel-tumbler-black $29 · pour-over-set $42 · hand-grinder-steel $65 · gooseneck-kettle-matte $54 |
| ↳ follow-up "only under $30" | | 3 matches, all under $30 | coffee-beans-ethiopia $16 · mug-sage $18 · travel-tumbler-black $29 |
| something warm for a rainy commute | warm rain commute | 3 matches | shell-jacket-navy $129 · rain-jacket-yellow $89 · merino-beanie-rust $24 |
| sneakers not black | sneakers · not black | 2 matches, none in black | leather-sneaker-white $120 · running-shoe-white $95 |
| running shoes not black under $100 | running shoes · not black · under $100 | 1 match | running-shoe-white $95 (so the Prism card uses "sneakers not black" instead) |
| kava drinks | drink · kava → calming botanical drinks | zero result, recovered: "We don't stock kava. Closest thing on the shelf: calming botanical drinks." | seltzer-ginger-lime $4 · seltzer-hibiscus $4 · adaptogen-tonic $6 |
| hedphones for the train | headphones commute · hedphones → headphones | typo fixed, 1 match | headphones-black $199 |
| skincare under $20 | skincare · under $20 | 3 matches, all under $20 | spf-50-fluid $19 · gel-cleanser $14 · lip-balm-trio $9 |

## Appendix B. Home page word budgets

Counted on the copy specified in each concept's flow table, nav and footer excluded, UI micro-copy included. All four sit under the 220-word ceiling with room for the inevitable extra label.

| Concept | Hero | Sections after the hero | Total |
|---|---|---|---|
| Lantern | 84 | 36 + 40 + 13 + 14 = 103 | ≈ 187 |
| Daylight | 81 | 55 + 8 + 21 + 9 + 7 = 100 | ≈ 181 |
| Ember | 72 | 33 + 28 + 33 + 21 + 14 = 129 | ≈ 201 |
| Prism | 90 | 55 + 13 + 20 + 5 = 93 | ≈ 183 |

If a build runs over, cut in this order: the platform line, the final CTA's second sentence, the lineup tiles' one-liners (the status pill carries the meaning).

## Appendix C. Shared rules for the image prompts

- Always append: "no text, no letters, no logos, no watermark". The model cannot set type; we set it.
- Objects that will float on the page are requested "isolated on a transparent background" and delivered as PNG with alpha; if the model returns a solid background, cut out with a matting pass before use.
- Light comes from the upper left in every concept except Ember (upper right, warm). Say so in each prompt, so a composite of several assets shares one sun.
- Phones: "the screen is a flat, evenly lit [colour] with no reflections and no interface". A reflection or a UI baked into the screen makes the asset unusable.
- Generate at the largest square or 4:5 the model offers (2048 or 3072 on the long side); downscale in the build, never upscale.
- File naming: `public/r2/<concept>/<ID>.<ext>` (for example `public/r2/lantern/L-02.png`) with a sidecar `<ID>.json` holding the measured screen corners for phone shots.
- Two or three candidates per asset, pick by shadow quality and material believability first, composition second; a slightly off angle can be fixed by crop, a plastic-looking glass cannot.
