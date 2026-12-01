"use client";

import type { CSSProperties, ReactNode } from "react";
import { D08 } from "./assets";
import PhoneComposite from "./PhoneComposite";
import PhoneFrame from "./PhoneFrame";

/**
 * A bare phone showing a 390×844 screen: the D-08 photograph with the screen
 * projected onto it once the asset exists, the drawn frame until then. One
 * switch, so the swap touches nothing else.
 */
export default function Phone({ children, className, style, priority }: { children: ReactNode; className?: string; style?: CSSProperties; priority?: boolean }) {
  if (D08.ready)
    return (
      <PhoneComposite asset={D08} className={className} style={style} glow={false} priority={priority} sizes="(max-width: 767px) 70vw, 320px">
        {children}
      </PhoneComposite>
    );
  return (
    <PhoneFrame className={className} style={style}>
      {children}
    </PhoneFrame>
  );
}
