import Link from "next/link";
import { href } from "../../../../(site)/_components/data";
import { ArrowIcon } from "../../../../(site)/_components/icons";
import { PLATFORMS, SHELF } from "../../../../(site)/_components/screen/copy";
import InView from "../../../../(site)/_components/screen/InView";
import StudioG from "./StudioG";
import v from "../../../../(site)/_components/screen/v3.module.css";

/**
 * Who made the thing you just watched. The G turns in its own light; beside
 * it, the three apps on the live site's menu, one live and two on the way,
 * and the platforms in the same honest order.
 */
export default function Studio() {
  return (
    <section className={v.studio} data-em-tone="ink">
      <div className={v.studioGlow} aria-hidden />
      <div className={`${v.wrap} ${v.studioIn}`}>
        <StudioG />
        <InView className={v.studioCopy}>
          <p className={v.slate}>
            <b>Made by</b>
            Growmerce
          </p>
          <h2 className={v.h2}>One studio. One app live. More on the way.</h2>
          <p className={v.body}>We build small, smart apps for online stores. Each one has to earn its place in your shop.</p>
          <ul className={v.apps}>
            {SHELF.map((a, k) => {
              const live = a.status === "Live";
              const inner = (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a.icon} alt="" width={384} height={384} loading="lazy" />
                  <span className={v.appText}>
                    <b>{a.name}</b>
                    <span>{a.line}</span>
                  </span>
                  <span className={live ? v.appLive : v.appSoon}>{a.status}</span>
                  {live ? <ArrowIcon className={v.appGo} /> : null}
                </>
              );
              return (
                <li key={a.key} style={{ "--k": k } as React.CSSProperties}>
                  {live ? (
                    <Link href={href.growsearch} className={`${v.app} ${v.appOn}`}>
                      {inner}
                    </Link>
                  ) : (
                    <div className={v.app}>{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
          <ul className={v.plats} aria-label="Platforms">
            {PLATFORMS.map((p) => (
              <li key={p.name} className={p.live ? v.platLive : v.platNext}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.logo} alt={p.name} width={p.w} height={p.h} loading="lazy" />
                <span>{p.live ? "Live" : "Next"}</span>
              </li>
            ))}
          </ul>
        </InView>
      </div>
    </section>
  );
}
