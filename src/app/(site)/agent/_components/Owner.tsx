"use client";

import type { CSSProperties } from "react";
import { CheckIcon, SearchIcon } from "../../_components/icons";
import { PLUSH, Slate } from "../../_tools/bits";
import { useScene } from "../../_tools/hooks";
import Mascot3D from "../../_tools/Mascot3D";
import { ASSISTANT, CONVERSATIONS, INSTRUCTIONS, LOOKS, NAMES, NUMBERS, OFFER, SCENES, sceneNo, TRANSCRIPT } from "./copy";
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

/* Conversations per day over the month, this period and the one before: a
   demo store's, rising, busiest at weekends. They add up to the summary's
   412 conversations and 24% rise (332 before). Fixed numbers, so the server
   and the browser draw the same chart. */
const PER_DAY = [8, 10, 9, 11, 13, 16, 14, 10, 11, 11, 11, 14, 17, 15, 11, 11, 13, 12, 16, 19, 18, 12, 13, 15, 14, 18, 21, 19, 14, 16];
const BEFORE = [7, 8, 7, 10, 11, 13, 11, 8, 9, 8, 11, 12, 14, 11, 9, 9, 11, 10, 13, 15, 13, 10, 11, 11, 12, 15, 16, 14, 11, 12];
const CHART = { w: 320, h: 120, top: 23 };
function line(values: number[]) {
  const step = CHART.w / (values.length - 1);
  const y = (v: number) => CHART.h - (v / CHART.top) * CHART.h;
  return values.map((v, i) => `${i ? "L" : "M"}${(i * step).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
}
const NOW_LINE = line(PER_DAY);
const NOW_AREA = `${NOW_LINE} L${CHART.w} ${CHART.h} L0 ${CHART.h} Z`;
const BEFORE_LINE = line(BEFORE);

/* 06. The numbers: the dashboard opens, the month's summary lands, the chart
   draws, the things worth doing come in one by one, the reasons fill. */
const NUMBERS_BEATS = [600, 1500, 1500, 1500] as const;
export function Numbers() {
  const { ref, beat, marks, steps, attrs } = useScene(NUMBERS_BEATS, 1200);
  const sc = SCENES.numbers;
  const on = (b: number) => (beat >= b ? "" : undefined);
  return (
    <section ref={ref} id={sc.id} className={`${t.scene} ${t.cut} ${a.numbers}`} data-em-tone="ink" {...attrs}>
      <div className={`${t.wrap} ${t.sceneIn}`}>
        <div className={t.copy}>
          <Slate n={sceneNo("numbers")}>{sc.name}</Slate>
          <h2 className={t.h2}>{sc.title}</h2>
          {steps}
        </div>
        <div className={t.art}>
          <div className={a.dash}>
            <div className={a.dashTop}>
              <div className={a.dashSum}>
                <div className={a.dashWho}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${PLUSH}/e-happy.webp`} alt="" width={900} height={900} loading="lazy" />
                  <p>
                    <b>
                      {ASSISTANT}’s last {NUMBERS.days} days
                    </b>
                    <span className={a.dashLive}>
                      <i aria-hidden />
                      Last conversation 2 min ago
                    </span>
                  </p>
                </div>
                <p className={a.dashLine} data-on={on(1)}>
                  {ASSISTANT} talked with shoppers in <b>{NUMBERS.conversations}</b> for <b>{NUMBERS.time}</b> and put <b className={a.dashMoney}>{NUMBERS.value}</b> of products in their carts.
                </p>
                <dl className={a.dashFacts} data-on={on(1)}>
                  {NUMBERS.facts.map(([n, what], i) => (
                    <div key={what} style={{ "--k": i } as CSSProperties}>
                      <dt>{n}</dt>
                      <dd>{what}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className={a.dashChart} data-on={on(2)}>
                <p className={a.dashHead}>
                  <b>Conversations per day</b>
                  <span className={a.dashUp}>↑ {NUMBERS.change}</span>
                </p>
                <svg viewBox={`0 0 ${CHART.w} ${CHART.h}`} preserveAspectRatio="none" aria-hidden>
                  <defs>
                    <linearGradient id="dash-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#fd571e" stopOpacity="0.28" />
                      <stop offset="1" stopColor="#fd571e" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path className={a.dashBefore} d={BEFORE_LINE} pathLength={1} />
                  <path className={a.dashArea} d={NOW_AREA} fill="url(#dash-fill)" />
                  <path className={a.dashNow} d={NOW_LINE} pathLength={1} />
                </svg>
                <p className={a.dashLegend}>
                  <span>
                    <i />
                    This period
                  </span>
                  <span>
                    <i data-before />
                    Previous {NUMBERS.days} days
                  </span>
                </p>
              </div>
            </div>
            <div className={a.dashLow}>
              <div className={a.dashWorth}>
                <p className={a.dashHead}>
                  <b>Worth doing this week</b>
                  <span>Ranked by how many chats it came up in</span>
                </p>
                <ol>
                  {NUMBERS.worth.map((w, i) => (
                    <li key={w.title} className={a.act} data-on={on(3)} style={{ "--k": i } as CSSProperties}>
                      <span className={a.chip} data-tone={w.tone}>
                        {w.chip}
                      </span>
                      <b>{w.title}</b>
                      <span className={a.actWhy}>
                        {w.why}
                        {w.trend ? <em> · {w.trend}</em> : null}
                      </span>
                      <span className={a.actDo}>{w.action}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className={a.dashReasons} data-on={on(4)}>
                <p className={a.dashHead}>
                  <b>Reasons to chat</b>
                </p>
                <ul>
                  {NUMBERS.reasons.map(([what, share], i) => (
                    <li key={what} style={{ "--share": `${share}%`, "--k": i } as CSSProperties}>
                      <span>{what}</span>
                      <i aria-hidden>
                        <i />
                      </i>
                      <span className={a.pct}>{share}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Way k="numbers" />
      {marks}
    </section>
  );
}

/* 07. A name is typed, the look changes twice, the instructions are typed; it rests on saved. */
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
          <Slate n={sceneNo("yours")}>{sc.name}</Slate>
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
