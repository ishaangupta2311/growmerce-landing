"use client";

import { STAGES, type PrismBenchProps } from "@/components/proto/r2/prism/types";
import PrismBench from "@/components/proto/r2/prism/PrismBench";
import s from "../prism.module.css";
import Img from "./Img";

/**
 * The bench: scene A on the home hero, scene B (analytics mode) on the
 * Growsearch page. Astra's real glass scene (READY.md, 2026-10-25) carries
 * it above 900px; it owns its canvas, tiering, poster and off-screen pause.
 * Under 900px the scene never mounts (round2.md §4.10), so the poster is
 * shown at the column's width with the four stage labels under it.
 *
 * The CSS stand-in from the mock is kept beside this as ./BenchStandIn with
 * the same props (it draws the small analytics bench without a canvas).
 */
export default function Bench(props: PrismBenchProps) {
  const analytics = props.mode === "analytics";
  return (
    <>
      <div className={`${s.benchDesktop} ${s.benchWrap}`}>
        <PrismBench {...props} />
      </div>
      <div className={s.benchMobile}>
        {props.poster ? (
          <Img src={props.poster} alt="A glass dish holding four cylinders of violet liquid, three glass cubes floating above it" style={{ width: "100%" }} />
        ) : null}
        <div className={s.benchLabels} aria-label={analytics ? "From your searches on this page" : "Search funnel stages"}>
          {STAGES.map((label, i) => (
            <span key={label} className={s.mono} style={{ color: "var(--mauve)" }}>
              {label}
              {analytics ? <strong className={s.irisText}> · {props.counts?.[i] ?? 0}</strong> : null}
            </span>
          ))}
          {analytics && props.emptySearches ? (
            <span className={s.mono} style={{ color: "var(--apricot-ink)", gridColumn: "1 / -1" }}>
              No exact match · {props.emptySearches}
            </span>
          ) : null}
        </div>
      </div>
    </>
  );
}
