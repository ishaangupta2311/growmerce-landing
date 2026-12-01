# READY — Lantern A + B

2026-10-25. Components final and verified in the existing server's lab. No commit made. No dependencies installed; no server started or restarted.

## Import contract

- Home: default `LanternScene` from `@/components/proto/r2/lantern/LanternScene`.
- Growsearch: default `LanternLens` from `@/components/proto/r2/lantern/LanternLens`.
- Load from a client boundary with `next/dynamic({ ssr: false })` and follow `README.md` for sizes, props, pointer layering and the exact tool IDs. One scene/canvas per page.
- Home poster is the delivered `/r2/lantern/L-02.webp`, with the actual G composited in CSS. The secondary fallback is a CSS lens. Failed images fall back to a gradient/glass stand-in.

## Verification

- `npx tsc --noEmit -p .`: passes for the whole worktree at the final check.
- `npx eslint src/components/proto/r2/lantern src/components/proto/r2/ember src/app/proto/r2-lab/lantern src/app/proto/r2-lab/ember`: passes without warnings.
- Headless Chrome, Metal WebGL, 1440×900, DPR 1, existing localhost:3195. Main bag: **60.2 fps** over seven seconds after warmup, adaptive **light** tier; median 16.7ms, p95 16.8ms. It initially measured 37.3fps before removing the light tier's extra native-transmission scene captures. Full tier retains the richer small-object transmission.
- Lens: **60.2 fps**, **full** tier. Live query change `linen shirt but not white` → `coffee under $30` renders/refracts; pointer follows; reading-word parking works.
- Real cube hover + Html label, canvas click → `onSelect`, keyboard Enter, 0→0.55→1→0 docking, 1024 light tier, 768/390 poster with **zero canvases**, reduced-motion with zero canvases, no horizontal overflow: pass.
- Off-screen clock freezes; secondary unmount/remount returns to a working canvas; forced WebGL context loss replaces canvas with fallback. Simulated 2-core hardware and absent WebGL2 both mount no canvas: pass.
- No page/console errors in these checks. The installed r3f/Three combination emits the upstream `THREE.Clock` deprecation warning; deliberately losing a context additionally emits a disposal-time `WEBGL_lose_context` warning. Neither occurs as a scene error.
- Validation is on lab compositions, not a physical device or the page builder's integrated routes.

## Evidence

Lab: http://localhost:3195/proto/r2-lab/lantern (the “Lens scene” button switches A/B).

- `/tmp/gmshots/r2-lantern-settled.png`
- `/tmp/gmshots/r2-lantern-hover.png`
- `/tmp/gmshots/r2-lantern-mid.png`
- `/tmp/gmshots/r2-lantern-docked.png`
- `/tmp/gmshots/r2-lantern-mobile-poster.png`
- `/tmp/gmshots/r2-lantern-secondary.png`
- `/tmp/gmshots/r2-lantern-secondary-pointer.png`
- `/tmp/gmshots/r2-lantern-lens-query.png`
- `/tmp/gmshots/r2-lantern-qa.json`
- `/tmp/gmshots/r2-secondary-qa.json`

Written after implementation, documentation and verification. Safe for the page builder to replace the CSS stand-in using the README.
