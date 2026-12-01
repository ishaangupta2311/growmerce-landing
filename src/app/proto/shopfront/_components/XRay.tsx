"use client";

import type { CSSProperties } from "react";
import { locateReadings, type Reading } from "@/components/proto/search-engine";
import styles from "../shopfront.module.css";

/**
 * The x-ray parse: the query in a mono pill, 1.5px green brackets drawn
 * under the words the engine understood, and a tag under each bracket
 * (`INTENT warm`, `NOT white`, `PRICE ≤ $40`, `FIXED → linen`). Brackets
 * draw in with stroke-dashoffset, 80ms stagger; tags rise 6px.
 */
export default function XRay({ query, readings, className = "" }: { query: string; readings: Reading[]; className?: string }) {
  const runs = locateReadings(query, readings);
  let n = 0;
  return (
    <div className={`${styles.xray} ${className}`} aria-label={`How the bar read “${query}”`}>
      {runs.map((run, i) => {
        if (!run.reading) {
          return (
            <span key={i} className={styles.xrun} data-plain="true">
              {run.text}
            </span>
          );
        }
        const idx = n++;
        const tag = tagFor(run.reading);
        return (
          <span key={`${i}-${run.text}`} className={styles.xrun} style={{ "--delay": `${idx * 80}ms`, minWidth: tag.length * 7.2 + 12 } as CSSProperties}>
            {run.text}
            <svg viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden>
              <path d="M0.75 0.5 V5.25 H99.25 V0.5" pathLength={1} vectorEffect="non-scaling-stroke" />
            </svg>
            <span className={styles.xtag} data-kind={run.reading.kind}>
              {tag}
            </span>
          </span>
        );
      })}
    </div>
  );
}

function tagFor(r: Reading): string {
  switch (r.kind) {
    case "unstocked":
      return "NOT STOCKED";
    case "fix":
      return `FIXED ${r.value}`;
    case "exclude":
      return `NOT ${r.value}`;
    case "price":
      return `PRICE ${r.value}`;
    case "sort":
      return `SORT ${r.value}`;
    case "gift":
      return "OCCASION gift";
    default:
      return `${r.label} ${r.value}`;
  }
}
