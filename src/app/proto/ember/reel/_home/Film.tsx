"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType, type CSSProperties, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { useOnScreen, useReducedMotion } from "../../_components/hooks";
import { ArrowIcon, CloseIcon } from "../../_components/icons";
import a from "./home.module.css";

/** One subtitle of a video chapter. Times are seconds from the chapter's own start. */
export type Cue = { at: number; end: number; text: string; gloss?: string };

/** A chapter that is a clip: its file, a poster, its length in seconds, and its subtitles. */
export type VideoChapter = { title: string; src: string; poster: string; secs: number; cues: readonly Cue[] };

/** One beat of a rendered chapter: how long it holds, the subtitle under it, and what the browser around it shows. */
export type Beat = {
  ms: number;
  sub?: string;
  gloss?: string;
  /** Where the pointer rests, as percentages of the view; `cursorNarrow` is where it rests when the view is phone-narrow (under 520px). */
  cursor?: readonly [number, number];
  cursorNarrow?: readonly [number, number];
  /** How many ms into the beat the subtitle appears (it reacts to something that happens mid-beat). */
  subAt?: number;
  url?: string;
  tab?: string;
};

/** A chapter that is drawn in the page: a run of beats. */
export type RenderedChapter = { title: string; beats: readonly Beat[] };

/** What a rendered film's screen is told: which chapter, which beat, and whether the clock is running. */
export type ScreenProps = { chapter: number; beat: number; live: boolean };

/** What a video film's overlay is told: which chapter, and how many seconds into it (0 under the card, -1 for a still frame). */
export type OverlayProps = { chapter: number; t: number };

/**
 * A film is a list of chapters, one per problem. Either every chapter is a
 * clip (`video`; `Overlay` draws on top of the clip, in time with it), or
 * every chapter is drawn in the page (`rendered`; `Screen` draws the inside
 * of the browser the player puts around it).
 */
export type FilmSource =
  | { kind: "video"; chapters: readonly VideoChapter[]; Overlay?: ComponentType<OverlayProps> }
  | { kind: "rendered"; chapters: readonly RenderedChapter[]; Screen: ComponentType<ScreenProps> };

/* A chapter opens on its numbered card. A clip waits under the card for
   HOLD_MS, then runs behind it for the rest of CARD_MS. The card's number
   lands at HOLD_MS (see `.slam b` in the stylesheet), which is also where a
   clip's own sound has its hit. */
const CARD_MS = 2300;
const HOLD_MS = 350;

const pad = (n: number) => String(n).padStart(2, "0");
const clock = (s: number) => `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}`;

/**
 * The player both problem films run in.
 *
 * It plays while it is in view and stops when it is not; the Pause button is
 * the only other thing that stops it. Each chapter opens on its card
 * ("Problem 3/5 · …"), runs at its own pace, then hands over to the next;
 * after the last it starts again. Under it: one numbered chip per chapter
 * (click to jump), Previous and Next, Play/Pause, and, for a film with sound,
 * a sound switch that starts off. Left and right arrow keys step between
 * chapters while anything in the player has focus. The same chapters can be
 * drawn as a list somewhere else on the page (`listInto`). With reduced motion
 * nothing starts by itself: it rests on the first chapter until asked.
 */
export default function Player({
  film,
  unit = "Problem",
  alt,
  ghosts,
  listInto,
  className = "",
}: {
  film: FilmSource;
  /** What a chapter is called on its card and its buttons. */
  unit?: string;
  /** What the film shows, for someone who cannot see it. */
  alt: string;
  /** One short thing per chapter (a number, a word) to drift across its card in huge outlined type. */
  ghosts?: readonly string[];
  /** An element elsewhere on the page to draw the list of chapters into: the current one lit, the ones before it struck off, each a button. */
  listInto?: HTMLElement | null;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const near = useOnScreen(root, "700px 0px");
  const seen = useOnScreen(root, "-18% 0px");

  const [chapter, setChapter] = useState(0);
  const [phase, setPhase] = useState<"card" | "lead" | "run">("card");
  const [beat, setBeat] = useState(0);
  const [t, setT] = useState(0);
  const [paused, setPaused] = useState(false);
  const [asked, setAsked] = useState(false);
  const [muted, setMuted] = useState(true);
  /* Which beat's late subtitle (`subAt`) is due. */
  const [due, setDue] = useState("");
  /* Counts every jump, so a card replays even when its chapter is asked for twice. */
  const [take, setTake] = useState(0);

  const n = film.chapters.length;
  const isVideo = film.kind === "video";
  /* Whether the user wants it playing, and whether it is. */
  const wanted = !paused && (!reduced || asked);
  const on = wanted && seen;
  const idle = reduced && !asked;

  const go = useCallback(
    (to: number) => {
      setChapter(((to % n) + n) % n);
      setPhase("card");
      setTake((x) => x + 1);
      setBeat(0);
      setT(0);
      if (video.current) video.current.currentTime = 0;
    },
    [n],
  );

  /* The card, then the chapter. */
  useEffect(() => {
    if (!on || phase === "run") return;
    const id = window.setTimeout(() => setPhase(phase === "card" ? "lead" : "run"), phase === "card" ? HOLD_MS : CARD_MS - HOLD_MS);
    return () => window.clearTimeout(id);
  }, [on, phase, chapter]);

  /* A rendered chapter's clock: one beat after another, then the next chapter. */
  useEffect(() => {
    if (film.kind !== "rendered" || !on || phase !== "run") return;
    const beats = film.chapters[chapter].beats;
    const id = window.setTimeout(() => (beat + 1 < beats.length ? setBeat(beat + 1) : go(chapter + 1)), beats[beat].ms);
    return () => window.clearTimeout(id);
  }, [film, on, phase, chapter, beat, go]);

  /* A late subtitle waits for its moment in the beat. */
  const late = film.kind === "rendered" ? film.chapters[chapter].beats[beat]?.subAt : undefined;
  useEffect(() => {
    if (!late || !on || phase !== "run") return;
    const key = `${chapter}:${beat}`;
    const id = window.setTimeout(() => setDue(key), late);
    return () => window.clearTimeout(id);
  }, [late, on, phase, chapter, beat]);

  /* A clip's clock is the clip. If the browser refuses to play it with sound, it plays without. */
  const rolling = isVideo && on && phase !== "card";
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!rolling) {
      v.pause();
      return;
    }
    v.muted = muted;
    v.play().catch(() => {
      if (v.muted) return;
      v.muted = true;
      setMuted(true);
      v.play().catch(() => {});
    });
    let raf = 0;
    const tick = () => {
      const now = Math.round(v.currentTime * 10) / 10;
      setT((was) => (was === now ? was : now));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [rolling, muted, chapter]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    go(chapter + (e.key === "ArrowRight" ? 1 : -1));
  };
  const toggle = () => {
    if (idle) setAsked(true);
    else setPaused(!paused);
  };

  const at = film.chapters[chapter];
  /* With reduced motion and nothing asked for, a rendered chapter rests on its last beat. */
  const b = film.kind === "rendered" ? film.chapters[chapter].beats[idle ? film.chapters[chapter].beats.length - 1 : beat] : null;
  const cue = film.kind === "video" && phase !== "card" ? film.chapters[chapter].cues.find((c) => t >= c.at && t < c.end) : null;
  /* A rendered chapter says nothing until its card has gone. */
  const sub = b ? ((idle || phase === "run") && (!b.subAt || idle || due === `${chapter}:${beat}`) ? b.sub : undefined) : cue?.text;
  const gloss = b ? b.gloss : cue?.gloss;

  /* How far along the chapter is, and the film. */
  const secs = (k: number) => (film.kind === "video" ? film.chapters[k].secs : film.chapters[k].beats.reduce((s, x) => s + x.ms, 0) / 1000);
  const into = film.kind === "video" ? t : phase === "run" ? film.chapters[chapter].beats.slice(0, beat).reduce((s, x) => s + x.ms, 0) / 1000 : 0;
  const before = film.chapters.slice(0, chapter).reduce((s, _, k) => s + secs(k), 0);
  const total = film.chapters.reduce((s, _, k) => s + secs(k), 0);
  const part = Math.min(1, into / secs(chapter));
  const card = phase !== "run" && !idle;

  return (
    <div ref={root} className={`${a.player} ${className}`} data-kind={film.kind} data-live={on ? "on" : "off"} role="group" aria-label={alt} onKeyDown={onKey}>
      <p className={a.playerBar} aria-hidden>
        <i className={a.rec} />
        <b>
          {unit} {chapter + 1}/{n} · {at.title}
        </b>
        <span>
          {clock(before + into)}
          <em> / {clock(total)}</em>
        </span>
      </p>

      <div className={a.stage}>
        {film.kind === "video" ? (
          <>
            <video
              key={chapter}
              ref={video}
              className={a.clip}
              src={film.chapters[chapter].src}
              poster={film.chapters[chapter].poster}
              preload={near ? "auto" : "none"}
              muted={muted}
              playsInline
              disablePictureInPicture
              onEnded={() => go(chapter + 1)}
              aria-label={`${unit} ${chapter + 1} of ${n}: ${at.title}`}
            />
            {film.Overlay ? <film.Overlay chapter={chapter} t={idle ? -1 : phase === "card" ? 0 : t} /> : null}
          </>
        ) : (
          <div className={a.screen} aria-hidden>
            <div className={a.tabs}>
              <span className={a.tab}>
                <i />
                {b?.tab ?? "Your store"}
                <CloseIcon />
              </span>
            </div>
            <div className={a.url}>
              <span>{b?.url ?? ""}</span>
            </div>
            <div className={a.view}>
              <film.Screen chapter={chapter} beat={idle ? film.chapters[chapter].beats.length - 1 : beat} live={on && phase === "run"} />
              {b?.cursor ? (
                <svg
                  className={a.cursor}
                  viewBox="0 0 24 24"
                  style={{ "--cx": `${b.cursor[0]}%`, "--cy": `${b.cursor[1]}%`, "--nx": `${(b.cursorNarrow ?? b.cursor)[0]}%`, "--ny": `${(b.cursorNarrow ?? b.cursor)[1]}%` } as CSSProperties}
                >
                  <path d="M5 3l13.5 9.2-6 1.2 3.5 6.6-2.6 1.4-3.5-6.7L5 19.2z" fill="#1b1a19" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
                </svg>
              ) : null}
            </div>
          </div>
        )}

        {/* The chapter's card. Re-keyed on every jump, so it plays from the top. */}
        <div className={a.slam} data-on={card ? "" : undefined} aria-hidden>
          <div key={take} className={a.slamIn}>
            {ghosts?.[chapter] ? <em className={a.ghost}>{ghosts[chapter]}</em> : null}
            <i className={a.sweep} />
            <span>{unit}</span>
            <b>
              {chapter + 1}
              <i>/{n}</i>
            </b>
            <strong>
              {at.title.split(" ").map((w, k) => (
                <u key={k} style={{ "--i": k } as CSSProperties}>
                  {w}{" "}
                </u>
              ))}
            </strong>
          </div>
        </div>

        {sub && !idle ? (
          <div key={`${chapter}-${sub}`} className={a.subWrap}>
            <p className={a.sub}>
              {sub}
              {gloss ? <small>{gloss}</small> : null}
            </p>
          </div>
        ) : null}

        {idle ? (
          <button type="button" className={a.bigPlay} onClick={toggle}>
            <PlayIcon />
            Play the film
          </button>
        ) : null}
      </div>

      <div className={a.ctl}>
        <div className={a.chips} role="group" aria-label={`${unit}s`}>
          {film.chapters.map((c, k) => (
            <button
              key={k}
              type="button"
              className={a.chip}
              data-s={k < chapter ? "done" : k === chapter ? "on" : "todo"}
              data-tip={c.title}
              aria-current={k === chapter ? "true" : undefined}
              aria-label={`${unit} ${k + 1}: ${c.title}`}
              onClick={() => go(k)}
            >
              <b>{k + 1}</b>
              <i>
                <u style={{ "--p": k < chapter ? 1 : k === chapter ? part : 0 } as CSSProperties} />
              </i>
            </button>
          ))}
        </div>
        <div className={a.ctlRow}>
          <button type="button" className={a.step} data-dir="back" aria-label={`Previous ${unit.toLowerCase()}`} onClick={() => go(chapter - 1)}>
            <ArrowIcon />
            <span data-long="">Previous {unit.toLowerCase()}</span>
            <span data-short="">Back</span>
          </button>
          <button type="button" className={a.step} aria-label={`Next ${unit.toLowerCase()}`} onClick={() => go(chapter + 1)}>
            <span data-long="">Next {unit.toLowerCase()}</span>
            <span data-short="">Next</span>
            <ArrowIcon />
          </button>
          <button type="button" className={a.tog} data-push="" aria-label={wanted ? "Pause the film" : "Play the film"} onClick={toggle}>
            {wanted ? <PauseIcon /> : <PlayIcon />}
            <span>{wanted ? "Pause" : "Play"}</span>
          </button>
          {isVideo ? (
            <button type="button" className={a.tog} data-sound={muted ? "off" : "on"} aria-pressed={!muted} aria-label={muted ? "Sound is off. Turn sound on" : "Sound is on. Turn sound off"} onClick={() => setMuted(!muted)}>
              <SoundIcon on={!muted} />
              <span>{muted ? "Sound off" : "Sound on"}</span>
            </button>
          ) : null}
        </div>
      </div>
      {listInto
        ? createPortal(
            <ol className={a.plist} aria-label={`${unit}s in this film`}>
              {film.chapters.map((c, k) => (
                <li key={k}>
                  <button type="button" data-s={k < chapter ? "done" : k === chapter ? "on" : "todo"} aria-current={k === chapter ? "true" : undefined} onClick={() => go(k)}>
                    <b>{k + 1}</b>
                    <span>{c.title}</span>
                    <i style={{ "--p": k === chapter ? part : 0 } as CSSProperties} />
                  </button>
                </li>
              ))}
            </ol>,
            listInto,
          )
        : null}
    </div>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <path d="M4.5 2.6v10.8a.6.6 0 0 0 .9.5l8.6-5.4a.6.6 0 0 0 0-1L5.4 2.1a.6.6 0 0 0-.9.5z" fill="currentColor" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <rect x="3.2" y="2.4" width="3.4" height="11.2" rx="1" fill="currentColor" />
      <rect x="9.4" y="2.4" width="3.4" height="11.2" rx="1" fill="currentColor" />
    </svg>
  );
}

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 18 16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 6h2.6L8.4 2.8v10.4L4.6 10H2z" fill="currentColor" />
      {on ? <path d="M11.4 5.4a3.6 3.6 0 0 1 0 5.2M13.6 3.2a6.6 6.6 0 0 1 0 9.6" /> : <path d="M12 5.8l4 4.4M16 5.8l-4 4.4" />}
    </svg>
  );
}
