"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ASSETS } from "./assets";
import { TOOL_ICON } from "./icons";
import PosterBag from "./PosterBag";
import { TOOLS } from "./routes";
import s from "./hero.module.css";

/**
 * Scene A as CSS: the glass bag with four tools orbiting it on a dashed
 * ring (26 s), and, as the hero scrolls, spiralling into the bag's mouth
 * where their lit twins appear inside. Reversible. This is the stand-in
 * behind HeroScene until the real refraction scene lands.
 */

const CX = 624;
const CY = 200;
const RX = 430;
const RY = 150;
const TILT = (-9 * Math.PI) / 180;
const PERIOD = 26000;
const BAG = 320;
const MOUTH = { x: 624, y: 112 };
const PHASES = [200, 335, 25, 155].map((d) => (d * Math.PI) / 180);
/* Inside the rendered bag, as fractions of its box. */
const DOCK = [
  { x: 0.33, y: 0.46 },
  { x: 0.67, y: 0.46 },
  { x: 0.33, y: 0.72 },
  { x: 0.67, y: 0.72 },
];

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export default function BagScene({ progress }: { progress: { current: number } }) {
  const root = useRef<HTMLDivElement>(null);
  const tools = useRef<(HTMLAnchorElement | null)[]>([]);
  const docked = useRef<(HTMLSpanElement | null)[]>([]);
  const bag = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    const t0 = performance.now();

    const frame = (now: number) => {
      raf = 0;
      const t = reduced ? 0 : (now - t0) / PERIOD;
      const p = ease(progress.current);
      const vanish = smooth(0.55, 0.88, p);
      for (let i = 0; i < 4; i++) {
        const tool = tools.current[i];
        if (!tool) continue;
        const a = PHASES[i] + t * Math.PI * 2;
        const dx = RX * Math.cos(a);
        const dy = RY * Math.sin(a);
        const ox = CX + dx * Math.cos(TILT) - dy * Math.sin(TILT);
        const oy = CY + dx * Math.sin(TILT) + dy * Math.cos(TILT);
        const depth = (Math.sin(a) + 1) / 2;
        const x = ox + (MOUTH.x - ox) * p;
        const y = oy + (MOUTH.y - oy) * p;
        const sc = (0.84 + 0.16 * depth) * (1 - 0.55 * p);
        tool.style.transform = `translate3d(${(x - 32).toFixed(1)}px, ${(y - 32).toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
        tool.style.zIndex = p > 0.35 || Math.sin(a) > 0 ? "4" : "2";
        tool.style.opacity = (1 - vanish).toFixed(3);
        tool.style.pointerEvents = vanish > 0.6 ? "none" : "";
        const lbl = tool.lastElementChild as HTMLElement | null;
        if (lbl) lbl.style.opacity = (1 - smooth(0.15, 0.5, p)).toFixed(3);
        const twin = docked.current[i];
        if (twin) twin.classList.toggle(s.on, p > 0.62 + i * 0.05);
      }
      if (visible) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(el);
    raf = requestAnimationFrame(frame);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [progress]);

  const pulse = () => {
    const b = bag.current;
    if (!b) return;
    b.classList.remove("is-pulse");
    void b.offsetWidth;
    b.classList.add("is-pulse");
  };

  return (
    <div ref={root} className="absolute inset-0">
      <svg className={s.orbit} viewBox="0 0 980 330" aria-hidden>
        <ellipse cx="490" cy="165" rx={RX} ry={RY} />
      </svg>
      <div className={s.bagPos}>
        <PulsingBag ref={bag}>
          {TOOLS.map((t, i) => {
            const Icon = TOOL_ICON[t.key];
            return (
              <span
                key={t.key}
                ref={(n) => {
                  docked.current[i] = n;
                }}
                className={s.docked}
                style={{ left: `${DOCK[i].x * 100}%`, top: `${DOCK[i].y * 100}%`, transitionDelay: `${i * 90}ms` }}
                aria-hidden
              >
                {ASSETS.icons ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={ASSETS.icons[t.key]} alt="" />
                ) : (
                  <Icon />
                )}
              </span>
            );
          })}
        </PulsingBag>
      </div>

      <div className={s.ring}>
        {TOOLS.map((t, i) => {
          const Icon = TOOL_ICON[t.key];
          return (
            <Link
              key={t.key}
              href={t.href}
              ref={(n) => {
                tools.current[i] = n;
              }}
              className={`${s.tool} ${t.status === "live" ? s.live : s.soon}`}
              aria-label={`${t.name}, ${t.status === "live" ? "live" : "coming soon"}`}
              onMouseEnter={pulse}
              onFocus={pulse}
            >
              <span className={`${s.toolTile} ${ASSETS.icons ? s.toolImg : ""}`}>
                {ASSETS.icons ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={ASSETS.icons[t.key]} alt="" draggable={false} />
                ) : (
                  <Icon />
                )}
              </span>
              <span className={s.lbl} aria-hidden>
                {t.name} · {t.status}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function PulsingBag({ ref, children }: { ref: React.Ref<HTMLDivElement>; children: React.ReactNode }) {
  return (
    <PosterBag ref={ref} width={BAG} onAnimationEnd={(e) => (e.currentTarget as HTMLElement).classList.remove("is-pulse")}>
      {children}
    </PosterBag>
  );
}
