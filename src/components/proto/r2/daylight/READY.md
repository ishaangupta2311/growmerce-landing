# READY — Daylight silk

Written last on 2026-10-25. Ready for the page builder to integrate following
`README.md`. No commits, dependencies, server starts or production form submits.

## Handoff

- Default component: `DaylightSilk.tsx`.
- Supporting implementation: `SilkScene.tsx`, `shaders.ts`, `types.ts`,
  `useScenePolicy.ts`, `silk.module.css`.
- Lab: `src/app/proto/r2-lab/daylight/page.tsx` and `lab.module.css`.
- Running lab: http://localhost:3195/proto/r2-lab/daylight
- Increment `pulse` on each actual/typewriter character, `flush` when the outcome
  arrives, and write the hero's normalized scroll into `scrollProgress.current`.
  The component never blocks the phone input or page navigation.
- Intended placement: 1440 × 520 cloth band starting around y=440, behind the
  separately supplied D-02 hand/phone and HTML UI. The lab uses a temporary HTML
  phone fixture. The optional secondary 3D phone is not included.
- D-01 was not present at verification time. The CSS colour-field poster remains
  until the page supplies the image agent's `/r2/daylight/D-01.webp` (or its actual
  delivered extension).

## Verified

Headless installed Chrome, Metal WebGL, 1440 × 900, device scale factor 1:

- **60.2 rendered fps**, measured from scene frames over 4 seconds after warmup,
  in the **full** tier. Browser scheduling can put a short sample just above 60.
- **44,000 triangles, one draw call**, no textures. Light tier has 12,960
  triangles and one draw call; full DPR is capped at 1.5, light DPR at 1.
- Visually compared to the mock and iterated fold irregularity, smooth normals,
  anisotropic satin highlights, boundary fade and ripple strength.
- Typing in the real catalogue input triggers individual overlapping ripples.
  Results trigger the broader wave and violet flush; measured flush strength
  eased from 0.988 back to 0.019. Idle motion continues slowly.
- Off-screen frames stayed **1023→1023** for 1.2 seconds. Hidden-document pause
  passed. Returning to the hero resumes animation.
- 1024px uses the light mesh. 768px and 390px have zero canvases and no horizontal
  overflow. The shared §0.5 mobile-poster rule was chosen over the contradictory
  Daylight-specific mobile-WebGL paragraph; this is documented in README.
- Reduced motion, simulated no-WebGL2 and a simulated two-core device choose the
  poster without mounting a canvas. Reduced-motion changes can remount and reach
  ready again; the poster remains until the new scene has drawn.
- **No browser console errors or page errors.** The installed Fiber/Three pair
  emits the existing `THREE.Clock` deprecation warning; no dependency was changed.
- ESLint on all four owned folders: **clean**.
- Scoped TypeScript program with project compiler options and owned files/imports:
  **0 diagnostics**.
- `npx tsc --noEmit -p .` was run and remains **blocked by concurrent page errors
  outside the owned folders**: `Nav`/`nav` casing/missing exports in Daylight,
  Ember and Prism, plus duplicate `className` in Prism's page Hero. No diagnostic
  names this component or either lab. Those files were left untouched.

## Screenshots

- `/tmp/gmshots/r2-daylight-settled.png`
- `/tmp/gmshots/r2-daylight-ripple.png` — mid-typing
- `/tmp/gmshots/r2-daylight-flush.png` — results landing
- `/tmp/gmshots/r2-daylight-material.png` — phone overlay hidden
- `/tmp/gmshots/r2-daylight-1024.png`
- `/tmp/gmshots/r2-daylight-768.png`
- `/tmp/gmshots/r2-daylight-390.png`

Final hand/photo compositing, integration into the prototype page and
physical-device QA remain with the page builder/lead.
