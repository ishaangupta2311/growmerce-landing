"use client";

import { useEffect, useRef, useState } from "react";
import { AGENT_FILM as F } from "../copy";
import Carousel from "./Carousel";
import ShopWindow from "./Scenes";
import p from "../problems.module.css";

type Cue = { at: number; end: number; text: string };

/* A caption is up from when its line is said until a breath after. A line
   in two parts gives each part its share of the time, by length. Times are
   seconds into the problem's own clip. The lines the footage already shows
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
        let at = l.at - pr.from;
        return l.text.map((text) => {
          const dur = (l.dur * text.length) / all;
          const cue = { at, end: at + dur + LINGER, text };
          at += dur;
          return cue;
        });
      })
      /* Only what is said, start to finish, inside the highlight. */
      .filter((c) => c.at >= from - 0.05 && c.end <= to + 0.5)
  );
});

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
  const [from, to] = pr.cut;
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  /* Where the clip is, for the caption. */
  const [t, setT] = useState<number>(from);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = !sound;
    if (paused) {
      v.pause();
      return;
    }
    /* A browser may still refuse sound: play on, muted, and say so. */
    v.play().catch(() => {
      if (v.muted) return;
      v.muted = true;
      onSound(false);
      v.play().catch(() => {});
    });
  }, [paused, sound, onSound]);

  const cue = CUES[i].find((c) => t >= c.at && t < c.end);
  return (
    <>
      <video
        ref={ref}
        src={`${F.dir}/p${i + 1}.mp4`}
        width={1152}
        height={828}
        playsInline
        disablePictureInPicture
        preload="auto"
        aria-label={`From the problem film: ${pr.title}`}
        onLoadedMetadata={(e) => {
          if (from > 0) e.currentTarget.currentTime = from;
        }}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (v.currentTime >= to) onDone();
          else setT(v.currentTime);
        }}
        onEnded={onDone}
      />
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
