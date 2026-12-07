"use client";

import { Component, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { LabTierContext } from "./LabTierContext";
import type { SceneProps, SceneRuntime, Tool } from "./types";
import { TOOLS } from "./types";
import styles from "./scene.module.css";

class Boundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** Shared lifecycle; no WebGL imports, so mobile never downloads the scene chunk. */
export default function SceneShell({ children, tone, label, controls = true, variant = "hero", ...props }: SceneProps & {
  tone: "lantern" | "ember";
  label: string;
  controls?: boolean;
  variant?: "hero" | "lens" | "wordmark";
  children: (runtime: SceneRuntime) => ReactNode;
}) {
  const wrapper = useRef<HTMLDivElement>(null);
  const labTier = useContext(LabTierContext);
  const [device, setDevice] = useState({ checked: false, eligible: false, light: false, reduced: false });
  const [visible, setVisible] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [degraded, setDegraded] = useState(false);
  const [selected, setSelected] = useState<Tool | null>(null);
  const [badPoster, setBadPoster] = useState<string | null>(null);
  const markReady = useCallback(() => setReady(true), []);
  const fail = useCallback(() => { setFailed(true); setReady(false); }, []);
  const decline = useCallback(() => setDegraded(true), []);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let webgl: boolean | undefined;
    const update = () => {
      const reduced = media.matches || props.reducedMotion === true;
      const eligible = innerWidth >= 900 && !reduced && (!navigator.hardwareConcurrency || navigator.hardwareConcurrency >= 4);
      if (!eligible) setReady(false);
      if (eligible && webgl === undefined) {
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("webgl2");
        webgl = !!context;
        context?.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.remove();
      }
      setDevice({ checked: true, eligible: eligible && !!webgl, light: innerWidth < 1280, reduced });
    };
    const visibility = () => setDocumentVisible(document.visibilityState !== "hidden");
    const frame = requestAnimationFrame(() => { update(); visibility(); });
    addEventListener("resize", update, { passive: true });
    media.addEventListener("change", update);
    document.addEventListener("visibilitychange", visibility);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0 });
    if (wrapper.current) observer.observe(wrapper.current);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener("resize", update);
      media.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [props.reducedMotion]);

  const mount = device.checked && device.eligible && !failed;
  const active = visible && documentVisible;
  const rendered = mount && ready;
  const light = labTier === "light" || device.light || (labTier !== "full" && degraded);
  const select = (tool: Tool) => { setSelected(tool); props.onSelect?.(tool); };
  return <div ref={wrapper} className={`${styles.shell} ${styles[tone]} ${props.className ?? ""}`}
    data-r2-scene={tone} data-scene-variant={variant} data-renderer={rendered ? "webgl" : "poster"}
    data-tier={mount ? light ? "light" : "full" : "poster"}
    data-active={active} data-reduced={device.reduced} role="group" aria-label={label}>
    <div className={styles.poster} aria-hidden="true" data-hidden={rendered}>
      {props.poster && badPoster !== props.poster ?
        <div className={styles.posterArt}>
          {/* Static poster should paint without waiting for image optimization. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={props.poster} alt="" fetchPriority="high" onError={() => setBadPoster(props.poster!)} />
          {tone === "lantern" && props.poster.includes("/L-02.") && <span className={styles.imageMark} />}
        </div> :
        <div className={styles.standin}><span className={styles.posterMark} /></div>}
      {tone === "ember" && variant === "hero" && <div className={styles.marquee}><span>GROWSEARCH · LIVE · ASSISTANT · SOON · ANALYTICS · SOON · VOICE · SOON · GROWSEARCH · LIVE · ASSISTANT · SOON · ANALYTICS · SOON · VOICE · SOON · </span></div>}
    </div>
    {mount && <Boundary onFailure={fail}>
      <div className={styles.canvas} aria-hidden="true" data-ready={ready}>
        {children({ active, light, onReady: markReady, onFailure: fail, onDecline: decline })}
      </div>
    </Boundary>}
    {controls && <div className={styles.twins} role="group" aria-label="Explore the tools">
      {TOOLS.map(tool => <button type="button" key={tool.id} data-tool={tool.id}
        aria-pressed={selected === tool.id} onClick={() => select(tool.id)}>
        {tool.label}<span>{tool.status}</span>
      </button>)}
    </div>}
  </div>;
}
