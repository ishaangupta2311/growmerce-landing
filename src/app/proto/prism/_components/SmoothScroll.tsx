"use client";

import { useEffect } from "react";
import { startSmoothScroll } from "@/components/proto/scroll";

/**
 * Lenis on pointer devices only, never with reduced motion; touch keeps
 * native scrolling. Anchor targets carry `scroll-margin-top` (so a hash
 * arriving from another page clears the floating nav too), and Lenis 1.3
 * honours it, so no extra offset here or the nav height is counted twice.
 */
export default function SmoothScroll() {
  useEffect(() => startSmoothScroll({ lerp: 0.08, anchors: true }), []);
  return null;
}
