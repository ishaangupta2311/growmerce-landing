import r from "./reel.module.css";

/** A row of figures. */
export function Stats({ children }: { children: React.ReactNode }) {
  return <div className={r.stats}>{children}</div>;
}

/**
 * One headline figure.
 *
 * The label sits above the number rather than below it: "which of these can I
 * withdraw" is the question a partner opens the page to answer, so the word
 * has to arrive first. The one that answers it (`emphasis`) is the card in
 * ink; the others stay quiet.
 *
 * Tabular figures, because the cards sit in a row and are compared at a glance.
 */
export default function StatCard({
  label,
  value,
  note,
  emphasis = false,
}: {
  label: string;
  value: string;
  note?: string;
  emphasis?: boolean;
}) {
  return (
    <div className={r.stat} data-top={emphasis ? "" : undefined}>
      <p className={r.statLabel}>{label}</p>
      <p className={r.statValue}>{value}</p>
      {note && <p className={r.statNote}>{note}</p>}
    </div>
  );
}
