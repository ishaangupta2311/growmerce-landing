"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { STAGES, TOOLS, funnelFills, type PrismBenchProps, type PrismTool } from "@/components/proto/r2/prism/types";
import s from "../prism.module.css";
import { BubbleIcon, LensIcon, WaveIcon } from "./icons";
import Img from "./Img";

/**
 * The mock's CSS glass, drawn at 620×580 and scaled to its box, with the
 * same props as the real scene: fills pour on first view, cubes bob, hover
 * lifts a cylinder and shows its label, clicking a cube selects the tool,
 * and `scrollProgress` brings the cubes down onto the dish rim.
 */

const SHELL = [300, 246, 176, 122];
const LEFT = [86, 196, 306, 416];

type CubeSpec = { id: PrismTool; x: number; y: number; r: number; dx: number; dy: number; bob: string; Icon: typeof LensIcon };
const CUBES: CubeSpec[] = [
  { id: "growsearch", x: 2, y: -16, r: -8, dx: 118, dy: 424, bob: "7.4s", Icon: LensIcon },
  { id: "assistant", x: 400, y: 0, r: 10, dx: -136, dy: 408, bob: "8.6s", Icon: BubbleIcon },
  { id: "voice", x: 520, y: 150, r: -6, dx: -112, dy: 258, bob: "9.3s", Icon: WaveIcon },
];

const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);

export default function BenchStandIn(props: PrismBenchProps) {
  const { mode = "hero", counts, emptySearches = 0, scrollProgress, onSelect, poster, reducedMotion, className } = props;
  const box = useRef<HTMLDivElement>(null);
  const [poured, setPoured] = useState(!!reducedMotion);
  const [narrow, setNarrow] = useState(false);
  const fills = funnelFills(props);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => el.style.setProperty("--s", String(e.contentRect.width / 620)));
    ro.observe(el);

    const mq = window.matchMedia("(max-width: 899px)");
    const onMq = () => setNarrow(mq.matches);
    onMq();
    mq.addEventListener("change", onMq);

    let active = false;
    let raf = 0;
    let last = -1;
    const tick = () => {
      if (!active) return;
      const p = easeOut(Math.max(0, Math.min(1, scrollProgress?.current ?? 0)));
      if (Math.abs(p - last) > 0.001) {
        el.style.setProperty("--p", p.toFixed(3));
        last = p;
      }
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        active = e.isIntersecting;
        cancelAnimationFrame(raf);
        if (active) {
          setPoured(true);
          raf = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
      mq.removeEventListener("change", onMq);
      cancelAnimationFrame(raf);
    };
  }, [scrollProgress]);

  /* Under 900px the real scene never mounts: the poster carries the bench,
     with the four stage labels under it. Until the poster exists, the CSS
     bench scales down instead. */
  if (narrow && poster) {
    return (
      <div className={className}>
        <Img src={poster} alt="Glass dish with four cylinders of violet liquid and three glass cubes" style={{ width: "100%" }} />
        <div className={s.benchLabels}>
          {STAGES.map((l, i) => (
            <span key={l} className={s.mono} style={{ color: "var(--mauve)" }}>
              {l}
              {mode === "analytics" ? ` · ${counts?.[i] ?? 0}` : ""}
            </span>
          ))}
        </div>
      </div>
    );
  }

  const label = (i: number) => (mode === "analytics" ? `${STAGES[i]} · ${counts?.[i] ?? 0}` : `${STAGES[i]} · stage ${i + 1} of 4`);

  return (
    <div ref={box} className={`${s.benchBox} ${className ?? ""}`} data-mode={mode}>
      <div className={s.lab}>
        <div className={s.labGlow} />
        <div className={s.dish} />
        {STAGES.map((stage, i) => (
          <div key={stage} className={s.cyl} style={{ left: LEFT[i], height: SHELL[i] }} tabIndex={0} aria-label={label(i)}>
            <span className={s.cylLabel} aria-hidden>
              {stage}
              {mode === "analytics" ? <strong>{counts?.[i] ?? 0}</strong> : null}
            </span>
            <div className={s.liq} style={{ height: poured ? `${Math.round(fills[i] * 100)}%` : 0, transitionDelay: `${i * 120}ms` }} />
            <span className={s.cylTip} aria-hidden>
              {label(i)}
            </span>
          </div>
        ))}
        {mode === "analytics" ? (
          <div className={`${s.cyl} ${s.cylThin}`} style={{ left: 516, height: 96 }} tabIndex={0} aria-label={`No exact match · ${emptySearches}`}>
            <span className={s.cylLabel} aria-hidden>
              No match
              <strong>{emptySearches}</strong>
            </span>
            <div className={`${s.liq} ${s.liqThin} ${emptySearches ? s.liqWarm : ""}`} style={{ height: poured && emptySearches ? "72%" : "5%" }} />
            <span className={s.cylTip} aria-hidden>
              Nothing stocked · {emptySearches}
            </span>
          </div>
        ) : null}
        {mode === "hero"
          ? CUBES.map((c) => {
              const tool = TOOLS.find((t) => t.id === c.id)!;
              const live = c.id === "growsearch";
              return (
                <div key={c.id} className={s.cubeSlot} style={{ left: c.x, top: c.y, "--dx": `${c.dx}px`, "--dy": `${c.dy}px` } as CSSProperties}>
                  <button
                    type="button"
                    className={`${s.cube} ${live ? "" : s.cubeDim}`}
                    style={{ "--r": `${c.r}deg`, "--bob": c.bob } as CSSProperties}
                    onClick={() => onSelect?.(c.id)}
                    aria-label={tool.label}
                  >
                    <c.Icon />
                    {live ? <span className={s.cubeLive}>Live</span> : null}
                    <span className={s.cubeLabel}>{live ? "Growsearch" : tool.label}</span>
                  </button>
                </div>
              );
            })
          : null}
        <div className={s.pebble} style={{ left: -10, top: 330, width: 56, height: 56 }} />
        <div className={s.pebble} style={{ left: 560, top: 460, width: 34, height: 34, animationDelay: "-4s" }} />
      </div>
    </div>
  );
}
