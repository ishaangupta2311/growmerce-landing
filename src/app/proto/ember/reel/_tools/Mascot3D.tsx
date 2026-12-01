"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PlushMascotProps } from "@/components/proto/reel/mascot3d";
import { useReducedMotion } from "../../_components/hooks";
import t from "./tools.module.css";

const PlushMascot = dynamic(() => import("@/components/proto/reel/mascot3d"), { ssr: false });

/* The still below is the fallback, so the 3D component's own one is left empty. */
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

type Props = Pick<PlushMascotProps, "expression" | "action" | "actionKey" | "turn" | "lookAtPointer"> & {
  /** The plush photo that holds the place: while the 3D toy loads, with reduced motion, and without WebGL. */
  still: string;
  /** The still's pixel size. The kit's poses are 900 × 900. */
  size?: [number, number];
  alt: string;
  /** Sizes and places the box, exactly as it did the photo. */
  className?: string;
  /** Wave once as soon as the toy is on screen. */
  greet?: boolean;
  /** False keeps the still up and the 3D toy unmounted. */
  on?: boolean;
  eager?: boolean;
  /** Mirror the still (the kit's pointing pose points left). */
  flip?: boolean;
};

/**
 * The page's hero plush, live. The box is the old photo's box and the photo
 * still fills it, so nothing moves while the 3D toy loads; the toy then fades
 * in over it, standing where the photo stood. With reduced motion the 3D toy
 * is never loaded and the photo stays. At most one of these per page: it is
 * the page's one WebGL canvas.
 *
 * Where the toy stands inside the box is set by three CSS variables on the
 * box (`--m3d-x`, `--m3d-y`, `--m3d-w`, as percentages of the box); the
 * defaults line it up with the kit's square poses.
 */
export default function Mascot3D({ still, size = [900, 900], alt, className = "", greet = false, on = true, eager = false, flip = false, expression, action = "idle", actionKey, turn, lookAtPointer }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [greeted, setGreeted] = useState(false);
  const live = on && !reduced;
  const shown = live && ready;

  /* A lost WebGL context (it does not bubble, so it is caught on the way down) brings the photo back. */
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const lost = () => setReady(false);
    el.addEventListener("webglcontextlost", lost, true);
    return () => el.removeEventListener("webglcontextlost", lost, true);
  }, []);

  /* An unmounted toy has to earn the photo's place again. */
  useEffect(() => {
    if (!live) return;
    return () => setReady(false);
  }, [live]);

  const onReady = useCallback(() => setReady(true), []);
  const onActionEnd = useCallback(() => setGreeted(true), []);
  /* Gestures wait for the toy to be on screen, so a wave is never played to nobody. */
  const act = !shown ? "idle" : greet && !greeted ? "wave" : action;

  return (
    <div ref={box} className={`${t.m3d} ${className}`} role={alt ? "img" : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} data-3d={shown ? "" : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={t.m3dStill} src={still} alt="" width={size[0]} height={size[1]} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} data-flip={flip ? "" : undefined} />
      {live ? (
        <PlushMascot className={t.m3dToy} label="" fallbackSrc={BLANK} expression={expression} action={act} actionKey={actionKey} turn={turn} lookAtPointer={lookAtPointer} onReady={onReady} onActionEnd={onActionEnd} />
      ) : null}
    </div>
  );
}
