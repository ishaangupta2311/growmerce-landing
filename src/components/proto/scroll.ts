"use client";

/**
 * Page scrolling for both prototypes: one Lenis instance, and a lock for
 * modals and menu sheets.
 *
 * The lock goes on <body>, not <html>. The live site's globals.css gives body
 * `overflow-x: hidden`; while <html> is left `visible`, body's overflow is
 * propagated to the viewport and the document keeps scrolling as usual. Put
 * `overflow: hidden` on <html> instead and body stops propagating, becomes a
 * scroll container of its own, and every `position: sticky` header falls back
 * to the top of the document.
 *
 * Lenis scrolls with window.scrollTo, which `overflow: hidden` does not stop,
 * so the lock pauses Lenis as well.
 */

type Lenis = {
  destroy: () => void;
  stop: () => void;
  start: () => void;
  resize: () => void;
  scrollTo: (target: number, options?: { immediate?: boolean; force?: boolean }) => void;
  targetScroll: number;
};

let lenis: Lenis | null = null;
let locks = 0;

/** Start Lenis on pointer devices, unless reduced motion is asked for. Returns a cleanup. */
export function startSmoothScroll(options: Record<string, unknown>): () => void {
  if (!window.matchMedia("(pointer: fine)").matches) return () => {};
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  let cancelled = false;
  import("lenis").then(({ default: Lenis }) => {
    if (cancelled) return;
    // Nested scrollers (a results list, a table) keep their own wheel.
    lenis = new Lenis({ autoRaf: true, allowNestedScroll: true, ...options }) as unknown as Lenis;
    if (locks > 0) lenis.stop();
  });
  /* A client-side navigation to another page must start that page at the
     top. Next scrolls the window there itself, but Lenis keeps its own
     target and carries on easing toward the old position, so the new page
     opened part-way down (or slid up and stopped short). Same-page hash
     changes are left alone: those are anchor jumps. */
  const push = history.pushState;
  history.pushState = function (...args: Parameters<History["pushState"]>) {
    const before = location.pathname;
    push.apply(this, args);
    if (location.pathname !== before && lenis) {
      lenis.scrollTo(0, { immediate: true, force: true });
      requestAnimationFrame(() => lenis?.resize());
    }
  };
  return () => {
    cancelled = true;
    history.pushState = push;
    lenis?.destroy();
    lenis = null;
  };
}

/** Freeze page scrolling; call the returned function to release. Locks nest. */
export function lockScroll(): () => void {
  locks++;
  if (locks === 1) {
    lenis?.stop();
    document.body.style.overflow = "hidden";
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks--;
    if (locks === 0) {
      lenis?.start();
      document.body.style.overflow = "";
    }
  };
}

/** Where the page is heading: Lenis's target while it eases, else where it is. */
export function scrollTarget(): number {
  return lenis ? lenis.targetScroll : window.scrollY;
}

/** Scroll the page to `y`, eased by Lenis when it runs. */
export function scrollPageTo(y: number) {
  if (lenis) lenis.scrollTo(y);
  else window.scrollTo(0, y);
}

/** True while a modal or menu sheet has frozen the page. */
export function isScrollLocked(): boolean {
  return locks > 0;
}
