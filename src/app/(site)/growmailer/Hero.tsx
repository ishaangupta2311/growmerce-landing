"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import SceneShell from "@/components/proto/r2/lantern/SceneShell";
import { useScrollProgress } from "../_components/hooks";
import { MAILER_MARK } from "../_components/reel";
import EarlyAccess from "../_tools/EarlyAccess";
import m from "./mailer.module.css";

const MailFlight = dynamic(() => import("./MailFlight"), { ssr: false });

export function Access() {
  return <EarlyAccess tool="GrowMailer" source="growmailer-early-access">Get early access</EarlyAccess>;
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const progress = useScrollProgress(root, "leave");
  return (
    <section className={m.hero} ref={root} data-em-tone="bone">
      <div className={m.title}>
        <p className={m.brand}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MAILER_MARK} width={40} height={40} alt="" />
          GrowMailer <span>Early access</span>
        </p>
        <h1>One email. Many <em>inboxes.</em></h1>
        <p className={m.lede}>Run your own list. Send newsletters and email campaigns.</p>
        <Access />
      </div>
      <div className={m.sky}>
        <svg viewBox="0 0 1250 500" fill="none" aria-hidden>
          <path d="M512 300C384 202 275 374 156 259S113 8 163 40C222 77 41 163 -36 104S-270 24 -510 145" />
          <path d="M504 313Q368 512 166 370T-70 393T-510 330"/>
          <path d="M784 288C960 293 907 104 1052 130S1188 259 1127 244C1053 225 1170 12 1310 98S1640 80 1800 140"/>
          <path d="M780 326Q960 467 1090 357T1310 382T1800 380" />
        </svg>
        <SceneShell tone="ember" variant="lens" controls={false} className={m.flight}
          poster="/r2/mailer/flight.webp"
          label="An illustrated sample newsletter slips into an envelope as copies fan out to readers.">
          {(runtime) => <MailFlight {...runtime} progress={progress} />}
        </SceneShell>
      </div>
    </section>
  );
}
