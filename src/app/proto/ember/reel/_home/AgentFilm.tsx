"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { PRODUCTS, productImage } from "@/components/proto/catalog";
import { ArrowIcon } from "../../_components/icons";
import { money } from "../../_components/ui";
import { useScene } from "../_tools/hooks";
import { AGENT_FILM as F, LINKS } from "./copy";
import Player from "./Film";
import Shot from "./Shot";
import Slate from "./Slate";
import a from "./home.module.css";

const P = PRODUCTS.find((p) => p.id === F.product) ?? PRODUCTS[0];

/**
 * Scene 02: Growmerce Agent, by way of the problem it is for. The film is a
 * shopper on a product page in a store with nobody to ask.
 *   0  they have a question about the thing in front of them
 *   1  they scroll the description, and it doesn't say
 *   2  the only way to ask is a contact form
 *   3  "we'll reply in 1–2 business days"
 *   4  the tab closes, the cart is empty
 * It stops there. The answer is on the Agent's page.
 */
export default function AgentFilm() {
  const { ref, beat, loop, attrs } = useScene<HTMLElement>(F.beats, F.still);
  return (
    <section ref={ref} id="sc-agent" className={`${a.agent} ${a.pfilm}`} data-em-tone="bone" {...attrs}>
      <div className={`${a.wrap} ${a.filmIn}`}>
        <Shot className={`${a.filmCopy} ${a.cut}`}>
          <Slate n="02" tag={F.status}>
            The problem
          </Slate>
          <h2 className={a.tool}>
            <span className={a.toolIcon}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/r2/reel/agent/growmerce-agent-icon.png" alt="" width={512} height={512} loading="lazy" />
            </span>
            {F.name}
          </h2>
          <p className={a.problem}>
            One question. <em>Nobody</em> to ask.
          </p>
          <div className={a.ctas}>
            <Link href={LINKS.agent} className={a.pill}>
              {F.cta}
              <ArrowIcon />
            </Link>
          </div>
        </Shot>

        <Player
          className={a.agentFilm}
          title="The problem · Take 1"
          url={`yourstore.com/products/${P.id}`}
          beats={F.beats}
          beat={beat}
          loop={loop}
          live={attrs["data-live"]}
          sub={F.subs[beat]}
          alt={`A short film. A shopper on a product page wonders: ${F.question} The description doesn't say. They fill in a contact form, are told to expect a reply in one to two business days, and close the tab.`}
        >
          <div className={a.pdp}>
            <div className={a.pdpTop}>
              <div className={a.pdpImg}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={productImage(P.id)} alt="" width={512} height={512} loading="lazy" />
              </div>
              <div className={a.pdpInfo}>
                <b>{P.name}</b>
                <span>{money(P.price)}</span>
                <span className={a.pdpBtn}>Add to cart</span>
              </div>
            </div>
            <div className={a.pdpDesc}>
              <b>Description</b>
              <p>{P.blurb}</p>
              <i />
              <i />
              <i />
              <b>Shipping</b>
              <i />
              <i />
              <span className={a.pdpAsk}>Questions? Contact us</span>
            </div>
          </div>
          {beat === 2 ? (
            <div key="write" className={a.form}>
              <b>Contact us</b>
              <span className={a.formField} data-empty="">
                Your email
              </span>
              <span className={a.formField}>
                {F.question.split(" ").map((w, i, all) => (
                  <span key={i} style={{ "--i": i } as CSSProperties}>
                    {w}
                    {i < all.length - 1 ? " " : ""}
                  </span>
                ))}
              </span>
              <span className={a.formSend}>Send</span>
            </div>
          ) : null}
          {beat === 3 ? (
            <div key="sent" className={a.form}>
              <b>Message sent</b>
              <p className={a.formDone}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                <span>
                  We’ll reply in <strong>1–2 business days.</strong>
                </span>
              </p>
            </div>
          ) : null}
        </Player>
      </div>
    </section>
  );
}
