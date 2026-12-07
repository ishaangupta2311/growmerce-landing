# Daylight silk

Default export: `DaylightSilk` from `./DaylightSilk`. This is the living fabric
**behind** the hand/phone photograph and the page's HTML phone screen. It renders
one cloth mesh, one draw call, no lights and no textures. The page owns the phone,
search engine, cards and the rose light on the hand.

```tsx
"use client";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";

const DaylightSilk = dynamic(
  () => import("@/components/proto/r2/daylight/DaylightSilk"),
  { ssr: false },
);

// Inside the page component:
const progress = useRef(0);
const [pulse, setPulse] = useState(0);
const [flush, setFlush] = useState(0);
// Each user/typewriter character: setPulse(n => n + 1)
// Each completed search outcome: setFlush(n => n + 1)

<div style={{ position: "absolute", inset: "440px 0 auto", height: 520, zIndex: 0 }}>
  <DaylightSilk pulse={pulse} flush={flush} scrollProgress={progress} />
</div>
```

Use `/r2/daylight/D-01.webp` (or the actual PNG/JPG extension delivered by the
image agent) as `poster` when it exists. Until then the built-in CSS peach/rose/
violet light field is the fallback. The page can render that image in its dynamic
loading placeholder so it is available before the scene JavaScript loads. This
folder does not create or modify image assets.

## Props

| Prop | Type / default | Meaning |
| --- | --- | --- |
| `pulse` | number, omitted | Increment per keystroke, including typewriter keystrokes. An 8-slot ring buffer supports overlapping waves. Changes, rather than the absolute value, trigger the ripple. |
| `flush` | number, omitted | Increment when results arrive. A broader ripple and a 600ms shift toward violet ease back over about 3 seconds. |
| `origin` | `[x,y]`, `[0.5,0.55]` | Normalized location of the phone screen: x left→right, y bottom→top. Internally clamped. |
| `scrollProgress` | `{ current: number }` | Mutable 0–1 value from the hero's own Lenis progress. Clamped, damped and reversible. Unfurls the far edge and increases fold depth up to 60%. |
| `amplitude` | number, 1 | Cloth displacement multiplier, clamped 0–2. Use 0.6 for quieter reuse. |
| `poster` | URL, omitted | D-01 still when available. |
| `reducedMotion` | boolean, false | Forces the static poster. System reduced motion always wins. |
| `onReady` | `() => void` | Called after the first rendered frame, and again following any poster-to-WebGL remount. |
| `className` | string | Applied to the outer wrapper. |

The pulse/flush props intentionally keep page integration simple; no imperative
ref or canvas knowledge is necessary. Avoid setting `pulse` from a timer unrelated
to actual typing. If `useDemoSearch` changes its query text, increment from that
change; increment `flush` only when its new outcome arrives.

## Placement and pointer behavior

- Desktop composition: full hero width × 520px, beginning around y=440. The
  geometry is 7.2 × 3.2 with a shallow pitch. Its rounded rectangle SDF fades into
  white on every edge. It is designed to sit below the headline and CTAs.
- The wrapper needs an explicit height. Place cloth at z-index 0, hand image at
  1, the projectively transformed phone UI at 2, and glass cards at 3. Keep the
  entire group inside the hero's own stacking context.
- The outer wrapper and canvas have `pointer-events: none`, so neither can block
  links or the phone's input. A passive window pointer listener reads coordinates
  only while the pointer is inside the canvas rectangle. This keeps the fabric
  responsive even underneath the composited phone. It never cancels events,
  captures a pointer, locks scroll or reacts to touch gestures.
- Pointer samples are distance-filtered and rate-limited to one poke per 90ms.
  The listener, observers and visibility handlers are removed on unmount.
- The page translates the hand/phone by 0.5× hero scroll itself. Keep the rose
  radial phone-light glow in the photo/UI layer, not inside this canvas.
- One canvas per page: later silk motifs, pricing cards and the footer should
  use D-01/CSS, not another instance on the same page.

## Material and performance

The vertex shader combines irregular broad folds, smaller pleats, a rolled crest,
slow noise drift, 8 decaying traveling ripples and the lifted scroll edge. Smooth
finite-difference vertex normals avoid faceted highlights. The fragment shader
uses directional, anisotropic satin highlights, peach→rose→violet colour with a
sun undertone, filtered microthreads, static grain and an SDF alpha edge. There
are no external images/HDRs or new dependencies.

- Full ≥1280: 220 × 100 segments, 44,000 triangles, DPR capped at 1.5.
- Light 900–1279 or a sustained performance decline: 120 × 54 segments,
  12,960 triangles, DPR 1. Both tiers use a single draw call.
- Poster below 900px, with reduced motion, fewer than 4 hardware threads, no
  WebGL2, a lost context or canvas exception. The global §0.5 poster rule takes
  precedence over Daylight §2.4/§2.10's contradictory mobile-WebGL note. CSS
  breathing is disabled for both explicit and system reduced motion.
- Off-screen/hidden documents use `frameloop="demand"` and freeze shader time.
  `PerformanceMonitor` only steps quality downward on a sustained decline.
- `data-daylight-silk` exposes tier, activity, readiness, render frame count,
  pulse, flush intensity, triangles and draw calls for QA.

Lab: `/proto/r2-lab/daylight`. It has a temporary HTML phone fixture in the mock's
placement, a working catalogue input, pulse/flush buttons, a reversible unfurl
slider, a phone-overlay toggle for material inspection and poster mode. The
photographed hand/phone D-02 and its homography remain the page builder's work.
The optional secondary 3D phone scene is not part of this backdrop component.
See `READY.md` for the final verification and screenshots.
