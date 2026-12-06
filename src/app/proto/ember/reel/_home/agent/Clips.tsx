"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../../_components/hooks";
import { AGENT_FILM as F } from "../copy";
import Carousel from "./Carousel";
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
 * "Video": each card is a window on the studio's problem film. The card
 * that faces the visitor plays the highlight of its clip (`cut` in copy.ts)
 * on a loop for as long as its step is on, with the narration captioned
 * under it. Only that card has a clip at all; the rest are their posters.
 *
 * The clips start muted. Sound, once turned on, stays on from one problem
 * to the next until it is turned off. Pause holds the clip you are on, and
 * the next problem plays when you scroll to it. With reduced motion a clip
 * waits to be played.
 */
export default function AgentClips({ step, live }: { step: number; live: boolean }) {
  const reduced = useReducedMotion();
  const [sound, setSound] = useState(false);
  /* What the visitor last asked of a clip, and of which one. */
  const [asked, setAsked] = useState<{ step: number; play: boolean } | null>(null);
  /* Each visit to a problem starts fresh: a pause left on problem 1 does not hold when you come back to it. */
  const [visit, setVisit] = useState(step);
  if (visit !== step) {
    setVisit(step);
    setAsked(null);
  }
  const wanted = asked?.step === step ? asked.play : !reduced;
  const onPlay = useCallback((play: boolean) => setAsked({ step, play }), [step]);
  return <Carousel step={step}>{(i, active) => <Clip i={i} active={active} wanted={wanted} playing={active && live && wanted} sound={sound} onPlay={onPlay} onSound={setSound} />}</Carousel>;
}

function Clip({ i, active, wanted, playing, sound, onPlay, onSound }: { i: number; active: boolean; wanted: boolean; playing: boolean; sound: boolean; onPlay: (play: boolean) => void; onSound: (on: boolean) => void }) {
  const pr = F.problems[i];
  const [from, to] = pr.cut;
  const ref = useRef<HTMLVideoElement>(null);
  /* Where the clip is, for the caption. */
  const [t, setT] = useState<number>(from);

  /* A card that has turned away gives its clip up: back to the poster, nothing held in memory. */
  useEffect(() => {
    const v = ref.current;
    if (!v || active) return;
    v.pause();
    if (v.readyState > 0) v.load();
  }, [active]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = !sound;
    if (!playing) {
      v.pause();
      return;
    }
    /* play() can settle after the visitor has paused, scrolled on or turned
       sound off; an answer for a request that is no longer current is ignored. */
    let stale = false;
    const stopped = () => {
      if (!stale) onPlay(false);
    };
    v.play().catch((err: unknown) => {
      if (stale) return;
      /* A browser may refuse sound it was not asked for on this very clip: play on, muted, and say so. */
      if (!v.muted && err instanceof DOMException && err.name === "NotAllowedError") {
        v.muted = true;
        onSound(false);
        v.play().catch(stopped);
        return;
      }
      /* It would not start at all: the button says Play, so one press tries again. */
      stopped();
    });
    return () => {
      stale = true;
    };
  }, [playing, sound, onSound, onPlay]);

  /* Paused before a word has been said, the card shows the line that is coming. */
  const cue = active ? (CUES[i].find((c) => t >= c.at && t < c.end) ?? (playing ? undefined : CUES[i].find((c) => c.end > t))) : undefined;

  return (
    <div className={p.clip}>
      <div className={p.clipVid}>
        <video
          ref={ref}
          src={active ? `${F.dir}/p${i + 1}.mp4` : undefined}
          poster={`${F.dir}/p${i + 1}.jpg`}
          width={1152}
          height={828}
          muted
          playsInline
          disablePictureInPicture
          preload={playing ? "auto" : "none"}
          aria-label={`From the problem film: ${pr.title}`}
          onLoadedMetadata={(e) => {
            if (from > 0) e.currentTarget.currentTime = from;
          }}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            /* The highlight loops. */
            if (v.currentTime >= to) v.currentTime = from;
            setT(v.currentTime);
          }}
          onEnded={(e) => {
            e.currentTarget.currentTime = from;
            if (playing) e.currentTarget.play().catch(() => {});
          }}
        />
        {active ? (
          <div className={p.clipCtl}>
            <button type="button" aria-pressed={!wanted} aria-label={wanted ? "Pause this clip" : "Play this clip"} onClick={() => onPlay(!wanted)}>
              {wanted ? <PauseIcon /> : <PlayIcon />}
              {wanted ? "Pause" : "Play"}
            </button>
            <button type="button" data-sound={sound ? "on" : "off"} aria-pressed={sound} aria-label={sound ? "Sound is on. Turn sound off" : "Sound is off. Turn sound on"} onClick={() => onSound(!sound)}>
              <SoundIcon on={sound} />
              {sound ? "Sound on" : "Sound off"}
            </button>
          </div>
        ) : null}
      </div>
      <p className={p.cap}>{cue?.text}</p>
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
