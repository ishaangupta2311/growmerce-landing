"use client";

import { useEffect } from "react";
import { startSmoothScroll } from "@/components/proto/scroll";

export { lockScroll } from "@/components/proto/scroll";

/** Lenis on pointer devices only, never with reduced motion; touch keeps native scrolling. */
export default function SmoothScroll() {
  useEffect(() => startSmoothScroll({ lerp: 0.08, anchors: { offset: -72 } }), []);
  return null;
}
