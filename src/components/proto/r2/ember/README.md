# Ember 3D handoff

Home hero: default export `EmberScene.tsx`.

```tsx
"use client";
import dynamic from "next/dynamic";
const EmberScene = dynamic(
  () => import("@/components/proto/r2/ember/EmberScene"),
  { ssr: false },
);
// <div style={{ position: "relative", width: "min(720px, 100%)", height: 560 }}>
//   <EmberScene scrollProgress={progressRef} selectedTool={tool} onSelect={selectTool} />
// </div>
```

## Props

- `scrollProgress?: { current: number }`: the parent's Lenis-driven hero progress, 0–1. Clamped and eased. Drives reversible camera dolly/pitch and adds 0.9 turns of ribbon texture travel. No internal window scroll listener.
- `selectedTool?: "growsearch" | "assistant" | "analytics" | "voice"`: optional control for the page's round glass buttons. Brings that tool to the front arc. Internal keyboard buttons also select; if controlled, update this prop in `onSelect`.
- `selectionKey?: number`: increment on **every external button press**, including a press on the already-selected tool. A tool name is state, not a press event: setting the same `selectedTool` alone cannot signal another press. A changed key re-targets the selected word after idle drift; all four IDs, including `analytics`, use the same path. Existing callers that only change `selectedTool` still work. Ribbon clicks and the component's own keyboard buttons generate their own repeat requests.
- `onSelect?: (tool) => void`: emitted by a ribbon click or its DOM twin. The page owns navigation/status panels. Dragging does not click through.
- `poster?: string`: defaults to `/r2/ember/E-hero-poster.webp`, the actual ceramic G, printed ribbon and contact shadow rendered at 1600×1600 with transparency. Failed image loads use a CSS G/gradient. The supplementary CSS marquee has faded ends, sits below the sculpture and stops for reduced motion. Its styles are scoped to Ember.
- `reducedMotion?: boolean`: force the poster; OS reduced motion always takes precedence.
- `className?: string`: outer wrapper class.

## Composition and interaction

A transparent 720×560 wrapper centered at y≈330 in the 1440×900 poster matches the mock's ribbon span. A 620×560 slot also works, with slightly less breathing room. Use a 390–440px tall full-width slot on mobile. The parent owns the full-bleed poster gradient, wordmark, headline, grain and glass cards.

The G comes from the actual `/brand/mark.svg`, normalized before beveled extrusion. Warm, matte ceramic and a separately lit plus. The flat ribbon follows a 1.6-turn helix, with an 8192×256 Archivo 700 texture, anisotropy 8 and a glossy clearcoat. The local font and its OFL license are included; no font or environment CDN is called. Both faces carry readable print. Hover pauses idle text travel and highlights the hovered tool's printing; its Html label carries live/soon status. Click uses the UV hit to select the actual tool under the pointer.

Drag rotates the sculpture within ±40 degrees; zoom/pan are disabled. Scrolling dollies toward the front band and pitches down for the transition to the page's ticker. The four keyboard buttons remain available in every tier. External round buttons use `selectedTool` plus `selectionKey`:

```tsx
const [tool, setTool] = useState<Tool>("growsearch");
const [selectionKey, setSelectionKey] = useState(0);
const focusTool = (next: Tool) => {
  setTool(next);
  setSelectionKey(key => key + 1);
};

// Call focusTool from every glass button, even when aria-pressed is true.
<button onClick={() => focusTool("analytics")}>Analytics</button>
<EmberScene selectedTool={tool} selectionKey={selectionKey} onSelect={setTool} />
```

When wrapping `EmberScene` in a page-level `Sculpture`, forward `selectionKey` through that wrapper as well. No imperative ref is required. Requests made while the scene is off screen apply when rendering resumes. Explicit selection takes precedence over hover; hover still pauses idle drift.

Wrapper has its own stacking context: canvas z=1, Html label z=2..3, DOM buttons z=4. Put the page's glass UI at z=5. Canvas pointer events must remain on for dragging/clicks; DOM overlays should only cover their actual controls, not the whole scene. The canvas allows vertical touch scrolling.

## Runtime

Viewport >=1280 starts full, 900–1279 or PerformanceMonitor decline uses the light tier (DPR 1, reduced shadow map). Below 900, fewer than four CPU threads, no WebGL2 or reduced motion: poster, zero canvases. Off-screen/document-hidden rendering switches to demand; time freezes. GPU assets, listeners and context-loss handlers are cleaned up on unmount. One canvas on the page; no postprocessing dependencies, HDR presets or runtime CDN requests.

Shared lifecycle, SVG loader and tool IDs are imported from the sibling `lantern/` folder; keep both folders. The production page should dynamic-import this component from a client boundary, with `{ ssr: false }`.

Lab: `/proto/r2-lab/ember`. It includes a progress slider, selection buttons, reduced-motion toggle and unmount control. See `READY.md` for verified results once present.

### Reproducing the poster

Open `/proto/r2-lab/ember/capture` at a 1600×1600 viewport, DPR 1. Wait for `[data-ember-capture="ready"]` and two rendered frames, then export `document.querySelector("canvas").toDataURL("image/png")`. This lab-only view freezes the scene at a settled angle, brings Growsearch forward, keeps the soft contact shadow, and enables `preserveDrawingBuffer`. It exports only the transparent WebGL canvas, without page background or controls. Production canvases do not preserve their buffers. Encode the PNG with Sharp `webp({ quality: 86, alphaQuality: 100 })` to `public/r2/ember/E-hero-poster.webp`.

## Scene B: Growsearch glass wordmark

Default export `EmberWordmark.tsx`, loaded with `next/dynamic({ ssr: false })`. Mount it **instead of** the home sculpture on the Growsearch page, behind the E-03 hand/phone. Props: `scrollProgress?: { current: number }`, `reducedMotion?: boolean`, `className?: string`.

Use a full-width, absolutely positioned 350–560px high wrapper behind the photograph and its live DOM UI. The Growsearch page's `.gsWordScene` supplies these dimensions at z-index 1, below the phone's z-index 3. Mount either this scene or the page's CSS word, never both; mobile and reduced motion keep the CSS word. The scene's own loading poster hides immediately when its first frame is ready.

The extruded Archivo 800 wordmark refracts a screen-aligned texture painted from the enclosing poster's computed vertical linear and elliptical radial CSS gradients. There is no visible backdrop plane: only glyphs write canvas pixels. The texture updates on resize or relative scroll movement, uses the canvas's native resolution up to DPR 2 in both tiers, and preserves the poster's sRGB colours without applying tone mapping again. Smooth transmission, bevels and glyph-only environment reflections keep the edges readable. The centered word fits measured geometry with spare room for pointer parallax; scroll gently reduces its scale. Both wrapper and canvas have pointer-events:none, so the phone/UI remains usable. No click actions or duplicate keyboard controls.

The 11-glyph `Archivo-ExtraBold.typeface.json` is generated from the official Archivo ExtraBold TTF using the already-installed Typr parser; no runtime conversion or network font dependency. The letters are a single drei Text3D mesh. Mobile/reduced-motion fallback is a translucent CSS wordmark. The lab's “Wordmark scene” button replaces Scene A with Scene B, keeping one canvas.
