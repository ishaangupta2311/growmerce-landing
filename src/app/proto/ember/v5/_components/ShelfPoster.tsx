import Link from "next/link";
import type { CSSProperties } from "react";
import { IMG } from "../../../../(site)/_components/assets";
import { href } from "../../../../(site)/_components/data";
import { ArrowIcon } from "../../../../(site)/_components/icons";
import { Line, Plate } from "./bits";
import { PLATFORMS, SHELF } from "./copy";
import Poster from "./Poster";
import c from "../v5.module.css";

const LOOK = { search: c.miniOrange, assistant: c.miniRed, analytics: c.miniSand } as const;
const TILT = { search: -2.5, assistant: 1.5, analytics: -1.5 } as const;

/** Poster 3: the studio's shelf, as three small posters on an ink wall. */
export default function ShelfPoster() {
  return (
    <Poster tone="ink" className={c.shelf} label="The apps">
      <Plate no="03" title="The shelf" right="One studio. Many apps." />
      <div className={c.shelfIn}>
        <h2 className={`${c.cond} ${c.shelfH}`}>
          <Line i={0}>One live.</Line>
          <Line i={1}>
            Two <span className={c.accentOrange}>on the way.</span>
          </Line>
        </h2>

        <ul className={c.minis}>
          {SHELF.map((app, i) => {
            const inner = (
              <>
                <div className={c.miniTop}>
                  <span>No. {app.no}</span>
                  <b className={app.status === "Live" ? c.miniLive : c.miniSoon}>{app.status}</b>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={IMG.icons[app.key]} alt="" className={c.miniIcon} loading="lazy" width={384} height={384} />
                <h3 className={`${c.cond} ${c.miniName}`}>{app.name}</h3>
                <p className={c.miniLine}>
                  {app.line}
                  {app.status === "Live" ? <ArrowIcon /> : null}
                </p>
              </>
            );
            const style = { "--rot": `${TILT[app.key]}deg`, "--d": `${200 + i * 110}ms` } as CSSProperties;
            return (
              <li key={app.key} className={c.miniSlot} style={style}>
                {app.status === "Live" ? (
                  <Link href={href.growsearch} className={`${c.mini} ${LOOK[app.key]}`}>
                    {inner}
                  </Link>
                ) : (
                  <div className={`${c.mini} ${LOOK[app.key]}`}>{inner}</div>
                )}
              </li>
            );
          })}
        </ul>

        <ul className={c.plats} aria-label="Platforms">
          {PLATFORMS.map((p) => (
            <li key={p.name} className={p.live ? c.platLive : undefined}>
              <b>{p.name}</b> {p.live ? "live" : "coming soon"}
            </li>
          ))}
        </ul>
      </div>
    </Poster>
  );
}
