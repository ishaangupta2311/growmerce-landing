import { SCULPT_IMG } from "../../../../(site)/_components/assets";
import { href } from "../../../../(site)/_components/data";
import { PlusIcon } from "../../../../(site)/_components/icons";
import Reveal from "./Reveal";
import { InstallPill, TextLink } from "../../../../(site)/_components/ui";
import { QUESTIONS } from "./copy";
import Folio from "./Folio";
import v from "../v4.module.css";

/** The last spread: four fair questions, then the one field of orange. */
export default function Closing() {
  return (
    <section className={`${v.sec} ${v.closing}`} data-em-tone="bone">
      <div className={v.wrap}>
        <Folio n="06" label="Before you try it" />
        <div className={v.asks}>
          <h2 className={v.h2}>
            Fair <em>questions.</em>
          </h2>
          <div className={v.askList}>
            {QUESTIONS.map((x, i) => (
              <details key={x.q} className={v.ask} open={i === 0}>
                <summary>
                  {x.q}
                  <PlusIcon />
                </summary>
                <p>{x.a}</p>
              </details>
            ))}
          </div>
        </div>

        <Reveal className={v.seal}>
          <div className={v.sealCopy}>
            <h2 className={v.sealH}>
              Try it on <em>your own store.</em>
            </h2>
            <p>14 days free. No card needed.</p>
            <div className={v.ctaRow}>
              <InstallPill />
              <TextLink href={href.growsearch}>See Growsearch</TextLink>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={SCULPT_IMG.src} alt="" className={v.sealImg} loading="lazy" width={SCULPT_IMG.w} height={SCULPT_IMG.h} />
        </Reveal>
      </div>
    </section>
  );
}
