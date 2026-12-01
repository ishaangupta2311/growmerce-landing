"use client";

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import type { PlushMascotProps } from "./types";
import styles from "./mascot.module.css";

/* three.js only downloads when the 3D toy will really be shown. */
const PlushCanvas = dynamic(() => import("./PlushCanvas"), { ssr: false });

class Boundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!context;
  } catch { return false; }
}

/** Growmerce's plush shop mascot, in real-time 3D.
    Falls back to a still image with reduced motion or without WebGL. */
export default function PlushMascot({
  expression = "neutral", action = "idle", actionKey = 0, lookAtPointer = true, turn = -0.42,
  className, fallbackSrc = "/r2/reel/plush/p-front.webp", label = "Growmerce's mascot: a little white plush shop wearing a headset",
  onActionEnd, onReady,
}: PlushMascotProps) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"checking" | "webgl" | "still">("checking");
  const [light, setLight] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const fail = useCallback(() => { setMode("still"); setReady(false); }, []);
  const markReady = useCallback(() => { setReady(true); onReady?.(); }, [onReady]);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let webgl: boolean | undefined;
    const update = () => {
      if (media.matches) { setMode("still"); setReady(false); return; }
      webgl ??= hasWebGL();
      setMode(webgl ? "webgl" : "still");
      setLight(Math.min(innerWidth, innerHeight) < 700 || (navigator.hardwareConcurrency ?? 8) < 6);
    };
    const visibility = () => setTabVisible(document.visibilityState !== "hidden");
    const frame = requestAnimationFrame(() => { update(); visibility(); });
    media.addEventListener("change", update);
    document.addEventListener("visibilitychange", visibility);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "80px" });
    if (wrapper.current) observer.observe(wrapper.current);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      media.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  const decorative = label === "";
  return <div ref={wrapper} className={`${styles.shell} ${className ?? ""}`}
    role={decorative ? undefined : "img"} aria-label={decorative ? undefined : label} aria-hidden={decorative || undefined}
    data-plush-mascot data-renderer={mode === "webgl" && ready ? "webgl" : mode === "still" ? "still" : "loading"}>
    {mode === "still" &&
      // A plain img: the still should paint without waiting on image optimisation.
      // eslint-disable-next-line @next/next/no-img-element
      <img className={styles.fallback} src={fallbackSrc} alt="" draggable={false} />}
    {mode === "webgl" && <Boundary onFailure={fail}>
      <div className={styles.canvas} data-ready={ready} aria-hidden="true">
        <PlushCanvas expression={expression} action={action} actionKey={actionKey} lookAtPointer={lookAtPointer} turn={turn}
          active={visible && tabVisible} light={light} onReady={markReady} onFailure={fail} onActionEnd={onActionEnd} />
      </div>
    </Boundary>}
  </div>;
}
