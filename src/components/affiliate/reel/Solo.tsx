import r from "./reel.module.css";

/**
 * One message filling a screen: the plush in the sun, a headline, a line and
 * what to do next. For a closed account and for a page that failed to load.
 */
export default function Solo({
  plush,
  title,
  line,
  children,
  small,
  className = "",
}: {
  /** A pose from the plush kit, by file name. */
  plush: string;
  title: React.ReactNode;
  line: React.ReactNode;
  /** The ways on: buttons and links. */
  children: React.ReactNode;
  small?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`${r.solo} ${className}`}>
      <div className={r.soloSun} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/r2/reel/plush/${plush}.webp`} alt="" width={900} height={900} />
      </div>
      <h1 className={`${r.soloH} ${r.h}`}>{title}</h1>
      <p className={r.soloLine}>{line}</p>
      <div className={r.soloWays}>{children}</div>
      {small && <p className={r.soloSmall}>{small}</p>}
    </div>
  );
}
