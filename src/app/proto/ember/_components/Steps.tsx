import Reveal from "./Reveal";
import { SectionHead } from "../../../(site)/_components/ui";
import s from "../../../(site)/_components/ember.module.css";

/* Wordmarks, so each platform reads at 22px: the live one in colour, the next two waiting in grey. */
const PLATFORMS = [
  { name: "Shopify", logo: "/img/logos/logo-shopify.svg", w: 261, h: 75, live: true },
  { name: "WooCommerce", logo: "/img/logos/logo-woocommerce.png", w: 777, h: 158, live: false },
  { name: "BigCommerce", logo: "/img/logos/logo-bigcommerce-wordmark.png", w: 492, h: 112, live: false },
];

/** Three mono-numbered steps on a thin vermilion rule that draws itself. */
export default function Steps({ kicker, title, steps, line, id }: { kicker: string; title: string; steps: string[]; line?: string; id?: string }) {
  return (
    <section id={id} className={`${s.bone} ${s.secPad} ${s.anchor}`} data-em-tone="bone">
      <div className={s.wrap}>
        <SectionHead kicker={kicker} title={title} tone="ink" />
        <Reveal>
          <div className={s.rule}>
            <div className={s.ruleDraw} />
          </div>
          <ol className={s.stepList}>
            {steps.map((st, i) => (
              <li key={st} className={s.step}>
                <span className={s.stepNum}>0{i + 1}</span>
                <p className={s.stepText}>{st}</p>
              </li>
            ))}
          </ol>
          <ul className={s.platforms} aria-label="Platforms">
            {PLATFORMS.map((p) => (
              <li key={p.name} className={`${s.platform} ${p.live ? "" : s.platNext}`}>
                <i className={`${s.dot} ${p.live ? s.dotLive : ""}`} aria-hidden />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.logo} alt={p.name} width={p.w} height={p.h} />
                {p.live ? null : <span className={s.platTag}>next</span>}
              </li>
            ))}
            {line ? <li className={s.platLine}>{line}</li> : null}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
