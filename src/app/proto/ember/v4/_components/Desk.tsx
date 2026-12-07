"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { productThumb } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { SCULPT_IMG } from "../../../../(site)/_components/assets";
import { href } from "../../../../(site)/_components/data";
import { useMediaQuery, useReducedMotion } from "../../../../(site)/_components/hooks";
import { CheckIcon, SearchIcon } from "../../../../(site)/_components/icons";
import Sculpture, { type SculptTool } from "../../_components/Sculpture";
import { InstallPill, TextLink } from "../../../../(site)/_components/ui";
import v from "../v4.module.css";

/**
 * The top of the desk: the headline on the left, and on the right the
 * ceramic G standing on the paper in a pool of warm light, with two things
 * leaning on it: what a shopper typed, and what it turned into.
 *
 * The live 3D scene (the page's one canvas) mounts from 1000px with motion
 * allowed; everywhere else the same slot holds its rendered still.
 */
export default function Desk() {
  const wide = useMediaQuery("(min-width: 1000px)");
  const reduced = useReducedMotion();
  const live = wide && !reduced;
  const router = useRouter();
  const outcome = useMemo(() => search("linen shirt not white"), []);
  const picked = outcome.products[0];
  const open = (t: SculptTool) => router.push(t === "search" ? href.growsearch : "#studio");

  return (
    <section className={v.desk} data-em-tone="bone">
      <div className={v.wrap}>
        <div className={v.masthead}>
          <span>
            <b>Growmerce</b> Apps for online stores
          </span>
          <span className={v.mastMid}>Works with Shopify</span>
          <span>
            <i className={v.dot} />
            Growsearch is live
          </span>
        </div>

        <div className={v.deskGrid}>
          <div className={v.deskCopy}>
            <h1 className={v.h1}>
              Good help
              <br />
              for your <em>online store.</em>
            </h1>
            <p className={v.lede}>Growmerce makes small apps that each do one job well. The first, Growsearch, helps your shoppers find what they came for.</p>
            <div className={v.ctaRow}>
              <InstallPill tone="ink" />
              <TextLink href={href.growsearch}>See Growsearch</TextLink>
            </div>
            <p className={v.fine}>14 days free. No card needed.</p>
          </div>

          <div className={v.stage}>
            <div className={v.sun} aria-hidden />
            <div className={v.ring} aria-hidden />
            <div className={v.sculpt}>
              {live ? (
                <Sculpture onSelect={open} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={SCULPT_IMG.src} alt="A ceramic Growmerce G wrapped in a ribbon printed with its apps" className={v.sculptImg} width={SCULPT_IMG.w} height={SCULPT_IMG.h} fetchPriority="high" />
              )}
            </div>

            {/* What the shopper typed: a slip of paper. */}
            <div className={`${v.slip} ${v.slipAsk}`}>
              <div className={v.slipK}>A shopper typed</div>
              <div className={v.bar}>
                <SearchIcon />
                <span>{outcome.query}</span>
              </div>
              <div className={v.slipThumbs}>
                {outcome.products.slice(0, 4).map((p) => (
                  <div key={p.id} className={v.tile}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={productThumb(p.id)} alt={`${p.name}, ${p.colour}`} width={256} height={256} />
                  </div>
                ))}
              </div>
              <div className={v.slipMsg}>{outcome.message}</div>
            </div>

            {/* What it turned into: the one glass card. */}
            {picked ? (
              <div className={v.glass}>
                <div className={v.glassTile}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={productThumb(picked.id)} alt="" width={256} height={256} />
                </div>
                <div>
                  <div className={v.glassK}>
                    <CheckIcon />
                    Added to cart
                  </div>
                  <div className={v.glassV}>
                    {picked.name}, {picked.colour} <span>${picked.price}</span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
