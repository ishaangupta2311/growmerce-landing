import p from "./problems.module.css";

const ICON = { viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

/**
 * Previous, pause or play, next: the buttons that step a scene through its
 * problems by hand. `at` is where it is now, as words ("2 / 5"), when there
 * is room to say so.
 */
export default function Steps({ label, at, paused, onPrev, onNext, onPause }: { label: string; at?: string; paused: boolean; onPrev: () => void; onNext: () => void; onPause: () => void }) {
  return (
    <div className={p.steps} role="group" aria-label={label}>
      <button type="button" onClick={onPrev} aria-label="Previous problem">
        <svg {...ICON}>
          <path d="M10 3 5 8l5 5" />
        </svg>
      </button>
      <button type="button" onClick={onPause} aria-label={paused ? "Play" : "Pause"}>
        {paused ? (
          <svg {...ICON} fill="currentColor" stroke="none">
            <path d="M5 3.2v9.6a.6.6 0 0 0 .92.5l7.4-4.8a.6.6 0 0 0 0-1L5.92 2.7a.6.6 0 0 0-.92.5Z" />
          </svg>
        ) : (
          <svg {...ICON} strokeWidth={2.4}>
            <path d="M5.5 3.5v9M10.5 3.5v9" />
          </svg>
        )}
      </button>
      {at ? <span aria-hidden>{at}</span> : null}
      <button type="button" onClick={onNext} aria-label="Next problem">
        <svg {...ICON}>
          <path d="m6 3 5 5-5 5" />
        </svg>
      </button>
    </div>
  );
}
