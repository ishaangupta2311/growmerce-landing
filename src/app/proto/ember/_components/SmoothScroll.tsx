"use client";

import { useEffect } from "react";
import { startSmoothScroll } from "@/components/proto/scroll";

/**
 * Lenis on pointer devices only, never with reduced motion; touch keeps
 * native scrolling. Same-page anchors go through Lenis, which honours each
 * target's scroll-margin-top (.anchor), so they land exactly where a native
 * hash jump from another page lands: 72px below the top, clear of the nav.
 */
export default function SmoothScroll() {
  useEffect(() => startSmoothScroll({ lerp: 0.08, anchors: true }), []);
  return null;
}
