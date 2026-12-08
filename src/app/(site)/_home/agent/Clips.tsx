"use client";

import { useEffect, useRef, useState } from "react";
import { AGENT_FILM as F } from "../copy";
import Carousel from "./Carousel";
import ShopWindow from "./Scenes";
import p from "../problems.module.css";

type Cue = { at: number; end: number; text: string };

/* A caption is up from when its line is said until a breath after. A line
   in two parts gives each part its share of the time, by length. Times are
   seconds into the problem's own clip, which is its highlight. The lines the footage already shows
   in a bubble of its own (the ones with a gloss) are not captioned again,
   and nor is a line the highlight would cut into. */
const LINGER = 0.25;
const CUES: Cue[][] = F.problems.map((pr) => {
  const [from, to] = pr.cut;
  return (
    F.lines
      .filter((l) => l.at >= pr.from && l.at < pr.to && !l.gloss)
      .flatMap((l) => {
        const all = l.text.reduce((s, x) => s + x.length, 0);
        let at = l.at - pr.from - from;
        return l.text.map((text) => {
          const dur = (l.dur * text.length) / all;
          const cue = { at, end: at + dur + LINGER, text };
          at += dur;
          return cue;
        });
      })
      /* Only what is said, start to finish, inside the highlight. */
      .filter((c) => c.at >= -0.05 && c.end <= to - from + 0.5)
  );
});

const src = (i: number) => `${F.dir}/p${i + 1}.mp4`;

/* The clips, fetched ahead: the one that faces the visitor and the next,
   while the scene is on screen, each kept whole in memory, so that pressing
   play starts it at once instead of waiting on the network. A clip pressed
   before its fetch is done streams from its address as usual, and the
   fetches still going are called off so it has the connection to itself
   (play has to start inside the press, for sound, so it cannot wait on
   them). A fetch for a clip that is no longer the facing one or the next,
   or with the scene gone, is called off too. Not on a connection that asks
   to save data. */
const fetched = new Map<number, Promise<boolean>>();
const held = new Map<number, string>();
const going = new Map<number, AbortController>();
/** Resolves true once the clip is held. */
function fetchAhead(i: number): Promise<boolean> {
  if (i < 0 || i >= F.problems.length) return Promise.resolve(false);
  const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (c?.saveData) return Promise.resolve(false);
  let f = fetched.get(i);
  if (!f) {
    const a = new AbortController();
    going.set(i, a);
    f = fetch(src(i), { signal: a.signal })
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => {
        if (!b) throw new Error("not fetched");
        held.set(i, URL.createObjectURL(b));
        return true;
      })
      /* Called off or failed: it may be fetched again later. */
      .catch(() => {
        fetched.delete(i);
        return false;
      })
      .finally(() => going.delete(i));
    fetched.set(i, f);
  }
  return f;
}

/**
 * The five problems, each a card in the carousel: the problem restaged in a
 * made-up store (ShopWindow), standing as the cover of its clip from the
 * studio's problem film. Nothing plays by itself. The card that faces the
 * visitor has a "Click to play video" button: pressed, the clip plays its
 * highlight (`cut` in copy.ts) once over the store window, which has the
 * clip's shape, with sound, captioned; then the store comes back. Scrolling
 * to another problem, or the scene leaving the screen, also puts it back.
 * Only a clip that is playing exists at all.
 *
 * Sound is on to begin with, because playing is the visitor's own press;
 * turned off, it stays off from one problem to the next.
 */
export default function AgentProblems({ step, live }: { step: number; live: boolean }) {
  const [sound, setSound] = useState(true);
  /* Which problem's clip was started, if any; it is up only while that problem is the one on, and on screen. */
  const [started, setStarted] = useState<number | null>(null);
  /* Focus follows the swap: from the play button to Pause when a clip
     starts, and back to the play button when it goes, if it was in the clip. */
  const [pauseFirst, setPauseFirst] = useState(false);
  const [back, setBack] = useState(false);
  /* Not when the scene has left the screen: focus would pull the page back to it. */
  const stop = (stay: boolean) => {
    setBack(stay && !!document.activeElement?.closest(`.${p.clipVid}`));
    setStarted(null);
  };
  if (started !== null && (started !== step || !live)) stop(live);
  /* Not while a clip plays: it has the connection to itself. */
  const playing = started !== null;
  useEffect(() => {
    const keep = live && !playing ? [step, step + 1] : [];
    going.forEach((a, k) => {
      if (!keep.includes(k)) a.abort();
    });
    if (!keep.length) return;
    let current = true;
    fetchAhead(step).then((ok) => {
      if (ok && current) fetchAhead(step + 1);
    });
    return () => {
      current = false;
    };
  }, [step, live, playing]);
  return (
    <Carousel step={step}>
      {(i, active) => (
        <ShopWindow
          i={i}
          over={
            active && started === i ? (
              <div className={p.clipVid}>
                <Player i={i} sound={sound} focusPause={pauseFirst} onDone={() => stop(true)} onSound={setSound} />
              </div>
            ) : active ? (
              <button
                type="button"
                className={p.clipPlay}
                aria-label={`Click to play video: ${F.problems[i].title}`}
                ref={(el) => {
                  if (el && back) el.focus({ preventScroll: true });
                }}
                onFocus={() => setBack(false)}
                onClick={(e) => {
                  setPauseFirst(document.activeElement === e.currentTarget);
                  setStarted(i);
                }}
              >
                <PlayIcon />
                Click to play video
              </button>
            ) : null
          }
        />
      )}
    </Carousel>
  );
}

/** The clip itself, for as long as it is up: the highlight, once, with its captions and its two controls. */
function Player({ i, sound, focusPause, onDone, onSound }: { i: number; sound: boolean; focusPause: boolean; onDone: () => void; onSound: (on: boolean) => void }) {
  const pr = F.problems[i];
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  /* Waiting on the network: from the press until it plays, and whenever it stalls. */
  const [waiting, setWaiting] = useState(true);
  /* Where the clip is, for the caption. */
  const [t, setT] = useState(0);
  /* Fixed for as long as the clip is up. */
  const [url] = useState(() => held.get(i) ?? src(i));

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = !sound;
    if (paused) {
      v.pause();
      return;
    }
    /* A browser may still refuse sound: play on, muted, and say so. If it
       refuses even that, show the clip paused, with its Play button. */
    v.play().catch(() => {
      if (v.muted) return setPaused(true);
      v.muted = true;
      onSound(false);
      v.play().catch(() => setPaused(true));
    });
  }, [paused, sound, onSound]);

  const cue = CUES[i].find((c) => t >= c.at && t < c.end);
  return (
    <>
      <video
        ref={ref}
        src={url}
        poster={`${F.dir}/p${i + 1}.jpg`}
        width={1152}
        height={828}
        playsInline
        disablePictureInPicture
        preload="auto"
        aria-label={`From the problem film: ${pr.title}`}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onEnded={onDone}
      />
      {waiting && !paused ? <span className={p.clipWait} role="status" aria-label="Loading the clip" /> : null}
      <p className={p.clipCap} data-on={cue ? "" : undefined}>
        {cue?.text}
      </p>
      <div className={p.clipCtl}>
        <button type="button" autoFocus={focusPause} aria-pressed={paused} aria-label={paused ? "Play this clip" : "Pause this clip"} onClick={() => setPaused(!paused)}>
          {paused ? <PlayIcon /> : <PauseIcon />}
          {paused ? "Play" : "Pause"}
        </button>
        <button type="button" data-sound={sound ? "on" : "off"} aria-pressed={sound} aria-label={sound ? "Sound is on. Turn sound off" : "Sound is off. Turn sound on"} onClick={() => onSound(!sound)}>
          <SoundIcon on={sound} />
          {sound ? "Sound on" : "Sound off"}
        </button>
      </div>
    </>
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
