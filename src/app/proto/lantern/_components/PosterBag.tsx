import type { ComponentProps, ReactNode } from "react";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import { ASSETS } from "./assets";
import GlassBag from "./GlassBag";
import s from "./bag.module.css";

/**
 * The glass bag as Sol rendered it (L-02) with the G composited inside: a
 * glow behind the mark and the bag's own highlights screened back over it so
 * the mark reads as behind glass. Reads --ln-yaw, --ln-pitch and --ln-light
 * like the CSS bag; falls back to it when the render is missing.
 */
export default function PosterBag({ width = 300, idle = true, className = "", children, ...rest }: { width?: number; idle?: boolean; children?: ReactNode } & ComponentProps<"div">) {
  if (!ASSETS.bag) return <GlassBag scale={width / 262} idle={idle} className={className} {...rest}>{children}</GlassBag>;
  return (
    <div className={`${s.poster} ${className}`} style={{ width, height: width }} {...rest}>
      <div className={s.yawP}>
        <div className={idle ? s.float : undefined}>
          <span className={s.pGlow} aria-hidden />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ASSETS.bag} alt="" className={s.pImg} draggable={false} />
          <GrowmerceMark className={s.pMark} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ASSETS.bag} alt="" className={s.pSheen} draggable={false} aria-hidden />
          {children ? <div className={s.pInside}>{children}</div> : null}
        </div>
      </div>
      <span className={s.pFloor} aria-hidden />
    </div>
  );
}
