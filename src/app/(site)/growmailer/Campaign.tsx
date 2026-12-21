"use client";

import { ISSUE } from "./sample";
import { useState } from "react";
import { Check, Mail, Tag } from "lucide-react";
import m from "./mailer.module.css";

const topics = [
  { name: "Country walks", art: "sunday", letters: ["Welcome to the walking club", "A map of the olive groves"] },
  { name: "Coastal trips", art: "coast", letters: ["Welcome to the coast", "A guide to the hidden coves"] },
];

export function Audience() {
  const [topic, setTopic] = useState(topics[0]);
  return (
    <section className={m.audience} data-em-tone="bone" id="audience">
      <div className={m.copy}>
        <h2>A welcome for <em>every reader.</em></h2>
        <p>Grow your list with sign-up forms. Use tags and segments to send each group its own automated welcome series.</p>
      </div>
      <div className={m.route}>
        <div className={m.form}>
          <h3>Sample sign-up form</h3>
          <p>What do you like to read?</p>
          <div className={m.stamps} role="group" aria-label="Choose a sample reader’s interest">
            {topics.map((t) => (
              <button key={t.name} type="button" onClick={() => setTopic(t)} aria-pressed={topic === t}>
                <span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/r2/mailer/${t.art}.svg`} alt="" width={140} height={102} />
                  {t === topic && <Check size={24} aria-hidden />}
                </span>
                {t.name}
              </button>
            ))}
          </div>
        </div>
        <div className={m.line} aria-hidden />
        <div className={m.segment}>
          <h3>Subscriber tag</h3>
          <p><Tag size={17} aria-hidden />{topic.name}</p>
        </div>
        <div className={m.line} aria-hidden />
        <div className={m.welcome} aria-live="polite">
          <h3>Welcome series</h3>
          {topic.letters.map((subject) => (
            <p key={subject}><Mail size={20} aria-hidden />{subject}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

const variants = [
  { label: "A", subject: "A walk through the olive groves" },
  { label: "B", subject: "Where will Sunday take you?" },
];

export function Subjects() {
  const [choice, setChoice] = useState(variants[0]);
  return (
    <section className={m.test} data-em-tone="poster" id="subjects">
      <div className={m.spread}>
        <div className={m.copy}>
          <h2>Which would you <em>open?</em></h2>
          <p>A/B test your subject lines. See opens, clicks and unsubscribes in your campaign reports.</p>
        </div>
        <div className={m.examples}>
          <div className={m.choices} role="group" aria-label="Select a subject line to preview">
            {variants.map((v) => (
              <button type="button" key={v.label} aria-pressed={choice === v} onClick={() => setChoice(v)}>
                <span>{v.label}</span>{v.subject}
              </button>
            ))}
          </div>
          <div className={m.inbox} aria-live="polite">
            <div className={m.caption}>Sample inbox <span>Subject {choice.label}</span></div>
            <div className={m.message}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ISSUE.art} width={58} height={58} alt="" />
              <div>
                <b>{ISSUE.name}</b>
                <p>{choice.subject}</p>
                <small>{ISSUE.story}</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
