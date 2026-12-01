"use client";

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping, SRGBColorSpace } from "three";
import Scene from "./Scene";
import FlatWall from "./FlatWall";
import type { WallProps } from "./types";
import styles from "./wall.module.css";

class CanvasBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

/** Fill a positioned wrapper with an explicit height. No page layout or search UI is owned here. */
export default function ProductWall(props: WallProps) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [documentVisible, setDocumentVisible] = useState(true);
  const [fallback, setFallback] = useState(false);
  const [narrowWrapper, setNarrowWrapper] = useState(false);
  const [deviceChecked, setDeviceChecked] = useState(false);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const didReady = useRef(false);
  const onReady = props.onReady;
  const markReady = useCallback(() => {
    if (!didReady.current) { didReady.current = true; onReady?.(); }
  }, [onReady]);
  const fail = useCallback(() => setFallback(true), []);

  useEffect(() => {
    const node = wrapper.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0 });
    observer.observe(node);
    const resize = new ResizeObserver(([entry]) => setNarrowWrapper(entry.contentRect.width <= 600));
    resize.observe(node);
    const visibility = () => setDocumentVisible(document.visibilityState !== "hidden");
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setSystemReducedMotion(media.matches);
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const weak = (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4) || (memory !== undefined && memory <= 4);
    const narrow = window.matchMedia("(max-width: 600px)");
    const capability = () => setFallback(weak || narrow.matches);
    // Browser capabilities are resolved before mounting a WebGL context.
    const frame = requestAnimationFrame(() => { capability(); setDeviceChecked(true); preference(); visibility(); });
    document.addEventListener("visibilitychange", visibility);
    media.addEventListener("change", preference);
    narrow.addEventListener("change", capability);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); resize.disconnect(); document.removeEventListener("visibilitychange", visibility); media.removeEventListener("change", preference); narrow.removeEventListener("change", capability); };
  }, [props.variant]);

  const reducedMotion = props.reducedMotion ?? systemReducedMotion;
  const active = visible && documentVisible;
  const useFallback = fallback || narrowWrapper;
  const flat = <FlatWall {...props} reducedMotion={reducedMotion} onReady={markReady} active={active} />;
  return (
    <div ref={wrapper} className={`${styles.wall}${props.className ? ` ${props.className}` : ""}`} data-product-wall={props.variant}
      data-renderer={useFallback ? "2d" : "webgl"} data-active={active}>
      {deviceChecked && (useFallback ? flat : <CanvasBoundary fallback={flat}>
        <Canvas frameloop={active ? "always" : "never"} dpr={props.variant === "bays" ? [1, 1.5] : [1, 1.75]}
          shadows={props.variant === "hero"}
          camera={{ fov: 30, near: 0.1, far: 50, position: props.variant === "hero" ? [0.8, 0.4, 10.2] : [0, 0.3, 8.5] }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: ACESFilmicToneMapping, outputColorSpace: SRGBColorSpace }}
          onCreated={({ gl }) => { gl.setClearColor(0x0e0f11, 0); gl.toneMappingExposure = 1.05; }} fallback={flat}>
          <Scene key={props.variant} {...props} reducedMotion={reducedMotion} active={active} onFrame={markReady} onFailure={fail} />
        </Canvas>
      </CanvasBoundary>)}
    </div>
  );
}
