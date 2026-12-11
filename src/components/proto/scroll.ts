"use client";

/**
 * A page scroll lock for modals and menu sheets.
 *
 * The lock goes on <body>, not <html>. The live site's globals.css gives body
 * `overflow-x: hidden`; while <html> is left `visible`, body's overflow is
 * propagated to the viewport and the document keeps scrolling as usual. Put
 * `overflow: hidden` on <html> instead and body stops propagating, becomes a
 * scroll container of its own, and every `position: sticky` header falls back
 * to the top of the document.
 */

let locks = 0;

/** Freeze page scrolling; call the returned function to release. Locks nest. */
export function lockScroll(): () => void {
  locks++;
  if (locks === 1) document.body.style.overflow = "hidden";
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks--;
    if (locks === 0) document.body.style.overflow = "";
  };
}
