"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowIcon } from "../../_components/icons";
import { MicIcon } from "./bits";
import { AGENT_FILM as F, LINKS, PLUSH } from "./copy";
import Player, { type Cue, type FilmSource, type OverlayProps } from "./Film";
import Shot from "./Shot";
import Slate from "./Slate";
import a from "./home.module.css";

/* A line is on screen from when it is said until a breath after. A line in
   two parts gives each part its share of the time, by length. */
const LINGER = 0.35;
const CUES: (Cue & { abs: number })[] = F.lines.flatMap((l) => {
  const all = l.text.reduce((s, x) => s + x.length, 0);
  let at = l.at;
  return l.text.map((text, k) => {
    const dur = (l.dur * text.length) / all;
    /* The footage already shows a Hinglish line in its own caption, so the subtitle carries only what it means. */
    const cue = { abs: at, at: 0, end: 0, text: l.gloss ?? text, last: k === l.text.length - 1, dur };
    at += dur;
    return cue;
  });
}).map(({ last, dur, ...c }) => ({ ...c, end: c.abs + dur + (last ? LINGER : 0) }));

const FILM: FilmSource = {
  kind: "video",
  chapters: F.problems.map((p, k) => ({
    title: p.title,
    src: `${F.dir}/p${k + 1}.mp4`,
    poster: `${F.dir}/p${k + 1}.jpg`,
    secs: p.to - p.from,
    cues: CUES.filter((c) => c.abs >= p.from && c.abs < p.to).map((c) => ({ at: c.abs - p.from, end: c.end - p.from, text: c.text })),
  })),
  Overlay,
};

/* The voice line's bars, as heights. */
const WAVE = [0.35, 0.7, 0.5, 1, 0.6, 0.85, 0.4, 0.75, 0.55, 0.95, 0.45];

/* What drifts across each problem's card. */
const GHOSTS = ["50,000+", "271", "127,278", "Sab English…", "?"];

/**
 * Scene 01: Growmerce Agent, by way of the problems it is for. The film is
 * the studio's own problem-statement film, one chapter per problem, with its
 * narration (sound is off until asked for; the words are always subtitled):
 *   1  Too many results
 *   2  Filters fail
 *   3  Choosing is exhausting
 *   4  The store doesn't speak your language
 *   5  No one to ask
 * It stops there. The answer is on the Agent's page.
 */
export default function AgentFilm() {
  return (
    <section id="sc-agent" className={`${a.agent} ${a.pfilm}`} data-em-tone="bone">
      <div className={`${a.wrap} ${a.filmIn}`}>
        <Shot className={`${a.filmCopy} ${a.cut}`}>
          <Slate n="01">Why it exists</Slate>
          <div className={a.tool}>
            <span className={a.toolIcon}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/r2/reel/agent/growmerce-agent-icon.png" alt="" width={512} height={512} loading="lazy" />
            </span>
            <div>
              <h2>{F.name}</h2>
              <p className={a.tag}>{F.status}</p>
            </div>
          </div>
          <p className={a.problem}>
            Online, there’s <em>no one</em> to ask.
          </p>
          <div className={a.ctas}>
            <Link href={LINKS.agent} className={a.pill}>
              {F.cta}
              <ArrowIcon />
            </Link>
          </div>
        </Shot>

        {/* The call: the player as a soft, lit device; a voice line across its top
            edge that nobody is on the other end of (it stirs when the film has
            sound, and barely moves when it has not); and the assistant, a photo
            from the kit, looking over from behind. */}
        <div className={a.callStage}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={a.peek} src={`${PLUSH}/e-confused.webp`} alt="" width={900} height={900} loading="lazy" />
          <span className={a.voice} aria-hidden>
            <MicIcon />
            {Array.from({ length: 22 }, (_, k) => (
              <i key={k} style={{ "--i": k, "--h": WAVE[k % WAVE.length] } as CSSProperties} />
            ))}
          </span>
          <Player
            className={a.callPlayer}
            film={FILM}
            ghosts={GHOSTS}
            alt={`A short film, with narration, of five problems a shopper meets buying earbuds online. ${F.problems.map((p, i) => `${i + 1}: ${p.title}.`).join(" ")} It ends with nobody to ask.`}
          />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* What is drawn over the footage                                      */
/* ------------------------------------------------------------------ */

const lerp = (T: number, a0: number, a1: number, v0: number, v1: number) => Math.round(v0 + (v1 - v0) * Math.min(1, Math.max(0, (T - a0) / (a1 - a0))));
const num = (v: number) => v.toLocaleString("en-US");

/* The shopper's patience through problem 3, as (second, percent) points. */
const PATIENCE = [
  [23.53, 100],
  [31.78, 78],
  [35, 52],
  [43, 26],
  [50, 13],
  [53.66, 6],
  [56, 0],
] as const;
function patience(T: number) {
  for (let k = 1; k < PATIENCE.length; k++) if (T < PATIENCE[k][0]) return lerp(T, PATIENCE[k - 1][0], PATIENCE[k][0], PATIENCE[k - 1][1], PATIENCE[k][1]);
  return 0;
}

/**
 * The film's running count, redrawn for a light page: the number the
 * narration is on, top right of the footage, and through problem 3 the
 * shopper's patience running out. The two moments the film itself leaves the
 * store for a dark title (the tabs tally, and the last line) are set here as
 * light cards instead. `T` is the film's own clock.
 */
function Overlay({ chapter, t }: OverlayProps) {
  const T = F.problems[chapter].from + t;
  /* The last problem has no footage of a store at all, only its two lines; a still frame (t < 0) has both. */
  if (chapter === 4)
    return (
      <div className={a.askCard}>
        {t < 0 || T >= 77.4 ? <p>In a shop, you’d just ask.</p> : null}
        {t < 0 || T >= 79.8 ? <p data-hot="">Online, there’s no one to ask.</p> : null}
      </div>
    );
  if (t <= 0) return null;
  switch (chapter) {
    case 0:
      if (T < 6.63) return T >= 3.2 ? <Stat label="One search" n={`${num(lerp(T, 3.2, 5.4, 0, 50000))}+`} cap="results" /> : null;
      return T >= 7.6 ? <Stat label="One brand’s own store" n={num(lerp(T, 7.6, 9.2, 0, 211))} cap="wireless earbuds" /> : null;
    case 1:
      if (T < 15.1) return T >= 11 ? <Stat label="Filters" n={num(lerp(T, 11, 14.8, 79, 271))} cap="options in the sidebar" /> : null;
      return T >= 16.4 ? (
        <Stat label="Filters on" n={T >= 20.2 ? "2" : undefined} cap={T >= 20.2 ? "results left" : undefined}>
          <span className={a.statTicks}>
            <i>Brand</i>
            {T >= 17.8 ? <i>4★ & up</i> : null}
            {T >= 19.9 ? <i>Noise cancelling</i> : null}
          </span>
        </Stat>
      ) : null;
    case 2: {
      if (T >= 56.75)
        return (
          <div className={a.gone}>
            <div className={a.goneStats}>
              <span>
                <b>20</b>
                tabs open
              </span>
              <span data-zero="">
                <b>0</b>
                items in cart
              </span>
            </div>
            <em>Session ended.</em>
          </div>
        );
      const p = patience(T);
      const meter = (
        <span className={a.meter} data-low={p < 30 ? "" : undefined} style={{ "--p": p / 100 } as CSSProperties}>
          Shopper’s patience <b>{p}%</b>
          <i>
            <u />
          </i>
        </span>
      );
      if (T < 25) return <Stat label="To pick one pair">{meter}</Stat>;
      if (T < 31.78) return <Stat label="To pick one pair" n="4" cap="look-alike pairs">{meter}</Stat>;
      if (T < 39.07) return <Stat label="To pick one pair" n={num(lerp(T, 31.9, 38.6, 0, 1164))} cap="words of specs">{meter}</Stat>;
      if (T < 47.4) return <Stat label="To pick one pair" n={num(lerp(T, 39.6, 41.6, 0, 127278))} cap="ratings to read">{meter}</Stat>;
      if (T < 53.66) return <Stat label="To pick one pair" n="1" cap="line of fine print">{meter}</Stat>;
      return <Stat label="To pick one pair" n={num(lerp(T, 53.8, 56.4, 1, 20))} cap="tabs open">{meter}</Stat>;
    }
    default:
      return T >= 72.3 ? <Stat label="The store’s own chatbot" cap="Orders and warranties only." /> : null;
  }
}

function Stat({ label, n, cap, children }: { label: string; n?: string; cap?: string; children?: ReactNode }) {
  return (
    <div className={a.stat}>
      <span>{label}</span>
      {n ? <b>{n}</b> : null}
      {cap ? <em>{cap}</em> : null}
      {children}
    </div>
  );
}
