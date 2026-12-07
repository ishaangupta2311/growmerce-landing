"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { PhoneAsset } from "./assets";
import { homography, scaleCorners } from "./homography";
import styles from "../phone.module.css";

/**
 * A photographed phone with the live UI projected onto its glass (round2.md
 * §0.6). The screen is a normal 390×844 DOM element at the image's top-left,
 * carried onto the measured corners by a matrix3d, recomputed on resize.
 */
export default function PhoneComposite({
  asset,
  children,
  className = "",
  style,
  priority,
  sizes = "(max-width: 767px) 90vw, 560px",
  glow = true,
}: {
  asset: PhoneAsset;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  priority?: boolean;
  sizes?: string;
  glow?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [matrix, setMatrix] = useState<string>("scale(0)");
  const [centre, setCentre] = useState<[number, number]>([50, 50]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const compute = () => {
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      const px = scaleCorners(asset.corners, r.width, r.height);
      setMatrix(homography(asset.screen[0], asset.screen[1], px));
      const cx = (asset.corners[0][0] + asset.corners[1][0] + asset.corners[2][0] + asset.corners[3][0]) / 4;
      const cy = (asset.corners[0][1] + asset.corners[1][1] + asset.corners[2][1] + asset.corners[3][1]) / 4;
      setCentre([cx * 100, cy * 100]);
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, [asset]);

  return (
    <div ref={box} className={`${styles.composite} ${className}`} style={{ ...style, aspectRatio: `${asset.width} / ${asset.height}` }}>
      {glow ? <div className={styles.compGlow} style={{ left: `${centre[0]}%`, top: `${centre[1] + 22}%` }} aria-hidden /> : null}
      <Image src={asset.src} alt={asset.alt} width={asset.width} height={asset.height} sizes={sizes} priority={priority} draggable={false} />
      <div className={styles.compScreen} style={{ transform: matrix, width: asset.screen[0], height: asset.screen[1] }}>
        {children}
      </div>
    </div>
  );
}
