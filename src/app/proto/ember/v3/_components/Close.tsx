import { href } from "../../_components/data";
import { PlusIcon } from "../../_components/icons";
import { InstallPill, TextLink } from "../../_components/ui";
import { PRICE, QUESTIONS, SETUP } from "./copy";
import InView from "./InView";
import v from "../v3.module.css";

/**
 * The practical end of the film: how you get it, what it costs, the four
 * questions owners ask, and the last frame. The questions are native
 * <details>, so they open without a line of script.
 */
export default function Close() {
  return (
    <>
      <section className={v.terms} data-em-tone="ink">
        <InView className={`${v.wrap} ${v.termsIn}`}>
          <div className={v.setup}>
            <p className={v.slate}>
              <b>Set-up</b>
              No developer needed
            </p>
            <h2 className={v.h2}>Live in minutes.</h2>
            <ol className={v.steps}>
              {SETUP.map((st, k) => (
                <li key={st} style={{ "--k": k } as React.CSSProperties}>
                  <span>0{k + 1}</span>
                  {st}
                </li>
              ))}
            </ol>
          </div>
          <div className={v.price}>
            <p className={v.priceK}>Growsearch plans start at</p>
            <p className={v.priceN}>
              <sup>$</sup>
              {PRICE.from}
              <sub>a month</sub>
            </p>
            <ul className={v.priceFacts}>
              {PRICE.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <TextLink href={href.pricing}>See all plans</TextLink>
          </div>
        </InView>
        <div className={`${v.wrap} ${v.asks}`}>
          {QUESTIONS.map((it) => (
            <details key={it.q} className={v.ask}>
              <summary>
                {it.q}
                <PlusIcon />
              </summary>
              <p>{it.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={v.end} data-em-tone="ink">
        <div className={v.endSun} aria-hidden />
        <InView className={`${v.wrap} ${v.endIn}`}>
          <p className={v.slate}>
            <i className={v.rec} aria-hidden />
            Your store, next
          </p>
          <h2 className={v.endH}>
            Let them find it <em>in your shop.</em>
          </h2>
          <div className={v.ctas}>
            <InstallPill />
            <TextLink href={href.growsearch}>See Growsearch</TextLink>
          </div>
          <p className={v.endLine}>14 days free. No card.</p>
        </InView>
      </section>
    </>
  );
}
