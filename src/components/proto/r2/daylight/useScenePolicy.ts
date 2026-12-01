"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export function useScenePolicy(reducedMotion = false) {
  const root = useRef<HTMLDivElement>(null);
  const [tier, setTier] = useState<"poster" | "light" | "full">("poster");
  const [visible, setVisible] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const [degraded, setDegraded] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let webgl: boolean | undefined;
    const update = () => {
      if (innerWidth < 900 || reducedMotion || motion.matches || (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency < 4)) {
        setTier("poster"); return;
      }
      if (webgl === undefined) {
        const probe = document.createElement("canvas");
        const gl = probe.getContext("webgl2");
        webgl = !!gl;
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
      }
      setTier(webgl ? (innerWidth < 1280 ? "light" : "full") : "poster");
    };
    const visibility = () => setDocumentVisible(document.visibilityState !== "hidden");
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0 });
    observer.observe(node);
    update(); visibility();
    addEventListener("resize", update, { passive: true });
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", visibility);
    return () => { observer.disconnect(); removeEventListener("resize", update); motion.removeEventListener("change", update); document.removeEventListener("visibilitychange", visibility); };
  }, [reducedMotion]);
  const degrade = useCallback(() => setDegraded(true), []);
  const fail = useCallback(() => setFailed(true), []);
  return { root, tier: failed ? "poster" as const : degraded && tier === "full" ? "light" as const : tier, active: visible && documentVisible, degrade, fail };
}
