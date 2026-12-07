"use client";

import { useEffect, useRef, useState } from "react";
import type { Corners } from "./assets";
import { homography } from "./homography";
import s from "../prism.module.css";
import Img from "./Img";
import PhoneScreen from "./PhoneScreen";

/* The top 84% of P-06 holds the handset; the rest is the hand, which can
   run off the bottom edge the way it runs off the photo's. */
const PHONE_SPAN = 0.84;

/**
 * Sol's hand-and-phone photograph (P-06) with the live screen composited
 * onto its blank display: the 390×844 UI is projected onto the measured
 * screen corners, clipped by the screen's own rounded rectangle.
 *
 * The photo is sized so the whole handset is always on the stage: it fits
 * the handset's share of the image to the stage height and never grows
 * wider than the stage, pinned to the top. Horizontally it sits where
 * `--hand-x` says (1 = right edge, 0.5 = centred), set by the breakpoint.
 */
export default function HandShot({ src, corners, active }: { src: string; corners: Corners; active: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const [matrix, setMatrix] = useState("");

  useEffect(() => {
    const el = wrap.current;
    const im = img.current;
    if (!el || !im) return;
    const compute = () => {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      const iw = im.naturalWidth;
      const ih = im.naturalHeight;
      if (!iw || !ih || !cw || !ch) return;
      const scale = Math.min(cw / iw, ch / (ih * PHONE_SPAN));
      const w = iw * scale;
      const h = ih * scale;
      const x = parseFloat(getComputedStyle(el).getPropertyValue("--hand-x")) || 1;
      const ox = (cw - w) * x;
      const oy = 0;
      im.style.width = `${w}px`;
      im.style.height = `${h}px`;
      im.style.left = `${ox}px`;
      im.style.top = `${oy}px`;
      const pts = corners.map(([fx, fy]) => [ox + fx * w, oy + fy * h] as [number, number]);
      setMatrix(homography(390, 844, pts as [typeof pts[0], typeof pts[0], typeof pts[0], typeof pts[0]]));
    };
    if (im.complete) compute();
    im.addEventListener("load", compute);
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => {
      im.removeEventListener("load", compute);
      ro.disconnect();
    };
  }, [corners]);

  return (
    <div ref={wrap} className={s.handShot}>
      <Img ref={img} src={src} alt="A hand holding a phone running Growsearch" />
      <div className={s.handUi} style={{ transform: matrix, visibility: matrix ? "visible" : "hidden" }}>
        <PhoneScreen active={active} />
      </div>
    </div>
  );
}
