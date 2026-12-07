import Link from "next/link";
import { IMG } from "../../../../(site)/_components/assets";
import { href } from "../../../../(site)/_components/data";
import { ArrowIcon } from "../../../../(site)/_components/icons";
import Reveal from "../../_components/Reveal";
import { SectionHead } from "../../../../(site)/_components/ui";
import s from "../../../../(site)/_components/ember.module.css";
import { RULES, SHELF } from "./copy";
import Em from "./Em";
import v from "../v2.module.css";

/**
 * Growmerce itself: what is live, what is next, and the four rules every app
 * is built to. A plain three-tile shelf; nothing here takes over the scroll.
 */
export default function Studio() {
  return (
    <section id="studio" className={`${s.inkSec} ${s.secPad} ${s.anchor}`} data-em-tone="ink">
      <div className={s.wrap}>
        <SectionHead
          kicker="06 / The studio"
          title={
            <>
              One app live. More <Em tone="warm">on the way.</Em>
            </>
          }
        />
        <ul className={v.shelf}>
          {SHELF.map((t, i) => {
            const live = t.status === "Live";
            const inner = (
              <>
                <span className={`${v.toolStatus} ${live ? v.toolStatusLive : ""}`}>
                  <i />
                  {t.status}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={IMG.icons[t.key]} alt="" className={v.toolIcon} loading="lazy" width={384} height={384} />
                <h3 className={v.toolName}>{t.name}</h3>
                <p className={v.toolLine}>{t.line}</p>
                {live ? (
                  <span className={v.toolGo} aria-hidden>
                    <ArrowIcon />
                  </span>
                ) : null}
              </>
            );
            return (
              <Reveal as="li" key={t.key} delay={i * 110} className={v.shelfItem}>
                {live ? (
                  <Link href={href.growsearch} className={`${v.tool} ${v.toolLive}`} aria-label={`${t.name}: open its page`}>
                    {inner}
                  </Link>
                ) : (
                  <div className={v.tool}>{inner}</div>
                )}
              </Reveal>
            );
          })}
        </ul>

        <Reveal className={v.rulesWrap}>
          <p className={s.kicker}>How we build</p>
          <ol className={v.rules}>
            {RULES.map((r, i) => (
              <li key={r} className={v.rule}>
                <span className={v.ruleNum}>0{i + 1}</span>
                <p>{r}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
