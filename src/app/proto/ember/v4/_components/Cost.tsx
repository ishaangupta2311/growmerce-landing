import { href } from "../../../../(site)/_components/data";
import { CheckIcon } from "../../../../(site)/_components/icons";
import Reveal from "./Reveal";
import { InstallPill, TextLink } from "../../../../(site)/_components/ui";
import { RATES, TERMS } from "./copy";
import Folio from "./Folio";
import v from "../v4.module.css";

/** The price, as a rate card with a tag tied to it. */
export default function Cost() {
  return (
    <section className={`${v.sec} ${v.blotter}`} data-em-tone="bone">
      <div className={v.wrap}>
        <Folio n="04" label="What it costs" />
        <div className={v.cost}>
          <div className={v.costCopy}>
            <h2 className={v.h2}>
              A flat price. <em>No cut of your sales.</em>
            </h2>
            <p className={v.body}>Pick a plan by how busy your search box is. Cancel whenever you like.</p>
            <div className={v.ctaRow}>
              <InstallPill tone="ink" label="Start free on Shopify" />
              <TextLink href={href.pricing}>See full pricing</TextLink>
            </div>
          </div>

          <Reveal className={v.cardWrap}>
            <div className={v.tag} aria-hidden>
              <i />
              <span>from</span>
              <b>$49</b>
              <span>a month</span>
            </div>
            <div className={v.rate}>
              <div className={v.sheetTop}>
                <span>Growsearch plans</span>
              </div>
              <ul className={v.rateRows}>
                {RATES.map((r) => (
                  <li key={r.name}>
                    <b>{r.name}</b>
                    <span>{r.searches}</span>
                    <strong>${r.price}</strong>
                  </li>
                ))}
              </ul>
              <ul className={v.terms}>
                {TERMS.map((t) => (
                  <li key={t}>
                    <CheckIcon />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
