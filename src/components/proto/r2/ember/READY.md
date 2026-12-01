# READY — Ember fix round

2026-10-25. Changes are uncommitted. No dependencies installed; no server started or restarted. Only Ember components, the Ember lab, Ember-scoped rules in Lantern's shared stylesheet, and the requested poster asset were edited.

## Delivered

- Poster marquee: faded ends and a lower position, scoped to `.ember`; Lantern's existing rules and rendering are unchanged.
- Growsearch wordmark: centered, fitted to its measured bounds and canvas aspect ratio, with room for pointer parallax. The visible backdrop reaches zero alpha throughout its outer 12%; its geometry fits the camera viewport. A separate warm transmission background prevents the transparent portions from refracting black.
- Repeat selection: optional `selectionKey` triggers a new target on every external press. `selectedTool` remains backward-compatible. Internal ribbon/keyboard presses generate their own request keys. Explicit selection takes precedence over hover. Analytics is included in the lab and uses the same targeting path as the other three tools.
- `/r2/ember/E-hero-poster.webp`: the actual ceramic G, printed ribbon and soft contact shadow, exported from `/proto/r2-lab/ember/capture`. 1600×1600, WebP quality 86, alpha quality 100, 77,746 bytes. The scene's default fallback now uses this asset. The capture view freezes a settled angle and preserves the draw buffer only in the lab.

## Page-builder handoff

Forward `selectionKey` through the page's `Sculpture` wrapper and increment it on **every** glass-button press. A repeated `setTool(theSameTool)` alone cannot notify React of another event. Use the four existing IDs, including `analytics`. See `README.md` for the complete API example.

Use `/r2/ember/E-hero-poster.webp` in the page-owned mobile hero, loading image and CTA band. The component default is already updated. At verification time, `/proto/ember` at 900px still hid the desktop scene and displayed its own E-02 mobile asset; this is outside the assigned component scope. No files in `src/app/proto/ember/` were edited.

## Verification

- `npx eslint src/components/proto/r2/ember src/components/proto/r2/lantern src/app/proto/r2-lab/ember`: passes, no warnings.
- `npx tsc --noEmit --incremental false`: passes for the full worktree.
- Existing localhost:3195, headless Chrome with Metal WebGL, one browser at a time. Before/after screenshots: Ember lab; `/proto/ember` and `/proto/ember/growsearch` at 1440, 1024 and 900; all three Ember routes at 1440 with OS reduced motion; Lantern lab at 1440.
- Ten interaction checks pass: each of four tools targets initially and again after 2.5 seconds of idle drift; the controlled Voice keyboard twin re-targets; Analytics targets correctly at 55% scroll progress. Settled front-arc UV matches the selected tool within 0.006 turns.
- Wordmark alpha checks: at 1440, 1024 and 900, center and both extreme pointer positions keep every visible pixel inside the canvas. The outer 3% is entirely transparent in all nine captures. Even the narrowest extreme retains at least 41px horizontally.
- Lab at 900 mounts one light-tier canvas; at 899 and 390 mounts zero and displays the 1600px poster. OS reduced motion at 1440 mounts zero canvases. No horizontal overflow in these cases.
- Poster: 1,669,557 fully transparent pixels, 264,063 partially transparent pixels, 626,380 opaque pixels. All pixels in the outer 16px border have alpha 0. The decoded WebP was inspected on light and dark backgrounds: clean antialiased silhouette, no dark matte fringe, readable Growsearch printing and a soft alpha shadow.
- Lantern before/after: visually unchanged; all pixels outside the animated scene are identical. Mean per-channel difference across the complete screenshot is 0.219/255, confined to its normal animation.
- No page or console errors. The existing upstream `THREE.Clock` deprecation warning remains. No performance claim is made on this heavily loaded machine.

## Evidence

All current screenshots and machine-readable reports are in `/tmp/gmshots/ember-fix/` (temporary files can be lost on restart):

- `before-{lab,home,growsearch,lantern}-1440.png` and corresponding `after-*` files.
- `before-{home,growsearch}-{1024,900}.png` and corresponding `after-*` files.
- `before-{lab,home,growsearch}-reduced-1440.png` and corresponding `after-*` files.
- `after-lab-{900,899,390}.png`, `target-{growsearch,assistant,analytics,voice}.png`.
- `E-hero-poster.png`, `poster-webp-{light,dark}.png`, `wordmark-alpha-{1440,1024,900}-{center,left,right}.png`.
- `before.json`, `after.json`, `interactions.json`, `wordmark.json`, `fallback.json`, `poster.json`, `lantern.json`.
- `review.html`: before/after screenshot viewer.

The repository asset is `public/r2/ember/E-hero-poster.webp`; it is intentionally left uncommitted with the source changes, as requested.
