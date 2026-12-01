import type { ComponentProps, ReactNode } from "react";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import s from "./bag.module.css";

/**
 * The CSS glass bag (262×324 at scale 1). `children` render inside the
 * body, above the G, for the docked tools. Pointer yaw and the inner
 * light come from CSS variables on an ancestor.
 */
export default function GlassBag({ scale = 1, idle = true, className = "", children, ...rest }: { scale?: number; idle?: boolean; children?: ReactNode } & ComponentProps<"div">) {
  return (
    <div className={`${s.frame} ${className}`} style={{ "--bs": scale } as React.CSSProperties} {...rest}>
      <div className={s.scale}>
        <div className={s.yaw}>
          <div className={idle ? s.float : undefined}>
            <div className={idle ? s.idle : undefined}>
              <div className={s.handle} />
              <div className={s.body}>
                <span className={s.seam} />
                <span className={s.innerAurora} />
                <span className={s.halo} />
                <span className={s.sheen} />
                <span className={s.caustic} />
                <GrowmerceMark className={s.gmark} />
                {children ? <div className={s.inside}>{children}</div> : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
