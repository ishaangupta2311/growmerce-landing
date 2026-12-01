"use client";
import { Component, useCallback, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useScenePolicy } from "./useScenePolicy";
import type { SilkProps } from "./types";
import styles from "./silk.module.css";

const SilkScene = dynamic(() => import("./SilkScene"), { ssr: false });
class CanvasBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function DaylightSilk(props: SilkProps) {
  const { root, tier, active, degrade, fail } = useScenePolicy(props.reducedMotion);
  const live = tier !== "poster";
  const [display, setDisplay] = useState({ live, ready: false });
  if (display.live !== live) setDisplay({ live, ready: false });
  const ready = display.live === live && display.ready;
  const onReady = props.onReady;
  const markReady = useCallback(() => { setDisplay(s => ({ ...s, ready: true })); onReady?.(); }, [onReady]);
  return <div ref={root} className={`${styles.root} ${props.className ?? ""}`} aria-hidden="true" data-daylight-silk data-tier={tier} data-active={active} data-reduced-motion={props.reducedMotion || undefined} data-ready={ready && tier !== "poster"}>
    <div className={styles.poster} style={{ opacity: ready && tier !== "poster" ? 0 : 1, backgroundImage: props.poster ? `url("${props.poster}")` : undefined }} />
    {tier !== "poster" && <CanvasBoundary onFailure={fail}><SilkScene {...props} active={active} tier={tier} onReady={markReady} onDecline={degrade} onFailure={fail} /></CanvasBoundary>}
  </div>;
}
export type { SilkProps } from "./types";
