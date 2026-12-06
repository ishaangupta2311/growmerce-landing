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

/* TEMPORARY, while the look of the top of these scenes is being chosen:
   ?top=c1|c2|c3 picks one of three (see "The top, three ways" in the
   stylesheet). Settle on one, then delete this hook, the data-top
   attributes, the two looks not chosen and whatever only they used. */
const TOPS = ["c1", "c2", "c3"] as const;
const noSubscribe = () => () => {};
const readTop = () => new URLSearchParams(window.location.search).get("top");
export function useTop() {
  const top = useSyncExternalStore(noSubscribe, readTop, () => null);
  return (TOPS as readonly (string | null)[]).includes(top) ? (top as (typeof TOPS)[number]) : "c3";
}

const two = (n: number) => String(n).padStart(2, "0");

/**
 * Who the scene is about, top left: the tool's icon as an object, and its
 * name. With it, the scene's film furniture: the take (which problem is
 * up), the viewfinder's corners round the picture, and the light behind it.
 * `icon` is the tool's own mark; `art` is the render the studio's credits
 * use for it, for the look that draws the tool as one of those cards.
 */
export function Identity({ scene, name, role, icon, art, cutout, step, count }: { scene: number; name: string; role: string; icon: string; art: string; cutout?: boolean; step: number; count: number }) {
  return (
    <>
      <span className={p.aura} aria-hidden />
      <span className={p.finder} aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </span>
      <div className={p.id}>
        <span className={p.idArt} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={p.idIcon} src={icon} alt="" width={384} height={384} loading="lazy" data-cutout={cutout ? "" : undefined} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={p.idCard} src={art} alt="" width={900} height={900} loading="lazy" />
        </span>
        <div className={p.idText}>
          <span className={p.idRole} aria-hidden>
            {role}
          </span>
          <h2 className={p.tool}>{name}</h2>
        </div>
      </div>
      <p className={p.take} aria-hidden>
        <i className={p.rec} />
        Scene {two(scene)} · {step < count ? `Take ${step + 1}` : "Cut"}
      </p>
    </>
  );
}

/** The slate a problem's title hangs from: "Problem 03 / 05". */
export function ProblemSlate({ i, count }: { i: number; count: number }) {
  return (
    <small aria-hidden>
      <i />
      Problem <b>{two(i + 1)}</b> / {two(count)}
    </small>
  );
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
