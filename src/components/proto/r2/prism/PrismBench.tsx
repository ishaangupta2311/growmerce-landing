"use client";
import { Component, useCallback, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useScenePolicy } from "./useScenePolicy";
import { STAGES, TOOLS, type PrismBenchProps } from "./types";
import styles from "./prism.module.css";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
class CanvasBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function PrismBench(props: PrismBenchProps) {
  const { root, tier, active, fail, degrade } = useScenePolicy(props.reducedMotion);
  const live = tier !== "poster";
  const [display, setDisplay] = useState({ live, ready: false });
  if (display.live !== live) setDisplay({ live, ready: false });
  const ready = display.live === live && display.ready;
  const onReady = props.onReady;
  const markReady = useCallback(() => { setDisplay(s => ({ ...s, ready: true })); onReady?.(); }, [onReady]);
  return <div ref={root} className={`${styles.root} ${props.className ?? ""}`} data-prism-bench data-tier={tier} data-active={active} data-reduced-motion={props.reducedMotion || undefined} data-ready={ready && live}>
    <div className={styles.poster} aria-hidden="true" style={{ opacity: ready && live ? 0 : 1, backgroundImage: props.poster ? `url("${props.poster}")` : undefined }} />
    {tier !== "poster" && <CanvasBoundary onFailure={fail}><Scene {...props} active={active} tier={tier} onReady={markReady} onDecline={degrade} onFailure={fail} /></CanvasBoundary>}
    <div className={styles.stageLabels} aria-label={props.mode === "analytics" ? "From your searches on this page" : "Search funnel stages"}>
      {STAGES.map((label, i) => <span key={label}>{label}{props.mode === "analytics" && <strong>{props.counts?.[i] ?? 0}</strong>}</span>)}
      {props.mode === "analytics" && !!props.emptySearches && <span>No exact match<strong>{props.emptySearches}</strong></span>}
    </div>
    {props.mode !== "analytics" && <div className={styles.tools} aria-label="Explore the tools">{TOOLS.map(tool => props.onSelect ? <button key={tool.id} type="button" onClick={() => props.onSelect?.(tool.id)}>{tool.label}</button> : <span key={tool.id}>{tool.label}</span>)}</div>}
  </div>;
}
export type { PrismBenchProps, FunnelValues, PrismTool } from "./types";
