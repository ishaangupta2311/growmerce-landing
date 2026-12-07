import { href } from "../../../../(site)/_components/data";
import FitWord from "../../_components/FitWord";
import { InstallPill, TextLink } from "../../../../(site)/_components/ui";
import { Burst, Line, Plate } from "./bits";
import { DEAL, SETUP } from "./copy";
import Poster from "./Poster";
import c from "../v5.module.css";

/** Poster 5: the price, the trial and the one button. The wordmark signs the wall. */
export default function DealPoster() {
  return (
    <Poster tone="red" className={c.deal} label="Price">
      <Plate no="05" title="The deal" right={SETUP} />
      <div className={c.dealIn}>
        <h2 className={c.dealH} aria-label="From $49 a month">
          <span className={c.dealFrom} aria-hidden>
            From
          </span>
          <span className={`${c.wide} ${c.dealNum}`} aria-hidden>
            <Line i={0}>$49</Line>
          </span>
          <span className={`${c.cond} ${c.dealPer}`} aria-hidden>
            <Line i={1}>a month.</Line>
          </span>
        </h2>

        <div className={c.dealSide}>
          <ul className={c.dealFacts}>
            <li>
              <Burst className={c.dealBurst} rot={-9} delay={300}>
                {DEAL[0]}
              </Burst>
            </li>
            <li className={`${c.stamp} ${c.slap}`} style={{ "--rot": "4deg", "--d": "420ms" } as React.CSSProperties}>
              {DEAL[1]}
            </li>
            <li className={`${c.stamp} ${c.stampInk} ${c.slap}`} style={{ "--rot": "-3deg", "--d": "540ms" } as React.CSSProperties}>
              {DEAL[2]}
            </li>
          </ul>
          <div className={c.ctaRow}>
            <InstallPill />
            <TextLink href={href.pricing}>See the plans</TextLink>
          </div>
        </div>
      </div>
      <div className={c.sign}>
        <FitWord text="GROWMERCE" className={`${c.wide} ${c.signWord}`} inset={12} />
      </div>
    </Poster>
  );
}
