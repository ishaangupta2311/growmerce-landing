import r from "./reel.module.css";

/**
 * What a table says when it has nothing in it.
 *
 * Always a sentence about what will put something there, never "No data". A
 * partner who has just joined sees these on every page of their dashboard, and
 * they are the only instructions the product gives them.
 *
 * `plush` puts the mascot, dozing, over the words: for a page whose whole
 * table is empty, not for a small panel among others.
 */
export default function Empty({
  title,
  children,
  plush = false,
}: {
  title: string;
  children?: React.ReactNode;
  plush?: boolean;
}) {
  return (
    <div className={r.empty}>
      {plush && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img className={r.emptyPlush} src="/r2/reel/plush/e-sleepy.webp" alt="" width={900} height={900} loading="lazy" />
      )}
      <p className={r.emptyTitle}>{title}</p>
      {children && <p className={r.emptyBody}>{children}</p>}
    </div>
  );
}
