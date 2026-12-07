"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { SAMPLE_FOLLOW_UPS, type SearchOutcome } from "@/components/proto/search-engine";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import Phone from "./Phone";
import Reveal from "./Reveal";
import StoreScreen from "./screens/StoreScreen";
import { Arrow } from "./icons";
import { reducedMotion, useInView, useTimers } from "./motion";
import base from "../daylight.module.css";
import styles from "../growsearch.module.css";

const OPENING = "gift for someone who loves coffee";
const FOLLOW = "only under $30";
/* Bubbles kept on screen: the last two turns. */
const KEEP = 4;

/**
 * The assistant: a conversation beside the phone. It opens with the coffee
 * search, then the follow-up types itself and the phone narrows to three.
 * The visitor can type their own follow-up at any point.
 *
 * The chat is a fixed-height card with its own scroll, so a turn landing (or
 * the demo starting over) never moves the page under the reader.
 */
export default function Assistant() {
  const root = useRef<HTMLElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const onScreen = useInView(root, 0.35, false);
  const { state, submit, followUp, takeOver } = useDemoSearch({ autoplay: false, log: false, aiDelay: 420 });
  const { thread, outcome, phase } = state;
  const { later, clear } = useTimers();
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [own, setOwn] = useState(false);
  const started = useRef(false);

  /* The script: search, wait, type the follow-up, refine, rest, repeat. */
  useEffect(() => {
    if (!onScreen || own || started.current) return;
    started.current = true;
    const run = () => {
      clear();
      submit(OPENING);
      const speed = reducedMotion() ? 0 : 55;
      later(() => {
        setTyping(true);
        for (let i = 1; i <= FOLLOW.length; i++) later(() => setDraft(FOLLOW.slice(0, i)), i * speed);
        later(() => {
          setTyping(false);
          setDraft("");
          followUp(FOLLOW);
          later(run, 7000);
        }, FOLLOW.length * speed + 500);
      }, 2600);
    };
    run();
    return clear;
  }, [onScreen, own, submit, followUp, later, clear]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    clear();
    setOwn(true);
    setTyping(false);
    setDraft("");
    takeOver();
    followUp(t);
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
  };

  const turns: { who: "me" | "bot"; text: string; key: string }[] = [];
  thread.forEach((o: SearchOutcome, i) => {
    turns.push({ who: "me", text: i === 0 ? o.query : o.query.replace(thread[i - 1].query, "").trim() || o.query, key: `q${i}` });
    turns.push({ who: "bot", text: o.message, key: `a${i}` });
  });
  const shown = turns.slice(-KEEP);
  /* The phone's search bar shows what was last said to it. */
  const latest = [...turns].reverse().find((t) => t.who === "me")?.text ?? OPENING;

  /* New turns scroll the log to its end, inside its own box. */
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns.length, typing, draft]);

  return (
    <section ref={root} className={`${base.wrap} ${base.section}`} aria-labelledby="dl-assist-title">
      <div className={styles.assistant}>
        <div>
          <Reveal>
            <h2 id="dl-assist-title" className={`${base.display}`} style={{ fontSize: "clamp(38px, 4.4vw, 64px)", maxWidth: "12ch" }}>
              A shop assistant, built in.
            </h2>
            <p className={base.lede} style={{ marginTop: 18, maxWidth: "42ch" }}>
              “Only under $30”, “in black”, “cheapest first”: follow-ups refine what&apos;s on screen.
            </p>
          </Reveal>
          <div className={styles.chat}>
            <div ref={log} className={styles.chatLog} data-lenis-prevent aria-live="polite">
              {shown.map((t) => (
                <div key={t.key} className={`${styles.bubble} ${t.who === "me" ? styles.me : styles.bot}`}>
                  {t.who === "bot" ? <b>Growsearch</b> : null}
                  {t.text}
                </div>
              ))}
              {typing ? (
                <div className={`${styles.bubble} ${styles.me}`} aria-hidden>
                  {draft}
                  <span style={{ display: "inline-block", width: 1.5, height: 14, background: "#fff", marginLeft: 2, verticalAlign: -2 }} />
                </div>
              ) : null}
            </div>
            <form className={styles.compose} onSubmit={onSubmit}>
              <input
                value={typing ? "" : draft}
                onChange={(e) => {
                  setOwn(true);
                  clear();
                  setTyping(false);
                  setDraft(e.target.value);
                }}
                onFocus={() => {
                  setOwn(true);
                  clear();
                  setTyping(false);
                }}
                placeholder="Ask a follow-up"
                aria-label="Ask the assistant a follow-up"
              />
              <button type="submit" aria-label="Send">
                <Arrow />
              </button>
            </form>
            <div className={styles.suggest}>
              {SAMPLE_FOLLOW_UPS.map((f) => (
                <button key={f} type="button" className={base.chip} onClick={() => send(f)}>
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>
        <Reveal delay={120} className={styles.assistantPhone}>
          <Phone>
            <StoreScreen input={typing ? draft : latest} phase={phase === "idle" ? "ai" : phase} outcome={outcome} max={4} />
          </Phone>
        </Reveal>
      </div>
    </section>
  );
}
