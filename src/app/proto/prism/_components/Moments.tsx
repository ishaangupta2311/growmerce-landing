"use client";

import { useMemo } from "react";
import { refine, search } from "@/components/proto/search-engine";
import s from "../prism.module.css";
import { LensIcon } from "./icons";
import Reveal from "./Reveal";
import Thumbs from "./Thumbs";

/** Three moments, each straight from the engine, ten words a tile at most. */
export default function Moments() {
  const warm = useMemo(() => search("something warm for a rainy commute"), []);
  const kava = useMemo(() => search("kava drinks"), []);
  const coffee = useMemo(() => search("gift for someone who loves coffee"), []);
  const under = useMemo(() => refine(coffee, "only under $30"), [coffee]);

  return (
    <section className={s.section} id="moments" aria-label="What it does">
      <div className={s.wrap}>
        <Reveal className={s.head}>
          <span className={s.eyebrow}>
            <i />
            Three moments
          </span>
          <h2 className={`${s.display} ${s.h2} ${s.headTitle}`}>Say it. Find it. Narrow it.</h2>
        </Reveal>
        <div className={s.grid3}>
          <Reveal className={`${s.moment} ${s.glass} ${s.lift}`}>
            <span className={s.eyebrow}>
              <i />
              Understands
            </span>
            <div className={s.tileBar} style={{ marginTop: 6 }}>
              <LensIcon />
              <span>{warm.query}</span>
            </div>
            <p className={s.tileMsg}>
              <b>{warm.message}</b>
            </p>
            <Thumbs products={warm.products} className={s.momentThumbs} />
          </Reveal>
          <Reveal delay={80} className={`${s.moment} ${s.glass} ${s.lift}`}>
            <span className={s.eyebrow}>
              <i />
              Recovers
            </span>
            <div className={s.tileBar} style={{ marginTop: 6 }}>
              <LensIcon />
              <span>{kava.query}</span>
            </div>
            <p className={s.tileMsg}>
              <b>{kava.message}</b>
            </p>
            <Thumbs products={kava.products} className={s.momentThumbs} />
          </Reveal>
          <Reveal delay={160} className={`${s.moment} ${s.glass} ${s.lift}`}>
            <span className={s.eyebrow}>
              <i />
              Narrows
            </span>
            <div className={s.tileBar} style={{ marginTop: 6 }}>
              <LensIcon />
              <span>{coffee.query}</span>
            </div>
            <div className={s.chips} style={{ marginTop: 10 }}>
              <span className={`${s.chip} ${s.chipLight} ${s.chipLightX}`}>→ only under $30</span>
            </div>
            <p className={s.tileMsg}>
              <b>{under.message}</b>
            </p>
            <Thumbs products={under.products} className={s.momentThumbs} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
