"use client";

import Link from "next/link";
import type { PointerEvent } from "react";
import { ASSETS } from "./assets";
import Reveal from "./Reveal";
import { TOOL_ICON } from "./icons";
import { TOOLS, type Tool } from "./routes";
import { Status } from "./ui";
import s from "./home.module.css";

/* Section 2: four glass tiles, the live one lit, the rest frosted. Tiles
   tilt six degrees toward the pointer and the icon lifts. */

function tilt(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  el.style.setProperty("--ry", (x * 12).toFixed(2));
  el.style.setProperty("--rx", (-y * 12).toFixed(2));
}
function rest(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty("--ry", "0");
  e.currentTarget.style.setProperty("--rx", "0");
}

function Tile({ tool, i }: { tool: Tool; i: number }) {
  const Icon = TOOL_ICON[tool.key];
  const live = tool.status === "live";
  const inner = (
    <>
      <span className={`${s.icon} ${ASSETS.icons ? s.iconImg : ""}`}>
        {ASSETS.icons ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={ASSETS.icons[tool.key]} alt="" draggable={false} />
        ) : (
          <Icon />
        )}
      </span>
      <span>
        <span className={s.tileName}>
          {tool.name}
          <Status live={live} />
        </span>
        <span className={`${s.tileLine} block`}>{tool.line}</span>
      </span>
    </>
  );
  const cls = `ln-glass ${s.tile} ${live ? s.live : s.frost}`;
  return (
    <Reveal delay={i * 90}>
      {live ? (
        <Link href={tool.href} className={cls} onPointerMove={tilt} onPointerLeave={rest} aria-label={`${tool.name}, live. ${tool.line}`}>
          {inner}
        </Link>
      ) : (
        <div className={cls} onPointerMove={tilt} onPointerLeave={rest}>
          {inner}
        </div>
      )}
    </Reveal>
  );
}

export default function Lineup() {
  return (
    <section id="lineup" className={`ln-paper ${s.section}`} aria-labelledby="lineup-title">
      <div className="ln-wrap">
        <Reveal className={s.head}>
          <h2 id="lineup-title" className="ln-h2">
            One studio. A shelf of tools.
          </h2>
        </Reveal>
        <div className={s.tiles}>
          {TOOLS.map((t, i) => (
            <Tile key={t.key} tool={t} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
