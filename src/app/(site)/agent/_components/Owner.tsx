"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "../../_components/hooks";
import { CheckIcon } from "../../_components/icons";
import { PLUSH, Slate } from "../../_tools/bits";
import { useScene } from "../../_tools/hooks";
import Mascot3D from "../../_tools/Mascot3D";
import { productThumb } from "@/components/proto/catalog";
import { ASSISTANT, DASHBOARD, INSTRUCTIONS, LOOKS, NAMES, NUMBERS, OFFER, SCENES, sceneNo } from "./copy";
import { Pill } from "./widget";
import t from "../../_tools/tools.module.css";
import a from "../agent.module.css";

/* The cut to the owner's side: what the month's conversations add up to,
   and then the three things the owner sets. */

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

/* The same month by weekday and hour (Monday first, the store's time): a
   day's shape, evenings busiest and weekends busier, scaled to the 412
   conversations. Worked out once, the same on the server and the browser. */
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const HEAT = (() => {
  const hour = [0.2, 0.1, 0.05, 0.03, 0.03, 0.05, 0.15, 0.35, 0.55, 0.6, 0.62, 0.7, 0.85, 0.8, 0.6, 0.55, 0.6, 0.75, 0.95, 1.3, 1.5, 1.4, 1, 0.5];
  const day = [0.8, 0.85, 0.85, 0.9, 1, 1.2, 1.35];
  const raw = day.map((d, di) => hour.map((h, hi) => h * d * (0.85 + ((di * 7 + hi * 13) % 5) * 0.06)));
  const sum = raw.flat().reduce((x, y) => x + y, 0);
  const exact = raw.map((r) => r.map((v) => (v / sum) * 412));
  const heat = exact.map((r) => r.map(Math.floor));
  /* Largest remainders take the counts left over, so the month adds up. */
  const left = 412 - heat.flat().reduce((x, y) => x + y, 0);
  exact
    .flatMap((r, d) => r.map((v, h) => ({ d, h, rest: v - Math.floor(v) })))
    .sort((x, y) => y.rest - x.rest)
    .slice(0, left)
    .forEach(({ d, h }) => heat[d][h]++);
  return heat;
})();
const HEAT_MAX = Math.max(...HEAT.flat());
const level = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / HEAT_MAX) * 4)));
const hourName = (h: number) => (h === 0 ? "12 am" : h === 12 ? "12 pm" : h < 12 ? `${h} am` : `${h - 12} pm`);
const hourShort = (h: number) => (h === 0 || h === 24 ? "12a" : h === 12 ? "12p" : h < 12 ? `${h}a` : `${h - 12}p`);
/* The busiest three-hour stretch of the week, read as the app reads it (its busiest()). */
const BUSY = (() => {
  const total = HEAT.flat().reduce((x, y) => x + y, 0);
  const byHour = Array.from({ length: 24 }, (_, h) => HEAT.reduce((n, d) => n + d[h], 0));
  let start = 0;
  let best = -1;
  for (let h = 0; h < 24; h++) {
    const n = byHour[h] + byHour[(h + 1) % 24] + byHour[(h + 2) % 24];
    if (n > best) {
      best = n;
      start = h;
    }
  }
  const totals = HEAT.map((d) => d.reduce((x, y) => x + y, 0));
  const part = start >= 5 && start < 11 ? "Mornings" : start >= 11 && start < 16 ? "Afternoons" : start >= 16 && start < 22 ? "Evenings" : "Late nights";
  const end = (start + 3) % 24;
  const window = start < 12 === end < 12 && end !== 0 ? `${hourName(start).replace(/ (am|pm)$/, "")}–${hourName(end)}` : `${hourName(start)}–${hourName(end)}`;
  return { part, window, share: Math.round((best / total) * 100), day: DAYS[totals.indexOf(Math.max(...totals))] };
})();

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

type On = "" | undefined;

/* The parts of the app's Home, each as a card. `on` lands what is in it. */
function Month({ on, fill }: { on: On; fill: string }) {
  return (
    <div className={`${a.card} ${a.month}`}>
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
        <p className={a.dashLine} data-on={on}>
          {ASSISTANT} talked with shoppers in <b>{NUMBERS.conversations}</b> for <b>{NUMBERS.time}</b> and put <b className={a.dashMoney}>{NUMBERS.value}</b> of products in their carts.
        </p>
        <dl className={a.dashFacts} data-on={on}>
          {NUMBERS.facts.map(([n, what], i) => (
            <div key={what} style={{ "--k": i } as CSSProperties}>
              <dt>{n}</dt>
              <dd>{what}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={a.dashChart} data-on={on}>
        <p className={a.dashHead}>
          <b>Conversations per day</b>
          <span className={a.dashUp}>↑ {NUMBERS.change}</span>
        </p>
        <svg viewBox={`0 0 ${CHART.w} ${CHART.h}`} preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fd571e" stopOpacity="0.28" />
              <stop offset="1" stopColor="#fd571e" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className={a.dashBefore} d={BEFORE_LINE} pathLength={1} />
          <path className={a.dashArea} d={NOW_AREA} fill={`url(#${fill})`} />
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
  );
}

function Worth({ on }: { on: On }) {
  return (
    <div className={`${a.card} ${a.worth}`}>
      <p className={a.dashHead}>
        <b>Worth doing this week</b>
        <span>Ranked by how many chats it came up in</span>
      </p>
      <ol>
        {NUMBERS.worth.map((w, i) => (
          <li key={w.title} className={a.act} data-on={on} style={{ "--k": i } as CSSProperties}>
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
  );
}

function Sell({ on }: { on: On }) {
  return (
    <div className={`${a.card} ${a.sell}`} data-on={on}>
      <p className={a.dashHead}>
        <b>Selling through {ASSISTANT}</b>
        <span>Most added to cart</span>
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col" data-phone="off">
              Shown in
            </th>
            <th scope="col">Added in</th>
            <th scope="col">In carts</th>
          </tr>
        </thead>
        <tbody>
          {NUMBERS.selling.map(({ product: p, shown, added }, i) => {
            const rate = Math.round((added / shown) * 100);
            return (
              <tr key={p.id} style={{ "--k": i, "--rate": `${rate}%` } as CSSProperties}>
                <td>
                  <span className={a.prod}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={productThumb(p.id)} alt="" width={256} height={256} loading="lazy" />
                    <span>
                      <b>{p.name}</b>
                      <span>{money(p.price)}</span>
                    </span>
                  </span>
                </td>
                <td data-phone="off">{shown}</td>
                <td>
                  <span className={a.rate}>
                    {added}
                    <i aria-hidden>
                      <i />
                    </i>
                    <span>{rate}%</span>
                  </span>
                </td>
                <td className={a.inCarts}>{money(added * p.price)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Stuck({ on }: { on: On }) {
  return (
    <div className={`${a.card} ${a.stuck}`} data-on={on}>
      <p className={a.dashHead}>
        <b>Shown a lot, never added</b>
        <span>Worth a look</span>
      </p>
      <ul>
        {NUMBERS.stuck.map(({ product: p, shown }, i) => (
          <li key={p.id} style={{ "--k": i } as CSSProperties}>
            <span className={a.prod}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={productThumb(p.id)} alt="" width={256} height={256} loading="lazy" />
              <span>
                <b>{p.name}</b>
                <span>{money(p.price)}</span>
              </span>
            </span>
            <span className={a.stuckN}>
              <b>{shown}</b> chats
            </span>
          </li>
        ))}
      </ul>
      <p className={a.hint}>Shown often but never added. Check the price, photos and description.</p>
    </div>
  );
}

function Busy({ on }: { on: On }) {
  return (
    <div className={`${a.card} ${a.busy}`} data-on={on}>
      <div className={a.callout}>
        <p>
          <b>{BUSY.part}</b>
          <span>
            Busiest {BUSY.window}, most on {BUSY.day}s
          </span>
        </p>
        <p>
          <b>{BUSY.share}%</b>
          <span>of conversations start {BUSY.window}</span>
        </p>
      </div>
      <div className={a.heat} role="img" aria-label={`Conversations by weekday and hour: busiest ${BUSY.window}, most on ${BUSY.day}s.`}>
        {HEAT.map((d, di) => (
          <div key={di} className={a.heatRow}>
            <span>{DAYS[di].slice(0, 3)}</span>
            {d.map((n, h) => (
              <i key={h} data-l={level(n)} style={{ "--h": h } as CSSProperties} />
            ))}
          </div>
        ))}
        <div className={`${a.heatRow} ${a.heatHours}`}>
          <span />
          {Array.from({ length: 24 }, (_, h) => (
            <span key={h}>{h % 6 === 0 ? hourShort(h) : ""}</span>
          ))}
        </div>
      </div>
      <p className={a.heatKey} aria-hidden>
        Fewer
        {[0, 1, 2, 3, 4].map((l) => (
          <i key={l} data-l={l} />
        ))}
        More
      </p>
    </div>
  );
}

function Reasons({ on }: { on: On }) {
  return (
    <div className={`${a.card} ${a.reasons}`} data-on={on}>
      <p className={a.dashHead}>
        <b>Reasons to chat</b>
        <span>A conversation can have more than one</span>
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
  );
}

function Words({ on }: { on: On }) {
  return (
    <div className={`${a.card} ${a.words}`} data-on={on}>
      <p className={a.dashHead}>
        <b>In shoppers’ own words</b>
        <span>Latest conversations</span>
      </p>
      <ul>
        {NUMBERS.quotes.map((q, i) => (
          <li key={q.text} style={{ "--k": i } as CSSProperties}>
            <blockquote>“{q.text}”</blockquote>
            <span className={a.voiceMeta}>
              <span>{q.voice ? "Voice" : "Text"}</span>
              <span>{q.when}</span>
              <span className={a.chip} data-tone={q.outcome.tone}>
                {q.outcome.text}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* The steps: the app's best parts, one to a scroll, then all of it. */
const STEPS: { name: string; card: (on: On) => ReactNode }[] = [
  { name: DASHBOARD[0], card: (on) => <Month on={on} fill="dash-fill-step" /> },
  { name: DASHBOARD[1], card: (on) => <Worth on={on} /> },
  { name: DASHBOARD[2], card: (on) => <Sell on={on} /> },
  { name: DASHBOARD[3], card: (on) => <Stuck on={on} /> },
  { name: DASHBOARD[4], card: (on) => <Busy on={on} /> },
];
const two = (n: number) => String(n).padStart(2, "0");

/* 05. Cut to the owner's side: the app's Home, a part at a time. The scene
   pins and each scroll brings on the next of its best parts: the month,
   what is worth doing, what sells, what is shown but never added, when
   shoppers come. Then it lets go, and the whole Home scrolls up under it,
   at a glance. With reduced motion there are no steps, only the Home. */
export function Numbers() {
  const { ref, attrs } = useScene<HTMLElement>([]);
  const reduced = useReducedMotion();
  const steps = !reduced;
  const [step, setStep] = useState(0);
  const [glance, setGlance] = useState(false);
  const stepsRef = useRef<HTMLDivElement>(null);
  const glanceRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);

  /* The step that is on is the one whose marker is across the middle of the screen. */
  useEffect(() => {
    const box = stepsRef.current;
    if (!box) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    box.querySelectorAll("[data-step]").forEach((m) => io.observe(m));
    return () => io.disconnect();
  }, [steps]);

  /* Each card at the most of its full size that fits the stage's room, so a
     short window shows it whole. The card's own size is laid out at full
     size and the scale is only drawn, so this never feeds back into it. */
  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;
    const fit = () => {
      const max = parseFloat(getComputedStyle(deck).getPropertyValue("--max")) || 1;
      const room = deck.clientHeight;
      for (const slot of Array.from(deck.children) as HTMLElement[]) {
        const card = slot.firstElementChild as HTMLElement | null;
        if (!card || !card.offsetHeight) continue;
        slot.style.setProperty("--fit", String(Math.min(max, room / card.offsetHeight)));
      }
    };
    const ro = new ResizeObserver(fit);
    ro.observe(deck);
    for (const slot of Array.from(deck.children)) if (slot.firstElementChild) ro.observe(slot.firstElementChild);
    return () => ro.disconnect();
  }, [steps]);

  /* The whole Home lands once it is well on screen. */
  useEffect(() => {
    const el = glanceRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setGlance(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -30% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* One step per scroll, as on the home page (SnapZone): while the steps
     are pinned, the browser's own snapping rests the page on each step's
     marker, however hard the flick. It is on only between the first step
     and the last; resting on the last counts as past it, so the page runs
     on freely into the whole Home. Back up from the first, the stop a screen
     above (.stepOut, a stop only while pinned) takes the page out of the
     zone. Anywhere above the steps, snapping is light (proximity): it never
     holds the page and only pulls when a stop is close, but a flick that
     starts there already has the first step's stop in play, so it comes to
     rest there rather than past it. Off
     while a link glides the page. */
  useEffect(() => {
    const box = stepsRef.current;
    if (!box || !steps) return;
    const root = document.documentElement;
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = box.getBoundingClientRect();
      const glide = root.hasAttribute("data-glide");
      const pinned = r.top <= 1 && r.bottom > window.innerHeight + 1;
      const above = r.top > 1;
      const type = glide ? "" : pinned ? "y mandatory" : above ? "y proximity" : "";
      /* The stop above is only for leaving: on the way in it would catch the
         page just inside it and hand it back out, scroll after scroll. */
      if (box.hasAttribute("data-out") !== pinned) box.toggleAttribute("data-out", pinned);
      if (root.style.scrollSnapType !== type) root.style.scrollSnapType = type;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      root.style.scrollSnapType = "";
    };
  }, [steps]);

  const sc = SCENES.numbers;
  const seen = attrs["data-on"] !== undefined;
  const g: On = glance || !steps ? "" : undefined;
  return (
    <section ref={ref} className={`${t.scene} ${t.cut} ${a.numbers}`} data-em-tone="ink" data-steps={steps ? "" : undefined} {...attrs}>
      <div ref={stepsRef} className={a.steps} style={{ "--n": STEPS.length } as CSSProperties}>
        {steps ? <span className={a.stepOut} aria-hidden /> : null}
        {steps ? STEPS.map((_, i) => <span key={i} className={a.stepMark} data-step={i} style={{ "--i": i } as CSSProperties} aria-hidden />) : null}
        <div className={a.stage}>
          <div className={`${t.wrap} ${a.stageIn}`}>
            <div className={t.copy}>
              <Slate n="Cut to">Your side of the counter</Slate>
              <h2 className={t.h2}>{sc.title}</h2>
              <p className={t.line}>{sc.line}</p>
            </div>
            {steps ? (
              <div className={`${t.art} ${a.stageBody}`} aria-hidden>
                <ol className={a.stepList}>
                  {STEPS.map((st, i) => (
                    <li key={st.name} data-now={i === step ? "" : undefined} data-past={i < step ? "" : undefined}>
                      <b>{two(i + 1)}</b>
                      {st.name}
                    </li>
                  ))}
                </ol>
                <p className={a.stepNow}>
                  <b>{two(step + 1)}</b> / {two(STEPS.length)} · {STEPS[step].name}
                </p>
                <div ref={deckRef} className={a.deck}>
                  {STEPS.map((st, i) => (
                    <div key={st.name} className={a.deckCard} data-now={i === step ? "" : undefined} data-past={i < step ? "" : undefined}>
                      {st.card(seen && i <= step ? "" : undefined)}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <div ref={glanceRef} className={`${t.wrap} ${a.glance}`}>
        <Slate n="At a glance">The app’s Home</Slate>
        <div className={a.dash}>
          <Month on={g} fill="dash-fill" />
          <div className={a.board}>
            <Worth on={g} />
            <Sell on={g} />
            <Stuck on={g} />
            <Busy on={g} />
            <Reasons on={g} />
            <Words on={g} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* 07. A name is typed, the look changes twice, the instructions are typed; it rests on saved. */
const YOURS = [700, 1500, 1200, 1200, 2400] as const;
export function Yours() {
  const { ref, beat, loop, attrs } = useScene(YOURS);
  const name = NAMES[loop % NAMES.length];
  const named = beat >= 1 && beat <= 5;
  const look = beat === 2 ? 1 : beat >= 3 && beat <= 5 ? 2 : 0;
  const told = beat >= 4 && beat <= 5;
  const saved = beat === 5;
  const sc = SCENES.yours;
  return (
    <section ref={ref} className={`${t.scene} ${t.sand} ${t.flip} ${a.yours}`} data-em-tone="bone" {...attrs}>
      <div className={`${t.wrap} ${t.sceneIn}`}>
        <div className={t.copy}>
          <Slate n={sceneNo("yours")}>{sc.name}</Slate>
          <h2 className={t.h2}>{sc.title}</h2>
          <p className={t.line}>{sc.line}</p>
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
