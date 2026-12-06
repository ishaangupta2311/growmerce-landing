"use client";

import { useEffect, useRef, useState } from "react";
import { AGENT_FILM as F } from "../copy";
import Carousel, { type CardState } from "./Carousel";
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

/** If a browser will not start a muted clip (a phone saving power, say), the card moves on after this long anyway. */
const STALLED_MS = 6000;

/**
 * "Video": each card is a window on the studio's problem film. The centred
 * card plays the highlight of its clip (`cut` in copy.ts), muted, with the
 * narration as a caption under it, then hands over to the next. The other
 * cards show their poster and load nothing; nor does the centred one until
 * it is on screen and playing.
 */
export default function AgentClips() {
  return <Carousel kind="clips">{(i, state) => <Clip i={i} {...state} />}</Carousel>;
}

function Clip({ i, active, playing, next }: { i: number } & CardState) {
  const pr = F.problems[i];
  const [from, to] = pr.cut;
  const ref = useRef<HTMLVideoElement>(null);
  /* Where the clip is, for the caption. */
  const [t, setT] = useState<number>(from);

  /* The clip reports its time several times a second, and can do so twice
     before the carousel has turned: it hands over once per visit. */
  const handed = useRef(false);
  const hand = () => {
    if (!active || !playing || handed.current) return;
    handed.current = true;
    next();
  };

  /* Every time the card comes to the centre, its highlight starts over. */
  useEffect(() => {
    const v = ref.current;
    if (!active) return;
    handed.current = false;
    if (v && v.readyState > 0) v.currentTime = from;
  }, [active, from]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (!playing) {
      v.pause();
      return;
    }
    /* play() can settle after this card has been paused, stepped past or
       scrolled away; a late refusal then must not start the stall timer. */
    let gone = false;
    let stalled: ReturnType<typeof setTimeout> | undefined;
    v.play().catch(() => {
      if (!gone) stalled = setTimeout(next, STALLED_MS);
    });
    return () => {
      gone = true;
      clearTimeout(stalled);
      v.pause();
    };
  }, [playing, next]);

  /* A card that leaves the centre drops its clip, so a download it had
     started stops and only the centred card ever holds a video. */
  useEffect(() => {
    const v = ref.current;
    if (active || !v || !v.currentSrc) return;
    v.load();
  }, [active]);

  /* Paused before a word has been said (reduced motion, or stepping by hand), the card shows the line that is coming. */
  const cue = active ? (CUES[i].find((c) => t >= c.at && t < c.end) ?? (playing ? undefined : CUES[i].find((c) => c.end > t))) : undefined;

  return (
    <div className={p.clip}>
      <h3 className={p.clipHead}>
        <b>{i + 1}</b>
        {pr.title}
      </h3>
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
            const now = e.currentTarget.currentTime;
            setT(now);
            if (now >= to) hand();
          }}
          onEnded={hand}
        />
      </div>
      <p className={p.clipCap}>{cue?.text}</p>
    </div>
  );
}
