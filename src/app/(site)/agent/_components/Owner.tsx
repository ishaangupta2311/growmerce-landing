"use client";

import type { CSSProperties } from "react";
import { CheckIcon, SearchIcon } from "../../_components/icons";
import { PLUSH, Slate } from "../../_tools/bits";
import { useScene } from "../../_tools/hooks";
import Mascot3D from "../../_tools/Mascot3D";
import { ASSISTANT, CONVERSATIONS, INSTRUCTIONS, LOOKS, NAMES, OFFER, SCENES, TRANSCRIPT } from "./copy";
import { Way } from "./Visit";
import { Pill } from "./widget";
import t from "../../_tools/tools.module.css";
import a from "../agent.module.css";

/* The cut to the owner's side: the same visit, now as something to read,
   and then the three things the owner sets. */

/* 05. Rows land one by one, the newest opens; it rests on its lines, done once the last has come in. */
const READ = [600, 380, 380, 380, 380, 800] as const;
export function Read() {
  const { ref, beat, marks, steps, attrs } = useScene(READ, 2900);
  const rows = beat >= 1 && beat <= 6 ? Math.min(beat, CONVERSATIONS.length) : 0;
  /* The newest opens once the list has landed, and stays open: the scene rests here. */
  const open = beat === 6;
  const picked = beat >= 5 && beat <= 6;
  const sc = SCENES.read;
  return (
    <section ref={ref} id={sc.id} className={`${t.scene} ${t.cut} ${a.read}`} data-em-tone="ink" {...attrs}>
      <div className={`${t.wrap} ${t.sceneIn}`}>
        <div className={t.copy}>
          <Slate n="Cut to">Your side of the counter</Slate>
          <h2 className={t.h2}>{sc.title}</h2>
          {steps}
        </div>
        <div className={t.art}>
          <div className={a.inbox}>
            <div className={a.inboxList}>
              <p className={a.inboxTitle}>Conversations</p>
              <p className={a.inboxFind}>
                <SearchIcon />
                Find a question
              </p>
              <ol>
                {CONVERSATIONS.map((c, i) => (
                  <li key={c.q} className={a.row} data-on={rows > i ? "" : undefined} data-picked={picked && i === 0 ? "" : undefined}>
                    <span className={a.rowQ}>{c.q}</span>
                    <span className={a.rowHow} data-how={c.how}>
                      {c.how}
                    </span>
                    <span className={a.rowWhen}>{c.when}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className={a.inboxOpen} data-on={open ? "" : undefined}>
              <p className={a.openTop}>
                <b>{CONVERSATIONS[0].q}</b>
                <span>
                  {CONVERSATIONS[0].how} · {CONVERSATIONS[0].when}
                </span>
              </p>
              <ol>
                {TRANSCRIPT.map((l, i) => (
                  <li key={i} className={a.turn} data-who={l.who} style={{ "--k": i } as CSSProperties}>
                    <span className={a.turnWho}>{l.who}</span>
                    <span className={a.turnTx}>{l.text}</span>
                    {l.note ? <span className={a.turnNote}>{l.note}</span> : null}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
      <Way k="read" />
      {marks}
    </section>
  );
}

/* 06. A name is typed, the look changes twice, the instructions are typed; it rests on saved. */
const YOURS = [700, 1500, 1200, 1200, 2400] as const;
export function Yours() {
  const { ref, beat, loop, marks, steps, attrs } = useScene(YOURS);
  const name = NAMES[loop % NAMES.length];
  const named = beat >= 1 && beat <= 5;
  const look = beat === 2 ? 1 : beat >= 3 && beat <= 5 ? 2 : 0;
  const told = beat >= 4 && beat <= 5;
  const saved = beat === 5;
  const sc = SCENES.yours;
  return (
    <section ref={ref} id={sc.id} className={`${t.scene} ${t.sand} ${t.flip} ${a.yours}`} data-em-tone="bone" {...attrs}>
      <div className={`${t.wrap} ${t.sceneIn}`}>
        <div className={t.copy}>
          <Slate n="06">{sc.name}</Slate>
          <h2 className={t.h2}>{sc.title}</h2>
          {steps}
        </div>
        <div className={t.art}>
          <div className={a.yoursArt}>
            <div className={a.settings}>
              <p className={a.setTitle}>
                Settings
                <span className={a.saved} data-on={saved ? "" : undefined}>
                  <CheckIcon />
                  Saved
                </span>
              </p>
              <div className={a.field} data-focus={beat === 1 ? "" : undefined}>
                <span className={a.label}>Assistant’s name</span>
                <span className={a.input}>
                  {named ? <Typed key={`${name}-${loop}`} text={name} step={170} /> : null}
                  <i className={a.caret} aria-hidden />
                </span>
              </div>
              <div className={a.field} data-focus={beat === 2 || beat === 3 ? "" : undefined}>
                <span className={a.label}>Look</span>
                <span className={a.swatches}>
                  {LOOKS.map((l, i) => (
                    <i key={l.name} data-on={i === look ? "" : undefined} style={{ background: l.bg }} title={l.name} />
                  ))}
                  <span>{LOOKS[look].name}</span>
                </span>
              </div>
              <div className={a.field} data-focus={beat === 4 ? "" : undefined}>
                <span className={a.label}>Instructions</span>
                <span className={`${a.input} ${a.inputTall}`}>
                  {told ? <Typed key={`rule-${loop}`} text={INSTRUCTIONS} step={42} /> : null}
                  <i className={a.caret} aria-hidden />
                </span>
              </div>
              <div className={a.field}>
                <span className={a.label}>Current offers</span>
                <span className={a.input}>
                  {OFFER.code} · {OFFER.big.toLowerCase()} {OFFER.small}
                </span>
              </div>
            </div>
            <div className={a.preview}>
              <span className={a.previewK}>On your store</span>
              {/* MASCOT-3D SLOT, filled: the page's one WebGL canvas. It mounts when the scene first plays, waves, and hops each time the settings are saved. */}
              <Mascot3D className={a.previewPlush} still={`${PLUSH}/p-wave.webp`} alt="" on={attrs["data-on"] !== undefined} greet expression="happy" action={saved ? "hop" : "idle"} actionKey={loop} lookAtPointer />
              <Pill mode="idle" name={beat >= 2 && beat <= 5 ? name : ASSISTANT} style={{ "--pill-bg": LOOKS[look].bg } as CSSProperties} />
            </div>
          </div>
        </div>
      </div>
      <Way k="yours" />
      {marks}
    </section>
  );
}

/** Letters that appear one at a time, like someone typing into a field. */
function Typed({ text, step }: { text: string; step: number }) {
  return (
    <span aria-label={text}>
      {Array.from(text).map((ch, i) => (
        <span key={i} aria-hidden className={a.key} style={{ "--d": `${150 + i * step}ms` } as CSSProperties}>
          {ch}
        </span>
      ))}
    </span>
  );
}
