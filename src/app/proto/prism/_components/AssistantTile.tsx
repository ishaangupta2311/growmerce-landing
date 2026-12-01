"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { refine, search } from "@/components/proto/search-engine";
import s from "../prism.module.css";
import { CheckIcon } from "./icons";
import Reveal from "./Reveal";
import Thumbs from "./Thumbs";

const FOLLOW = "only under $30";

/**
 * The assistant, as a chat: the first answer is on screen, the follow-up
 * types itself the first time the card is seen, and the engine refines.
 * Every bubble is in the layout from the start (hidden until its turn), so
 * the card keeps its final height and nothing below it moves.
 */
export default function AssistantTile() {
  const first = useMemo(() => search("gift for someone who loves coffee"), []);
  const second = useMemo(() => refine(first, FOLLOW), [first]);
  const ref = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState("");
  const [step, setStep] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timers: number[] = [];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const run = () => {
      if (reduced) {
        setTyped(FOLLOW);
        setStep(2);
        return;
      }
      for (let i = 1; i <= FOLLOW.length; i++) timers.push(window.setTimeout(() => setTyped(FOLLOW.slice(0, i)), 700 + i * 55));
      timers.push(window.setTimeout(() => setStep(1), 700 + FOLLOW.length * 55 + 300));
      timers.push(window.setTimeout(() => setStep(2), 700 + FOLLOW.length * 55 + 1100));
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        run();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
      timers = [];
    };
  }, []);

  return (
    <section className={`${s.section} ${s.sectionFlush}`} aria-label="The assistant">
      <div className={s.wrap}>
        <Reveal>
          <div ref={ref} className={`${s.spot} ${s.dark}`}>
            <div className={s.spotCopy}>
              <span className={`${s.eyebrow} ${s.warm} ${s.onDark}`}>
                <i />
                Assistant · built in
              </span>
              <h2 className={`${s.display} ${s.h2}`} style={{ marginTop: 18 }}>
                A shop assistant, built in.
              </h2>
              <p className={s.lede} style={{ color: "rgba(255,255,255,.72)", marginTop: 18, maxWidth: 400 }}>
                Follow-ups refine what&apos;s on screen instead of starting over.
              </p>
            </div>
            <div className={s.chatCol}>
              <div className={s.chat} aria-live="polite">
                <div className={`${s.bubble} ${s.bubbleYou}`}>{first.query}</div>
                <div className={`${s.bubble} ${s.bubbleBot}`}>
                  {first.message}
                  <Thumbs products={first.products} small />
                </div>
                <div className={`${s.bubble} ${s.bubbleYou} ${typed ? s.bubbleIn : s.bubbleWait}`}>
                  {typed || FOLLOW}
                  {typed && step === 0 ? <i className={s.caret} style={{ background: "#fff" }} /> : null}
                </div>
                <div className={`${s.bubble} ${s.bubbleBot} ${step >= 1 ? s.bubbleIn : s.bubbleWait}`}>
                  <span className={step === 2 ? undefined : s.pending}>
                    {second.message}
                    <Thumbs products={second.products} small />
                  </span>
                  {step === 1 ? (
                    <span className={s.thinking} aria-hidden>
                      …
                    </span>
                  ) : null}
                </div>
                <div className={s.chatInput}>
                  <span>Ask a follow-up</span>
                  <CheckIcon />
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
