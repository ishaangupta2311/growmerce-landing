"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { productImage, type Product } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { href } from "../../../_components/data";
import { useOnScreen, useReducedMotion, useScrollProgress } from "../../../_components/hooks";
import { CloseIcon } from "../../../_components/icons";
import { money, TextLink } from "../../../_components/ui";
import { reasons } from "../../../v3/_components/reel";
import Mascot3D from "../../_tools/Mascot3D";
import { MicIcon, SendIcon, TickIcon, Wave } from "./bits";
import { AGENT_ASK, LINKS } from "./copy";
import Shot from "./Shot";
import Slate from "./Slate";
import a from "../a.module.css";

const PLUSH = "/r2/reel/plush";

/* The conversation, as a shot list. Each step is held for `ms`, then the next. */
const STEPS = [
  { ms: 1300 }, // 0 listening
  { ms: 1100 }, // 1 the shopper's ask lands
  { ms: 1100 }, // 2 thinking
  { ms: 1500 }, // 3 two products, pointed at
  { ms: 2600 }, // 4 the answer
  { ms: 1500 }, // 5 "add the warm one"
  { ms: 4800 }, // 6 added to the cart
] as const;
const LAST = STEPS.length - 1;

/** What the live plush does at each step: its face, and its move. It waves
    as the shopper arrives, thinks, talks through the answer, and hops when
    the item lands in the cart. */
const ACT = [
  { expression: "happy", action: "wave" },
  { expression: "neutral", action: "idle" },
  { expression: "thinking", action: "idle" },
  { expression: "talk", action: "talk" },
  { expression: "talk", action: "talk" },
  { expression: "happy", action: "idle" },
  { expression: "happy", action: "hop" },
] as const;

/** Which plush photo stands in for each step (while the 3D toy loads, with reduced motion, without WebGL). */
const POSE = ["happy", "happy", "think", "point", "talk", "happy", "thumbs"] as const;
const POSES: Record<(typeof POSE)[number], { src: string; flip?: boolean }> = {
  happy: { src: `${PLUSH}/e-happy.webp` },
  think: { src: `${PLUSH}/p-front.webp` },
  point: { src: `${PLUSH}/p-point-left.webp`, flip: true },
  talk: { src: `${PLUSH}/p-talk.webp` },
  thumbs: { src: `${PLUSH}/p-thumbs-up.webp` },
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Scene 02, the big one: the shopper asks out loud and somebody answers.
 * The plush assistant stands on its orange set; beside it is the chat widget
 * rebuilt in HTML (white card, grey reply, black-footed product cards, dark
 * voice pill). The two products and every word of the answer come from the
 * demo catalogue's own result for the shopper's sentence.
 */
export default function AgentScene() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const live = useOnScreen(stage);
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const onScroll = useCallback((p: number) => root.current?.style.setProperty("--p", p.toFixed(4)), []);
  useScrollProgress(root, "enter", onScroll);

  useEffect(() => {
    if (!live || reduced) return;
    const t = window.setTimeout(() => setStep((s) => (s === LAST ? 0 : s + 1)), STEPS[step].ms);
    return () => window.clearTimeout(t);
  }, [step, live, reduced]);
  const at = reduced ? LAST : step;

  /* The engine's answer to the ask: the two best matches, and which of them carries every need. */
  const { pair, pick, why } = useMemo(() => {
    const o = search(AGENT_ASK);
    const two = o.products.slice(0, 2);
    const scored = two.map((p) => ({ p, why: reasons(o, p) }));
    const best = scored.reduce((m, x) => (x.why.length > m.why.length ? x : m), scored[0]);
    return { pair: scored, pick: best.p, why: best.why };
  }, []);
  const short = pick.name.split(" ").slice(-2).join(" ").toLowerCase();
  const answer = `The ${short} is the ${why[0] ?? "closest"} one. Both are ${pair.every((x) => x.p.tags.includes("waterproof")) ? "waterproof" : "in stock"}.`;
  const talking = at === 3 || at === 4 || at === 6;

  return (
    <section ref={root} id="sc-agent" className={a.agent} data-em-tone="bone">
      <div className={`${a.wrap} ${a.agentIn}`}>
        <Shot className={`${a.agentCopy} ${a.cut}`}>
          <Slate n="02" tag="Launching soon">
            Growmerce Agent
          </Slate>
          <h2 className={a.h2}>
            Now they can just <em>ask.</em>
          </h2>
          <p className={a.body}>It talks, points to the product and adds it to the cart.</p>
          <div className={a.ctas}>
            <Link href={href.contact} className={a.pill}>
              Get early access
            </Link>
            <TextLink href={LINKS.agent}>Meet the Agent</TextLink>
          </div>
        </Shot>

        <div ref={stage} className={a.stage} data-live={live ? "" : undefined} data-step={at}>
          <div className={a.set} aria-hidden>
            <i className={a.setLight} />
            <i className={a.setFloor} />
          </div>
          {/* MASCOT-3D SLOT, filled: the real-time plush stands on the orange
              set and acts out the conversation (ACT above). It is the page's
              one WebGL canvas. .mascot sizes and places its box. */}
          <Mascot3D className={a.mascot} still={POSES[POSE[at]].src} flip={POSES[POSE[at]].flip} alt="The Growmerce Agent mascot: a little white plush shop wearing a headset" expression={ACT[at].expression} action={ACT[at].action} />

          <div className={a.voice}>
            <span className={a.voiceFace}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${PLUSH}/e-happy.webp`} alt="" width={900} height={900} loading="lazy" />
              <i />
            </span>
            <span className={a.voiceWho}>
              <b>Shop assistant</b>
              <span>{talking ? "Talking…" : at === 2 ? "Thinking…" : "Listening…"}</span>
            </span>
            <Wave on={at !== 2} />
            <span className={a.voiceMic}>
              <MicIcon />
            </span>
          </div>

          <div className={a.chat} aria-label="A shopper talking with the shop assistant">
            <div className={a.chatHead}>
              <span className={a.chatFace}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${PLUSH}/e-happy.webp`} alt="" width={900} height={900} loading="lazy" />
              </span>
              <b>Shop assistant</b>
              <CloseIcon className={a.chatX} />
            </div>
            <div className={a.chatBody}>
              {at >= 1 ? (
                <p className={a.me}>
                  <MicIcon />
                  {cap(AGENT_ASK)}?
                </p>
              ) : (
                <p className={a.hint}>Tap to talk, or type.</p>
              )}
              {at === 2 ? (
                <p className={a.dots} aria-label="Thinking">
                  <i />
                  <i />
                  <i />
                </p>
              ) : null}
              {at >= 3 ? (
                <ul className={a.picks}>
                  {pair.map(({ p, why: w }) => (
                    <Pick key={p.id} p={p} why={w} chosen={p.id === pick.id} added={at === LAST && p.id === pick.id} pointing={at === 3 || at === 4} />
                  ))}
                </ul>
              ) : null}
              {at >= 4 ? <p className={a.reply}>{answer}</p> : null}
              {at >= 5 ? (
                <p className={a.me}>
                  <MicIcon />
                  Add the {why[0] ?? "first"} one.
                </p>
              ) : null}
              {at >= 6 ? (
                <p className={a.added}>
                  <i>
                    <TickIcon />
                  </i>
                  Added to your cart
                </p>
              ) : null}
            </div>
            <div className={a.chatFoot}>
              <span>Type a message…</span>
              <i>
                <SendIcon />
              </i>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pick({ p, why, chosen, added, pointing }: { p: Product; why: string[]; chosen: boolean; added: boolean; pointing: boolean }) {
  return (
    <li className={a.pick} data-point={chosen && pointing ? "" : undefined}>
      <div className={a.pickImg}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={productImage(p.id)} alt={p.name} width={512} height={512} loading="lazy" />
      </div>
      <div className={a.pickFoot}>
        <b>{p.name}</b>
        <ul>
          {why.map((w) => (
            <li key={w}>
              <i>
                <TickIcon />
              </i>
              {cap(w)}
            </li>
          ))}
        </ul>
        <div className={a.pickBuy}>
          <span>{money(p.price)}</span>
          <span className={a.addBtn} data-done={added ? "" : undefined}>
            {added ? "Added" : "Add"}
          </span>
        </div>
      </div>
    </li>
  );
}
