"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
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

const two = (n: number) => String(n).padStart(2, "0");

/**
 * Who the scene is about, top left: the tool's own mark on a tile of glass,
 * and its name. `cutout` says the mark is a cutout, not a square icon. `as`
 * is "p" where the scene's own line is its heading.
 */
export function Identity({ name, icon, cutout, as: Name = "h2" }: { name: string; icon: string; cutout?: boolean | "plush"; as?: "h2" | "p" }) {
  return (
    <div className={p.id}>
      <span className={p.idArt} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={p.idIcon} src={icon} alt="" width={384} height={384} loading="lazy" data-cutout={cutout === "plush" ? "plush" : cutout ? "" : undefined} />
      </span>
      <Name className={p.tool}>{name}</Name>
    </div>
  );
}

/**
 * The scene's count ("Problem 03 / 05", or whatever `word` its steps are): one chip that stays where it is
 * while the steps change under it; only its number changes. It steps back
 * with the headline on the end card.
 */
export function Count({ step, count, word = "Problem" }: { step: number; count: number; word?: string }) {
  return (
    <p className={`${p.count} ${p.fade}`} aria-hidden>
      <small>
        {word} <b>{two(Math.min(step, count - 1) + 1)}</b> / {two(count)}
      </small>
    </p>
  );
}

/** One problem, as the scene's biggest words, with one word in the italic serif. */
export function Problem({ i, title, accent }: { i: number; title: string; accent: string }) {
  const at = title.lastIndexOf(accent);
  return (
    <>
      <h3 style={{ "--len": title.length } as CSSProperties}>
        <b>{i + 1}</b>
        <span>
          {title.slice(0, at)}
          <em>{accent}</em>
          {title.slice(at + accent.length)}
        </span>
      </h3>
    </>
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
