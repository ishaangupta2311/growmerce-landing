# Lantern 3D handoff

Home hero: default export `LanternScene.tsx`.

```tsx
"use client";
import dynamic from "next/dynamic";
import { useRef } from "react";
const LanternScene = dynamic(
  () => import("@/components/proto/r2/lantern/LanternScene"),
  { ssr: false },
);
// Inside your client hero:
const progress = useRef(0);
// In the existing Lenis callback: progress.current = clamp(heroProgress, 0, 1).
// <div style={{ position: "relative", height: 450 }}>
//   <LanternScene scrollProgress={progress} onSelect={selectTool} />
// </div>
```

## Props

- `scrollProgress?: { current: number }`: mutable 0–1 progress across the hero's own height. Read every frame, clamped, eased, reversible; no React renders on scroll. The component does not create a scroll listener or Lenis instance.
- `onSelect?: (tool: "growsearch" | "assistant" | "analytics" | "voice") => void`: emitted by the cubes and keyboard buttons. The page owns navigation or opening a coming-soon panel. No tool is presented as live except Growsearch.
- `poster?: string`: defaults to the delivered `/r2/lantern/L-02.webp`. The real G is composited onto this poster in CSS. A failed image falls back to the CSS glass/curtain poster.
- `reducedMotion?: boolean`: `true` forces the poster. OS reduced-motion always wins, even when this prop is `false`.
- `className?: string`: appended to the outer wrapper.

## Composition and interaction

Fill a positioned, explicitly sized wrapper. At desktop use the full-width 450px scene band below the CTAs, matching the mock's y=450..900 band. The bag is centered; leave the middle ~600px clear of opaque UI. The shader curtain lives **inside** the canvas and fades into the page, so it actually refracts through the bag. The colourless shell has a hollow mouth, a rounded glass lip, two refractive tube handles, and a subtle blue/amber Fresnel edge. A slightly elevated three-quarter camera reveals the mouth and wall thickness. Four cubes orbit, spiral inward, and dock in a spaced row inside the mouth so all four remain visible above the G.

The extruded G and its 512px smooth halo render in a separate antialiased layer at canvas resolution in **both** tiers. They are intentionally exempt from refraction blur, while a point light at the G still illuminates the glass. This pass retains depth testing against the orbiting tools. The glass uses neutral attenuation, narrow strip-light reflections and a soft overhead light rather than a blue body fill.

Pointer tilt stays within 14 degrees. Cube hover enlarges it, pulses the G, and shows a drei Html label. Keyboard/screen-reader twins are four visible buttons at the foot of the wrapper; retain them. The canvas and hover labels are decorative to assistive technology; the controls carry the accessible actions.

The wrapper establishes its own stacking context. Canvas is z=1, Html labels z=2..3, tool buttons z=4. Put your floating cards above the wrapper at z=5 and leave their own pointer events enabled. Pointer events are enabled on the canvas (needed for cube clicks); do not cover the central scene with a full-width transparent DOM layer. No body cursor changes, global listeners for pointer motion, or global CSS classes.

## Runtime

One canvas. Full tier at viewport >=1280: 6 transmission samples, DPR capped at 1.5. Light tier at 900–1279 or PerformanceMonitor decline: 2 samples and DPR 1. **Both tiers share a 1024×1024, 2× MSAA refraction target** across the body, lip and handles. One capture excludes the glass and G, avoiding recursive body/handle feedback and extra per-object/backside captures. The shell's actual hollow geometry, lip and Fresnel surface supply the wall/rim detail. The small `resolution={16}` on each material only bounds drei's unused internal targets; every glass surface samples the shared 1024px target.

Supporting cubes use frosted alpha materials in the light tier and native transmission in full. The full-tier native target uses half resolution. Local Lightformer environment, no HDR/CDN or full-screen bloom. Geometry, glow and render targets are disposed on unmount. `data-triangles` reports the visible scene plus crisp G pass (additional refraction captures are not included).

Below 900px, with fewer than 4 CPU threads, without WebGL2, or with reduced motion, no canvas mounts. IntersectionObserver plus document visibility switches `always` to `demand`; the scene's animation clock freezes off screen. Context loss or a loading/rendering error keeps the poster and working DOM buttons. Reduced motion also disables CSS motion.

`SceneShell`, `CanvasLifecycle`, `mark`, and `types` are intentionally reused by Ember. Keep this folder when copying Ember.

Lab: `/proto/r2-lab/lantern`. The slider writes the exact progress ref used by production; it also provides reduced-motion and unmount controls. Add `?tier=full` to hold the full tier at >=1280px despite monitor decline, or `?tier=light` to inspect light materials at the same viewport. This is a lab-only context, with no new public props or URL handling in integrated scenes. Mobile, reduced-motion, CPU and WebGL eligibility checks still win over either override. Omit the parameter for normal automatic tiering. `READY.md` records the earlier implementation's checks; its older material settings and timings predate this glass revision.

## Scene B: Growsearch lens

Default export `LanternLens.tsx`, also loaded with `next/dynamic({ ssr: false })`. Use **instead of** the bag on the Growsearch page; never mount both canvases on the same page.

Props: `query: string` mirrors the live input; `activeWord?: number` is a zero-based word index from the typewriter; `reading?: string` is the engine's current reading label (for example colour/exclusion/price); `reducedMotion?: boolean`; `className?: string`. The lab derives labels from the shared search engine. The component never changes query state or fabricates results.

Place in a wide, 280–450px high visual slot over/alongside the live search bar. The query is mirrored as local Sora 500 drei Text inside the canvas; the biconvex lens genuinely refracts it. The lens uses a damped pointer position while the pointer is in the slot, then parks over `activeWord`. The HTML label is tethered to its rim. The component and canvas have pointer-events:none; underlying DOM inputs and results remain interactive. Pointer position is observed passively from the window and ignored outside its own rectangle or while inactive. Keep the actual accessible search input in DOM.

### Transparent DOM-input overlay

| Prop | Default | Behaviour |
| --- | --- | --- |
| `backdrop?: "slab" \| "none"` | `"slab"` | Slab retains the original navy panel, 90-character limit and wrapping. None draws the full query on one transparent line. |
| `textColor?: string` | `"#e8edff"` | Three/CSS colour string. Transparent mode bypasses tone mapping for the query, matching the CSS colour. |
| `fontSize?: number` | Original `0.28` scene units | When supplied, the font size is in **CSS pixels**, measured at the text plane; independent of slot height, camera perspective and DPR. |
| `textAlign?: "left" \| "center" \| "right"` | `"center"` | Anchor at the corresponding edge/centre of the canvas. |
| `textOffsetX?: number` | `0` | CSS-pixel offset from that anchor; positive moves right. |

```tsx
<LanternLens
  query={input}
  backdrop="none"
  textColor="#e8edff"
  fontSize={17}
  textAlign="center"
  activeWord={activeWord}
  reading={readingLabel}
/>
```

Size the slot to the input's content width and centre it vertically. The Growsearch integration uses a 220px slot, overrides the shell's minimum height, and keeps the bar's own translucent gradient/blur. It hides DOM glyphs only when `data-renderer="webgl"` and the query fits; the native caret has its own explicit colour. Selection keeps its background but hides selected DOM glyphs too, overriding the unlayered global selection rule. Overflowing queries use native text/scrolling and an empty canvas query. Loading, context loss, reduced motion and the sub-900px layout retain visible DOM text.

`transparentLens.ts` extends the existing transmission material to retain refracted alpha and physical surface reflections. The disc renders after the text with replacement blending, removing the unrefracted copy beneath it; premultiplied output lets the browser composite over any DOM bar colour. The rim, handle, lighting and readings are shared with slab mode. The canvas refracts its query, **not the DOM itself**. Reading positions use the current query's glyph metrics so asynchronous text layout cannot corrupt the lens position. Recheck the shader hook when upgrading drei/Three.

Same tiering/lifecycle as Scene A. Under 900px/reduced motion/no WebGL, a CSS glass magnifier replaces the canvas; no raster poster is required for this secondary scene. The lab's “Lens scene” button swaps A for B and exposes query/reading controls. `Sora-Medium.ttf` and its OFL are bundled locally.
