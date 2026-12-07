# READY — Prism

Written last on 2026-10-25. Ready for the page builder to integrate following
`README.md`. No commits, dependencies, server starts or production form submits.

## Integration fix round — 2026-10-25

- Moved the thin vial outward and its label below it; analytics stage labels now
  include their counts without a duplicate visible HTML row.
- Cube names appear on hover above the cubes. Adjusted Growsearch/Assistant
  positions and tooltip placement to clear the vessels and canvas edges.
- Keyboard tool controls are visually hidden until focus enters the row. All
  three actions remain available; clickable cubes show a pointer cursor.
- The visible backdrop fades radially to full transparency. Refraction buffers
  retain opaque light so the glass keeps its appearance.
- Props API unchanged. Only this component folder was edited; page integration
  and the lab source were left untouched.

Verified in installed headless Chrome with Metal WebGL at widths **1440, 1280,
1024 and 900** on `/proto/prism` and `/proto/prism/growsearch`: settled captures,
each of the three cubes hovered, and a tube hovered in analytics (no cubes in
that mode). Analytics captures extend below the 900px viewport to include the
whole scene without scrolling. All final contact sheets were visually inspected.

Lab checks at 1440 and 900 verified Tab access, Enter/Space activation of all
three tools, row reveal/hide and cursor reset. A `kava drinks` search produced
visible counts **1, 3, 0, 0, 1**; the duplicate row stayed hidden. Reduced motion
showed the stage/count fallback and unmounted the canvas.

`npx eslint src/components/proto/r2/prism` and
`npx tsc --noEmit --incremental false` both passed, including the whole-project
typecheck in this snapshot. No browser console errors or page errors; only the
existing `THREE.Clock` deprecation warning. No new performance benchmark or
physical-device test was run in this round.

Current evidence is under `/tmp/gmshots/prism-fix/`:

- `before/{hero,analytics}-{1440,1280,1024,900}-{settled,hover}.png`
- `after/{hero,analytics}-{1440,1280,1024,900}-{settled,hover}.png`
- `after/hero-{1440,1280,1024,900}-{assistant,voice}-hover.png`
- `after/contact-{1440,1280,1024,900}.png` — six scene states per width
- `after/keyboard-{1440,900}.png`, `after/analytics-live-counts.png`,
  `after/analytics-poster.png`
- `before/report.json`, `after/report.json`, `after/interactions.json`

## Handoff

- Default component: `PrismBench.tsx`.
- Supporting implementation: `Scene.tsx`, `types.ts`, `useScenePolicy.ts`,
  `prism.module.css`.
- Lab: `src/app/proto/r2-lab/prism/page.tsx` and `lab.module.css`.
- Running lab: http://localhost:3195/proto/r2-lab/prism
- Includes hero and analytics modes. Pass explicit fill fractions or real counts;
  the latter animate into the same vessels with the cubes removed. Recovered
  queries light the separate apricot vial. No fabricated order totals.
- P-02 was not present at verification time. CSS poster is active until the page
  supplies the delivered `/r2/prism/P-02.webp` or `.png` asset. P-01 alone existed.

## Prior implementation verification (before the restart)

Headless installed Chrome, Metal WebGL, 1440 × 900, device scale factor 1:

- **60.0 rendered fps**, measured from scene frames over 4 seconds after warmup.
  The performance monitor selected the **light** tier (4 samples, 512px). This
  is not a claim of 60 fps for the full tier or every device.
- Reported render geometry: **36,278 triangles**, 89 draw calls. This includes
  the bevelled dish, hollow shells, rounded cubes, etched ticks, surfaces and
  bubbles; below the 70k geometry budget. Full tier uses the same geometry.
- Inspected against the mock and iterated glass reflections, silhouette,
  backdrop blending, liquid surfaces and cube landing.
- 0→1 docking and 1→0 reversal reached 1.000 and 0.000. Keyboard activation of
  the Growsearch DOM twin produced `Selected: growsearch`.
- Exact `kava drinks` lab search: Searches 1, Results 3 (recovered), Add to cart
  0, Orders 0, No exact match 1; the apricot vial filled.
- Off-screen frames stayed **526→526** for 1.2 seconds. Hidden-document pause
  also passed. Animation resumes on return.
- 1024px uses light WebGL; 768px and 390px have zero canvases. No horizontal
  overflow at 1440, 1024, 768 or 390.
- Reduced motion, a simulated two-core device, simulated no-WebGL2 and an actual
  `WEBGL_lose_context` call all produced the poster with no mounted canvas.
  Switching reduced motion off remounted and reached ready again.
- **No browser console errors or page errors.** The installed Fiber/Three pair
  emits the existing `THREE.Clock` deprecation warning; no dependency was changed.
- ESLint on all four owned folders: **clean**.
- Scoped TypeScript program, using the project compiler options and all owned
  entries plus their imports: **0 diagnostics**.
- Required `npx tsc --noEmit -p .` was run. It is **not globally clean** because
  concurrent page work outside these folders reports `Nav`/`nav` casing and
  missing exports in Daylight, Ember and Prism, and a duplicate `className` in
  `src/app/proto/prism/_components/Hero.tsx:63`. No diagnostics name this handoff's
  component or lab folders. Those files were left untouched.

The original lab screenshots were lost when `/tmp` was wiped. Use the current
integration captures listed above. Physical-device QA remains with the lead.
