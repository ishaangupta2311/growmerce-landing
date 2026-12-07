import Link from "next/link";
import { IMG } from "../../../../(site)/_components/assets";
import { href } from "../../../../(site)/_components/data";
import { ArrowIcon } from "../../../../(site)/_components/icons";
import Reveal from "./Reveal";
import { RULES, SHELF } from "./copy";
import Folio from "./Folio";
import v from "../v4.module.css";

/** Who is behind it: the shelf of apps, and the four rules they are built to. */
export default function Studio() {
  return (
    <section id="studio" className={`${v.sec} ${v.anchor}`} data-em-tone="bone">
      <div className={v.wrap}>
        <Folio n="05" label="The studio" />
        <div className={v.studioHead}>
          <h2 className={v.h2}>
            One studio. <em>One job at a time.</em>
          </h2>
          <p className={v.body}>Growsearch is live today. Two more apps are being made.</p>
        </div>

        <ul className={v.shelf}>
          {SHELF.map((x, i) => {
            const live = x.status === "Live";
            const inner = (
              <>
                <div className={v.appIcon}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={IMG.icons[x.key]} alt="" loading="lazy" width={384} height={384} />
                </div>
                <div className={v.appText}>
                  <span className={live ? v.live : v.soon}>{x.status}</span>
                  <h3 className={v.h3}>{x.name}</h3>
                  <p>{x.line}</p>
                </div>
                {live ? <ArrowIcon className={v.appGo} /> : null}
              </>
            );
            return (
              <Reveal as="li" key={x.key} delay={i * 110}>
                {live ? (
                  <Link href={href.growsearch} className={`${v.app} ${v.appLive}`}>
                    {inner}
                  </Link>
                ) : (
                  <div className={v.app}>{inner}</div>
                )}
              </Reveal>
            );
          })}
        </ul>

        <div className={v.rules}>
          <span className={v.rulesK}>How we build</span>
          <ol>
            {RULES.map((r, i) => (
              <li key={r}>
                <span aria-hidden>{`0${i + 1}`}</span>
                {r}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
