"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import p from "./problems.module.css";

/**
 * A scene that is stepped by scrolling. The section is several screens
 * tall and its content is pinned; down its height sit one marker per step
 * (<Marks>), and the step that is on is the one whose marker is across the
 * middle of the window. An observer on the markers says so: nothing here
 * listens to scroll or measures anything.
 */
export function useStep<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    el.querySelectorAll("[data-step]").forEach((m) => io.observe(m));
    return () => io.disconnect();
  }, []);
  return { ref, step };
}

/* TEMPORARY, while the top of these scenes is being chosen: ?top=a|b|c
   picks one of three arrangements (see "The top, three ways" in the
   stylesheet). Settle on one, then delete this hook, the data-top
   attributes and the two arrangements not chosen. */
const TOPS = ["a", "b", "c"] as const;
const noSubscribe = () => () => {};
const readTop = () => new URLSearchParams(window.location.search).get("top");
export function useTop() {
  const top = useSyncExternalStore(noSubscribe, readTop, () => null);
  return (TOPS as readonly (string | null)[]).includes(top) ? (top as (typeof TOPS)[number]) : "a";
}

/** The id a step is linked by: the section's own for the first (so a jump to the section lands on step 1), then `<section>-2`, `-3`… */
const anchor = (id: string, i: number) => (i ? `${id}-${i + 1}` : undefined);

/** The markers, first thing inside the section. */
export function Marks({ id, count }: { id: string; count: number }) {
  return Array.from({ length: count }, (_, i) => <span key={i} id={anchor(id, i)} className={p.mark} data-step={i} style={{ "--i": i } as CSSProperties} aria-hidden />);
}

/**
 * Where the scene is: a tick per step, each a link to it, and the count.
 * `labels` names every step, the end card included.
 */
export function Ticks({ id, labels, step }: { id: string; labels: readonly string[]; step: number }) {
  const problems = labels.length - 1;
  return (
    <nav className={p.ticks} aria-label="Steps of this scene">
      <ol>
        {labels.map((label, i) => (
          <li key={label}>
            <a href={`#${anchor(id, i) ?? id}`} aria-label={label} aria-current={i === step ? "step" : undefined} />
          </li>
        ))}
      </ol>
      <span aria-hidden>{step < problems ? `${step + 1} / ${problems}` : ""}</span>
    </nav>
  );
}
