"use client";

import dynamic from "next/dynamic";
import type { Tool } from "@/components/proto/r2/ember/EmberScene";
import { SCULPT_IMG } from "../../../(site)/_components/assets";
import s from "../../../(site)/_components/ember.module.css";

/**
 * The one place the hero's 3D is mounted: Astra's scene A, the ceramic G
 * and the printed ribbon (src/components/proto/r2/ember, READY.md). The
 * hero mounts it only on the placed poster (≥ 1000px) with motion allowed;
 * the scene still does its own tiering (WebGL2, cores, performance) and
 * falls back to the rendered poster, so the page never asks about WebGL.
 *
 * While its chunk loads, the same poster holds the slot, placed exactly
 * where the scene's own poster appears, so nothing jumps.
 */
const EmberScene = dynamic(() => import("@/components/proto/r2/ember/EmberScene"), {
  ssr: false,
  // eslint-disable-next-line @next/next/no-img-element
  loading: () => <img src={SCULPT_IMG.src} alt="" className={s.sceneLoading} width={SCULPT_IMG.w} height={SCULPT_IMG.h} />,
});

export type SculptTool = "search" | "assistant" | "analytics" | "voice";

/* The page's tool keys against the scene's ids (lantern/types.ts). */
const TO_SCENE: Record<SculptTool, Tool> = { search: "growsearch", assistant: "assistant", analytics: "analytics", voice: "voice" };
const FROM_SCENE: Record<Tool, SculptTool> = { growsearch: "search", assistant: "assistant", analytics: "analytics", voice: "voice" };

export default function Sculpture({
  progress,
  tool = "search",
  pressKey = 0,
  onSelect,
  className = "",
}: {
  progress?: { current: number };
  tool?: SculptTool;
  /** Counts every glass-button press, so pressing the active tool again re-targets the ribbon after idle drift (selectionKey). */
  pressKey?: number;
  /** A ribbon click (or its keyboard twin) chose a tool. */
  onSelect?: (tool: SculptTool) => void;
  className?: string;
}) {
  return <EmberScene scrollProgress={progress} selectedTool={TO_SCENE[tool]} selectionKey={pressKey} onSelect={(t) => onSelect?.(FROM_SCENE[t])} className={`${s.scene} ${className}`} />;
}
