"use client";

import { useEffect, useMemo, useState } from "react";
import { productThumb } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { useReducedMotion } from "@/app/(site)/_components/hooks";
import { CheckIcon, CloseIcon } from "@/app/(site)/_components/icons";
import { money } from "@/app/(site)/_components/ui";
import { useLive } from "./Board";
import { AGENT } from "./copy";
import { MicIcon, Plush } from "./Frames";
import b from "../b.module.css";

/* The shot, beat by beat (ms from the start of a take, then the beat):
   0 listening · 1 the shopper asks · 2 it answers with products ·
   3 "add it to my cart" · 4 added. */
const BEATS: [number, number][] = [
  [0, 0],
  [900, 1],
  [3000, 2],
  [7200, 3],
  [8900, 4],
];
const TAKE = 13500;

const POSE_SET = ["p-front", "e-thinking", "p-point-left", "p-thumbs-up"];
const POSES = ["p-front", "e-thinking", "p-point-left", "p-point-left", "p-thumbs-up"];
const STATUS = ["Listening…", "Listening…", "Speaking…", "Listening…", "Added to your cart"];

/**
 * Frame 2: Growmerce Agent, rebuilt in HTML from the real widget (white chat
 * card, grey reply, product cards with a black footer and a white Add pill,
 * dark voice pill with an orange mic). The products are whatever the demo
 * engine returns for the shopper's sentence, and the reply is the first
 * product's own description. It plays only while the frame is live.
 */
export default function AgentFrame() {
  const live = useLive(1);
  const reduced = useReducedMotion();
  const [beat, setBeat] = useState(0);
  const picks = useMemo(() => search(AGENT.ask).products.slice(0, 2), []);
  const first = picks[0];

  useEffect(() => {
    if (!live || reduced) return;
    const timers: number[] = [];
    const take = () => {
      for (const [ms, n] of BEATS) timers.push(window.setTimeout(() => setBeat(n), ms));
      timers.push(window.setTimeout(take, TAKE));
    };
    take();
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [live, reduced]);

  const at = reduced ? 4 : beat;
  const said = at >= 3 ? AGENT.buy : AGENT.ask;
  const speaking = at === 1 || at === 3;

  return (
    <div className={b.agent} data-beat={at}>
      <i className={b.agentGlow} aria-hidden />

      <div className={b.agentLeft}>
        <p className={b.said} data-on={at >= 1 ? "" : undefined} aria-hidden={at < 1}>
          <span className={b.saidMic}>
            <MicIcon />
          </span>
          <span key={said} className={b.saidTxt}>
            “{said.charAt(0).toUpperCase() + said.slice(1).replace(/\.$/, "")}”
          </span>
        </p>
        <div className={b.agentMascot} role="img" aria-label="The Agent's mascot, a white plush shop with a headset">
          <i className={b.floor} aria-hidden />
          {POSE_SET.map((p) => (
            <Plush key={p} name={p} className={`${b.pose} ${p === "p-point-left" ? b.poseFlip : ""} ${p === POSES[at] ? b.poseOn : ""}`} />
          ))}
        </div>
        {first ? (
          <div className={b.cart} data-on={at >= 4 ? "" : undefined} aria-hidden={at < 4}>
            <p className={b.cartHead}>
              <i>
                <CheckIcon />
              </i>
              Added to your cart
            </p>
            <div className={b.cartRow}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={productThumb(first.id)} alt="" width={256} height={256} loading="lazy" />
              <p>
                <b>{first.name}</b>
                {money(first.price)} · Qty 1
              </p>
            </div>
            <span className={b.cartBtn}>Check out</span>
          </div>
        ) : null}
      </div>

      <div className={b.widget} aria-label="The Growmerce Agent chat, shown as an example">
        <div className={b.chat}>
          <div className={b.chatHead}>
            <span className={b.chatFace}>
              <i className={b.face} />
            </span>
            <b>Shop assistant</b>
            <span className={b.chatClose} aria-hidden>
              <CloseIcon />
            </span>
          </div>
          <div className={b.chatBody}>
            {at < 3 ? <p className={b.bot}>{AGENT.greeting}</p> : null}
            {at >= 2 ? (
              <>
                <p className={b.me}>{AGENT.ask.charAt(0).toUpperCase() + AGENT.ask.slice(1)}</p>
                <ul className={b.picks}>
                  {picks.map((p, i) => {
                    const added = at >= 4 && i === 0;
                    return (
                      <li key={p.id} className={b.pick} data-point={i === 0 && at >= 2 && at < 4 ? "" : undefined}>
                        <div className={b.pickImg}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={productThumb(p.id)} alt={p.name} width={256} height={256} loading="lazy" />
                        </div>
                        <div className={b.pickFoot}>
                          <b>{p.name}</b>
                          <span>
                            {money(p.price)}
                            <i className={b.add} data-added={added ? "" : undefined}>
                              {added ? (
                                <>
                                  <CheckIcon />
                                  Added
                                </>
                              ) : (
                                "Add"
                              )}
                            </i>
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                {first ? <p className={`${b.bot} ${b.botLate}`}>{first.blurb}</p> : null}
              </>
            ) : null}
            {at >= 3 ? <p className={b.me}>{AGENT.buy}</p> : null}
          </div>
        </div>
        <div className={b.pill}>
          <span className={b.pillFace}>
            <i className={b.face} />
            <i />
          </span>
          <span className={b.pillTxt}>
            <b>Shop assistant</b>
            {STATUS[at]}
          </span>
          <span className={b.wave} data-on={speaking || at === 2 ? "" : undefined} aria-hidden>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <i key={i} style={{ animationDelay: `${i * -0.13}s` }} />
            ))}
          </span>
          <span className={b.pillEnd} aria-hidden>
            <CloseIcon />
          </span>
        </div>
      </div>
    </div>
  );
}
