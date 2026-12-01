# Prism bench

Default export: `PrismBench` from `./PrismBench`. A transparent, self-contained
React Three Fiber scene for the right half of the Prism hero. The same component
supports the Growsearch analytics scene. It owns its canvas, quality selection,
poster, off-screen pause, context-loss fallback and accessible tool controls.

```tsx
"use client";
import dynamic from "next/dynamic";
import { useRef } from "react";

const PrismBench = dynamic(
  () => import("@/components/proto/r2/prism/PrismBench"),
  { ssr: false },
);

// Inside the page component:
const progress = useRef(0); // write a clamped 0–1 value from the hero's Lenis callback

<div style={{ position: "relative", width: "100%", height: 620 }}>
  <PrismBench
    scrollProgress={progress}
    onSelect={tool => selectTool(tool)}
    poster="/r2/prism/P-02.webp"
  />
</div>
```

Only provide a poster URL when that file exists. The image agent may deliver a
PNG instead: use `/r2/prism/P-02.png` in that case. Without `poster`, the fallback
is a CSS lavender/apricot light field with real DOM stage/tool labels. The page
can put the same poster in its `dynamic` loading placeholder to make it available
before this component's JavaScript loads. This folder does not create image assets.

## Props

| Prop | Type / default | Meaning |
| --- | --- | --- |
| `mode` | `"hero" \| "analytics"`, hero | Analytics removes cubes, adds the thin apricot vial and displays the supplied counts. |
| `fills` | `[number, number, number, number]` | Independent fractions for Searches, Results, Add to cart, Orders; clamped 0–1. Omit for decorative hero levels, or count-derived analytics levels. |
| `counts` | four-number tuple, all zero | Raw session counts in the same stage order. Displayed only in analytics mode. No analytics data is fetched, invented or persisted. |
| `emptySearches` | number, zero | Number of searches without an exact match, including recovered queries. An apricot vial fills when positive. |
| `scrollProgress` | `{ current: number }` | Mutable 0–1 hero progress, read each frame. Reversible and internally clamped. |
| `onSelect` | `(tool) => void` | Tool IDs: `growsearch`, `assistant`, `voice`. Called by the glass cube and its keyboard-accessible DOM twin, revealed when the tool row contains focus. The page owns navigation or the coming-soon panel. |
| `poster` | URL, omitted | P-02 image, when available. |
| `reducedMotion` | boolean, false | Forces the static poster. System reduced motion is always respected. |
| `onReady` | `() => void` | First rendered scene frame, useful for a page-owned loading poster. Can run again after a poster-to-WebGL remount. |
| `className` | string | Applied to the outer scene wrapper. |

The four hero levels are **composition, not reported conversion statistics**.
Stage labels remain visible; analytics shows the supplied counts beneath them
without requiring hover. The duplicate HTML stage/count row is screen-reader-only
once the canvas is ready and visible in poster mode. Analytics normalizes each count against the maximum count to
fit the cylinders; this is a volume display, not a conversion-rate chart. Pass
explicit `fills` if the page has another documented scale.

For `search-log.ts`, select stable `searches` and `cart` arrays separately, then
derive counts in the page: number of visitor searches, sum of products returned,
number of add events, and the page's own completed demo checkout count. **The
shared log does not store checkouts. Keep Orders at zero unless the page actually
implements and records a demo checkout.** Use `zeroResult`, not the recovered
product count, for the apricot vial. A sample baseline, if used, is the page's
responsibility and must be labelled separately from visitor data.

## Placement and interaction

- Desktop target: 620 × 580, or approximately 680 × 660 as in the lab. Use a
  positioned wrapper with an explicit height and an aspect ratio around 1.05.
  The component fills that wrapper; minimum height is 280px. Camera framing
  accommodates narrower wrappers. Do not give the canvas a CSS scale transform.
- The local light field fades radially to full transparency at the canvas edges;
  environment lights provide glass reflections without an opaque backdrop rectangle.
  Place the scene at the mock's right
  half, around y=90–140px, below the navigation and beside the dark demo strip.
- Keep the scene below page navigation/modals. Its `Html` label z-index range is
  2–5 inside an isolated wrapper. Stage labels do not intercept pointer input.
- Pointer movement changes the camera by less than 4°. Cylinder hover lifts its
  shell/liquid group by 6%. Cube hover turns it toward the camera and shows its
  name above it; clickable cubes use a pointer cursor. The Growsearch LIVE badge
  yields to that tooltip while hovered. The thin analytics vial sits outside
  Orders with its label below it. Native scrolling
  stays enabled (`touch-action: pan-y`); this component never locks scroll.
- Scroll tips the dish by 8°, eases the liquid down and back, and lands the three
  cubes along the front rim with the specified 120/18 spring. Reversing progress
  lifts them back. The DOM tool row remains available to screen readers and
  keyboard users in all tiers. It is visually hidden until a button receives
  focus, and hides again when focus leaves the row.
- One canvas per page: use a poster for repeated/footer motifs. On Growsearch,
  mount the analytics mode once beside the demo or analytics panel.

## Rendering and performance

Glass uses local `Environment`/`Lightformer` geometry, hollow lathed shells,
physical transmission, bevelled rims and a single backside
`MeshTransmissionMaterial` on the dish. There are no HDR/CDN requests, fonts or
texture downloads. Liquid surfaces have a small GPU ripple, a meniscus and two
slow bubbles per cylinder. A soft contact shadow is rendered once.

- Full: viewport ≥1280, DPR capped at 1.5, dish 6 samples / 1024px.
- Light: 900–1279 or a sustained performance decline, DPR 1, 4 samples / 512px.
- Poster: <900, reduced motion, fewer than 4 hardware threads, unavailable
  WebGL2, context loss or canvas exception. Explicit and system reduced motion
  disable CSS float too.
- `IntersectionObserver` and document visibility switch the canvas to `demand`;
  all scene animation clocks stop when inactive. The full/light step is one-way
  per mount, avoiding quality oscillation. Geometry remains under the 70k budget.
- `data-prism-bench` exposes `data-tier`, `data-active`, `data-ready`,
  `data-frames`, `data-progress`, `data-triangles`, `data-draw-calls` for lab QA.

Lab: `/proto/r2-lab/prism`. It exercises real catalogue searches, local add/demo
checkout events, analytics, keyboard tool selection, scroll scrubbing and poster
mode. It does not submit forms to production endpoints. See `READY.md` for the
final verification and screenshot paths.
