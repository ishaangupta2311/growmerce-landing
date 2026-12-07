import { search } from "@/components/proto/search-engine";
import { href } from "../../../../(site)/_components/data";
import { TextLink } from "../../../../(site)/_components/ui";
import { HERO_QUERIES, SCENES } from "../../../../(site)/_components/screen/copy";
import InView from "../../../../(site)/_components/screen/InView";
import { logLine } from "../../../../(site)/_components/screen/reel";
import v from "../../../../(site)/_components/screen/v3.module.css";

/**
 * The cut to the other side of the counter. The same searches the reader
 * just watched, now as the shop owner sees them: what was typed, what was
 * found, and the one thing the shop doesn't sell. The rows are this page's
 * own searches run through the engine, so there is no sample data to label.
 * Claims: src/lib/faqs.ts HOME_FAQ 2 (unfound searches are kept as a list)
 * and HOME_FAQ 6 (you see which searches ended in a sale).
 */
export default function Ledger() {
  const rows = [...HERO_QUERIES, ...SCENES.map((sc) => sc.query)].map((q) => ({ q, ...logLine(search(q)) }));
  return (
    <section className={v.ledger} data-em-tone="ink">
      <div className={v.ledgerGlow} aria-hidden />
      <InView className={`${v.wrap} ${v.ledgerIn}`}>
        <div className={v.ledgerCopy}>
          <p className={v.slate}>
            <b>Cut to</b>
            Your side of the counter
          </p>
          <h2 className={v.h2}>You see every search.</h2>
          <p className={v.body}>What they typed, what they found, and what you don’t sell yet. Plus which searches ended in a sale.</p>
          <TextLink href={href.analytics}>See what you get</TextLink>
        </div>
        <div className={v.log}>
          <div className={v.logTop}>
            <span>
              <i className={v.rec} aria-hidden />
              Search log
            </span>
            <span>The {rows.length} searches on this page</span>
          </div>
          <ol className={v.logRows}>
            {rows.map((r, i) => (
              <li key={r.q} className={`${v.logRow} ${r.gap ? v.logGap : ""}`} style={{ "--k": i } as React.CSSProperties}>
                <span className={v.logQ}>{r.q}</span>
                {r.tag ? <span className={v.logTag}>{r.tag}</span> : null}
                <span className={v.logRes}>{r.result}</span>
              </li>
            ))}
          </ol>
        </div>
      </InView>
    </section>
  );
}
