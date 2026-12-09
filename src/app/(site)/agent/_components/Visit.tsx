"use client";

import type { ReactNode } from "react";
import { productImage } from "@/components/proto/catalog";
import { CheckIcon } from "../../_components/icons";
import { Next, PLUSH, Slate, Words } from "../../_tools/bits";
import { useScene } from "../../_tools/hooks";
import { ASKS, COMPARE, EARBUDS, HEADPHONES, nextOf, SAYS, SCENES, type SceneKey } from "./copy";
import { Bubble, ChatCard, PCard, Pill, Said, Store, Tick } from "./widget";
import t from "../../_tools/tools.module.css";
import a from "../agent.module.css";

/* One shopper's visit, in four scenes. Each scene is a short script: a list
   of beats with how long each one holds. The scene's clock runs only while
   it is in the middle of the screen. The script plays once and rests on its
   last beat, the finished frame, and then the way on to the next scene shows. */

function Copy({ k, n, steps }: { k: SceneKey; n: number; steps?: ReactNode }) {
  const sc = SCENES[k];
  return (
    <div className={t.copy}>
      <Slate n={`0${n}`}>{sc.name}</Slate>
      <h2 className={t.h2}>{sc.title}</h2>
      {sc.line ? <p className={t.line}>{sc.line}</p> : null}
      {steps}
    </div>
  );
}

/** The way on, at the foot of a scene once it has played. */
export function Way({ k }: { k: SceneKey }) {
  const next = nextOf(k);
  return (
    <Next to={next.id} n={next.n}>
      {next.name}
    </Next>
  );
}

/* 01. The tap: wait, a finger lands, the pill listens, the words arrive; it rests on the heard words. */
const TAP = [1500, 700, 900, 2500] as const;
export function Tap() {
  const { ref, beat, marks, steps, attrs } = useScene(TAP);
  const heard = beat >= 3 && beat <= 4;
  return (
    <section ref={ref} id={SCENES.tap.id} className={`${t.scene} ${a.tap}`} data-em-tone="bone" {...attrs}>
      <div className={`${t.wrap} ${t.sceneIn}`}>
        <Copy k="tap" n={1} steps={steps} />
        <div className={t.art}>
          <Store>
            <div className={a.dock}>
              <Pill mode={beat >= 2 && beat <= 4 ? "listening" : "idle"} />
              <i className={a.finger} data-on={beat === 1 ? "" : undefined} aria-hidden />
            </div>
            <div className={a.heard} data-on={heard ? "" : undefined}>
              {heard ? <Said text={ASKS.need} live className={a.saidBig} /> : <Said text={ASKS.need} className={a.saidBig} />}
            </div>
          </Store>
        </div>
      </div>
      <Way k="tap" />
      {marks}
    </section>
  );
}

/* 02. The answer: one sec, the first, the second; it rests on both and the offer to compare, then listens for the reply. */
const POINT = [1100, 2500, 2500] as const;
export function Point() {
  const { ref, beat, done, marks, steps, attrs } = useScene(POINT, 1200);
  const ring = beat === 1 ? [HEADPHONES.id] : beat === 2 || beat === 3 ? [HEADPHONES.id, EARBUDS.id] : [];
  const pointer = beat === 1 ? HEADPHONES.id : beat === 2 || beat === 3 ? EARBUDS.id : null;
  const say = beat === 1 ? SAYS.first : beat === 2 ? SAYS.second : beat === 3 ? SAYS.both : null;
  return (
    <section ref={ref} id={SCENES.point.id} className={`${t.scene} ${t.sand} ${t.flip} ${a.point}`} data-em-tone="bone" {...attrs}>
      <div className={`${t.wrap} ${t.sceneIn}`}>
        <Copy k="point" n={2} steps={steps} />
        <div className={t.art}>
          <Store ring={ring} pointer={pointer}>
            <div className={a.dock}>
              {say ? (
                <Bubble key={say} className={a.caption}>
                  <Words text={say} step={70} />
                </Bubble>
              ) : null}
              <Pill mode={beat === 0 ? "thinking" : done ? "listening" : "speaking"} />
            </div>
          </Store>
        </div>
      </div>
      <Way k="point" />
      {marks}
    </section>
  );
}

/* 03. The choice: the question, then four facts tick in, the verdict; it rests on the verdict. */
const CHOICE = [700, 2000, 520, 520, 520, 520, 2600] as const;
export function Choice() {
  const { ref, beat, marks, steps, attrs } = useScene(CHOICE);
  const asked = beat >= 1 && beat <= 7;
  const ticks = beat >= 2 && beat <= 7 ? Math.min(beat - 1, 4) : 0;
  const answered = beat >= 6 && beat <= 7;
  return (
    <section ref={ref} id={SCENES.choice.id} className={`${t.scene} ${a.choice}`} data-em-tone="bone" {...attrs}>
      <div className={`${t.wrap} ${t.sceneIn}`}>
        <Copy k="choice" n={3} steps={steps} />
        <div className={t.art}>
          <div className={a.choiceArt}>
            <div className={a.heard} data-on={asked ? "" : undefined}>
              {asked ? <Said text={ASKS.which} live={beat === 1} /> : <Said text={ASKS.which} />}
            </div>
            <ChatCard mood={answered ? "talk" : "think"}>
              <div className={a.pair}>
                {COMPARE.map((c, i) => (
                  <PCard key={c.product.id} product={c.product}>
                    {c.facts.map((f, k) => (
                      /* Facts tick in across the pair: left, right, left, right. */
                      <Tick key={f} on={ticks > k * 2 + i}>
                        {f}
                      </Tick>
                    ))}
                  </PCard>
                ))}
              </div>
              <div className={a.verdict} data-on={answered ? "" : undefined}>
                <Bubble>{answered && beat === 6 ? <Words text={SAYS.verdict} step={95} /> : SAYS.verdict}</Bubble>
              </div>
            </ChatCard>
            <span className={a.thinker} aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${PLUSH}/e-thinking.webp`} alt="" loading="lazy" width={900} height={900} data-on={answered ? undefined : ""} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${PLUSH}/e-happy.webp`} alt="" loading="lazy" width={900} height={900} data-on={answered ? "" : undefined} />
            </span>
          </div>
        </div>
      </div>
      <Way k="choice" />
      {marks}
    </section>
  );
}

/* 04. The cart: wait, the ask, the headphones fly; it rests on the count ticked and the card landed. */
const CART = [900, 2300, 900] as const;
export function Cart() {
  const { ref, beat, marks, steps, attrs } = useScene(CART);
  const asked = beat >= 1 && beat <= 3;
  const added = beat === 3;
  return (
    <section ref={ref} id={SCENES.cart.id} className={`${t.scene} ${t.sand} ${t.flip} ${a.cart}`} data-em-tone="bone" {...attrs}>
      <div className={`${t.wrap} ${t.sceneIn}`}>
        <Copy k="cart" n={4} steps={steps} />
        <div className={t.art}>
          <Store cart={added ? 1 : 0} fly={beat === 2} ring={asked ? [HEADPHONES.id] : []}>
            <div className={a.heard} data-on={asked ? "" : undefined}>
              {asked ? <Said text={ASKS.add} live={beat === 1} /> : <Said text={ASKS.add} />}
            </div>
            <div className={a.added} data-on={added ? "" : undefined}>
              <p className={a.addedTop}>
                <i>
                  <CheckIcon />
                </i>
                Added to your cart
              </p>
              <div className={a.addedItem}>
                <span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={productImage(HEADPHONES.id)} alt="" loading="lazy" width={512} height={512} />
                </span>
                <div>
                  <b>{HEADPHONES.name}</b>
                  <span>Qty 1</span>
                </div>
              </div>
              <span className={a.checkout}>Check out</span>
            </div>
            <span className={a.thumbs} data-on={added ? "" : undefined} aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${PLUSH}/p-thumbs-up.webp`} alt="" loading="lazy" width={900} height={900} />
            </span>
          </Store>
        </div>
      </div>
      <Way k="cart" />
      {marks}
    </section>
  );
}
