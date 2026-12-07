"use client";

import { useEffect } from "react";
import { startSmoothScroll } from "@/components/proto/scroll";

/**
 * Lenis, lerp 0.09, on pointer devices only, and never when the visitor has
 * asked for reduced motion. Touch keeps native scrolling.
 */
export default function SmoothScroll() {
  useEffect(() => startSmoothScroll({ lerp: 0.09, anchors: { offset: -88 } }), []);
  return null;
}
