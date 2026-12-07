"use client";

import { useEffect, useRef, useState } from "react";
import Storefront, { type Step, type StorefrontHandle } from "./Storefront";
import Reveal from "./Reveal";
import { useInView, useMediaQuery, useMounted } from "./motion";
import styles from "../shopfront.module.css";

/**
 * S3. Three shopper moments. On wide screens the text scrolls past a sticky
 * compact storefront that replays each step's query as the step arrives; the
 * visitor can type into it at any time, which pauses the script until the
 * next step. On phones each step has its own panel that plays once in view.
 */

type Moment = { n: string; eyebrow: string; title: string; body: string; query: string; script: Step[] };

const MOMENTS: Moment[] = [
  {
    n: "01",
    eyebrow: "Plain language",
    title: "Say it how you'd say it.",
    body: "Price, colour, “not white”, “for a rainy commute”: Growsearch reads the whole sentence, not the keywords in it.",
    query: "something warm for a rainy commute",
    script: [{ kind: "run", q: "something warm for a rainy commute" }],
  },
  {
    n: "02",
    eyebrow: "Never a dead end",
    title: "Never a dead end.",
    body: "Typos get fixed. Things you don't stock get the nearest real product. Every miss is logged for you.",
    query: "kava drinks",
    script: [{ kind: "run", q: "kava drinks" }, { kind: "wait", ms: 4200 }, { kind: "run", q: "linnen shrit" }],
  },
  {
    n: "03",
    eyebrow: "Narrow by talking",
    title: "Narrow by talking.",
    body: "“Only under $20” refines the results in place. Add to cart without leaving the bar.",
    query: "skincare → only under $20",
    script: [
      { kind: "run", q: "skincare" },
      { kind: "wait", ms: 3000 },
      { kind: "follow", t: "only under $20" },
      { kind: "wait", ms: 2200 },
      { kind: "add", id: "spf-50-fluid" },
    ],
  },
];

export default function Moments() {
  const wide = useMediaQuery("(min-width: 1280px)");
  const mounted = useMounted();
  return (
    <section className={`wrap section ${styles.moments}`}>
      {!mounted || wide ? <Desktop /> : <Mobile />}
    </section>
  );
}

function Desktop() {
  const panel = useRef<StorefrontHandle>(null);
  const section = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(-1);
  const busy = useRef(false);

  // The step that owns the most of the viewport is the active one.
  useEffect(() => {
    const ratios = new Map<number, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios.set(Number((e.target as HTMLElement).dataset.step), e.intersectionRatio);
        let best = -1;
        let bestRatio = 0.3;
        for (const [i, r] of ratios) {
          if (r > bestRatio) {
            best = i;
            bestRatio = r;
          }
        }
        if (best >= 0) setActive(best);
      },
      { threshold: [0, 0.2, 0.35, 0.5, 0.65, 0.8, 1] },
    );
    stepRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  // Replay the step's query when it arrives; a visitor who is typing keeps
  // the panel until the next step.
  useEffect(() => {
    if (active < 0) return;
    busy.current = false;
    void panel.current?.play(MOMENTS[active].script);
  }, [active]);

  // Progress rail: a direct scroll map, no easing.
  useEffect(() => {
    const onScroll = () => {
      const el = section.current;
      const r = rail.current;
      if (!el || !r) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
      r.style.setProperty("--progress", p.toFixed(3));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={section} className="grid grid-cols-[minmax(0,44fr)_minmax(0,56fr)] gap-10">
      <div className="relative pl-8">
        <div ref={rail} className={styles.rail} />
        {MOMENTS.map((m, i) => (
          <div
            key={m.n}
            ref={(el) => {
              stepRefs.current[i] = el;
            }}
            data-step={i}
            className="flex min-h-[88vh] flex-col justify-center"
          >
            <StepCopy m={m} active={active === i} />
          </div>
        ))}
      </div>
      <div className="relative">
        <div className="sticky top-[96px]">
          <Storefront
            ref={panel}
            mode="compact"
            autoplay={false}
            style={{ height: 560 }}
            onVisitorAction={() => {
              busy.current = true;
              panel.current?.cancel();
            }}
          />
          <p className="mt-3 text-center text-[13px] text-(--ink-3)">The same bar as above. Type into it whenever you like.</p>
        </div>
      </div>
    </div>
  );
}

function StepCopy({ m, active }: { m: Moment; active: boolean }) {
  return (
    <Reveal className="max-w-[460px]" threshold={0.2}>
      <p className="eyebrow text-(--green)">
        {m.n} / {m.eyebrow}
      </p>
      <h2 className="h2-sm mt-5">{m.title}</h2>
      <p className="mt-5 text-[17px] leading-[1.55] text-(--ink-2)">{m.body}</p>
      <p className={`mono mt-6 inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] transition-colors duration-300 ${active ? "border-(--green) bg-(--green-tint) text-(--green)" : "border-(--line) bg-(--surface) text-(--ink-2)"}`}>
        <span className="opacity-60">“</span>
        {m.query}
        <span className="opacity-60">”</span>
      </p>
    </Reveal>
  );
}

function Mobile() {
  return (
    <div className="flex flex-col gap-16">
      {MOMENTS.map((m) => (
        <MobileStep key={m.n} m={m} />
      ))}
    </div>
  );
}

function MobileStep({ m }: { m: Moment }) {
  const panel = useRef<StorefrontHandle>(null);
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, 0.6);
  const played = useRef(false);
  useEffect(() => {
    if (!inView || played.current) return;
    played.current = true;
    void panel.current?.play(m.script);
  }, [inView, m.script]);
  return (
    <div>
      <StepCopy m={m} active={inView} />
      <div ref={box} className="mt-7">
        <Storefront ref={panel} mode="compact" autoplay={false} style={{ height: 440 }} onVisitorAction={() => panel.current?.cancel()} />
      </div>
    </div>
  );
}
