import { Slate } from "../../_tools/bits";
import t from "../../_tools/tools.module.css";
import r from "@/components/affiliate/reel/reel.module.css";
import d from "./door.module.css";

/**
 * The frame the sign-in, sign-up, reset and apply pages share.
 *
 * One scene: the heading on the left, the form on a card on the right, and
 * the plush looking over the top of the card with the sun behind it. Shared
 * so the pages cannot drift apart in width, spacing or where the heading
 * sits — which is exactly what happens to auth pages, because each one is
 * written on a different day for a different reason.
 *
 * `title` may mark one word with `<em>`: the headline's serif accent.
 */
export default function AuthShell({
  title,
  lede,
  notice,
  plush = "p-wave",
  children,
}: {
  title: React.ReactNode;
  lede?: string;
  notice?: string;
  /** A pose from the plush kit (public/r2/reel/plush), by file name. */
  plush?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={d.door} data-em-tone="bone">
      <div className={`${t.wrap} ${d.in}`}>
        <div className={d.copy}>
          <Slate>Affiliates</Slate>
          <h1 className={`${t.h2} ${r.h} ${d.h}`}>{title}</h1>
          {lede && <p className={d.lede}>{lede}</p>}
        </div>

        <div className={d.stage}>
          <div className={d.perch} aria-hidden>
            <span className={d.sun} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/r2/reel/plush/${plush}.webp`} alt="" width={900} height={900} />
          </div>
          <div className={d.card}>
            {notice && (
              <p role="status" data-kind="notice" className={`${r.banner} ${d.notice}`}>
                {notice}
              </p>
            )}
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
