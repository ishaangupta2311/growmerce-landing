import v from "../v4.module.css";

/** The running head over each section: a hairline, a number and a name. */
export default function Folio({ n, label, aside }: { n: string; label: string; aside?: string }) {
  return (
    <div className={v.folio}>
      <span className={v.folioN}>{n}</span>
      <span>{label}</span>
      {aside ? <span className={v.folioAside}>{aside}</span> : null}
    </div>
  );
}
