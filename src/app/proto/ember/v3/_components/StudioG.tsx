"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SCULPT_IMG } from "../../../../(site)/_components/assets";
import { href } from "../../../../(site)/_components/data";
import { useMediaQuery, useReducedMotion } from "../../../../(site)/_components/hooks";
import Sculpture from "../../_components/Sculpture";
import v from "../../../../(site)/_components/screen/v3.module.css";

/**
 * The page's one WebGL canvas: the ceramic G and its ribbon, mounted only
 * when this scene is about to come on screen, on a wide screen with motion
 * allowed. Until then, and everywhere else, the rendered still holds the
 * slot. Once mounted it stays; the scene pauses itself off screen.
 */
export default function StudioG() {
  const slot = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const wide = useMediaQuery("(min-width: 1000px)");
  const reduced = useReducedMotion();
  const router = useRouter();
  useEffect(() => {
    const el = slot.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "500px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const live = near && wide && !reduced;
  return (
    <div ref={slot} className={v.gSlot}>
      {live ? (
        <Sculpture
          onSelect={(t) => {
            if (t === "search") router.push(href.growsearch);
          }}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={SCULPT_IMG.src} alt="A cream ceramic Growmerce G wrapped in a vermilion ribbon" className={v.gStill} width={SCULPT_IMG.w} height={SCULPT_IMG.h} loading="lazy" />
      )}
    </div>
  );
}
