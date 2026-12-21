import type { ReactNode } from "react";
import { Check, Clock, Mail, UserPlus } from "lucide-react";
import Play from "../_tools/Play";
import { ISSUE } from "./sample";
import m from "./mailer.module.css";

/** One feature: its number and name, one point, one piece of the product. */
function Feature({ n, name, title, line, children }: { n: string; name: string; title: ReactNode; line: string; children: ReactNode }) {
  return (
    <Play className={m.feature}>
      <div className={m.row}>
        <p className={m.index}><b>{n}</b>{name}</p>
        <div className={m.point}>
          <h2>{title}</h2>
          <p>{line}</p>
        </div>
        <div className={m.detail} aria-hidden>{children}</div>
      </div>
    </Play>
  );
}

const templates = [
  { name: "Newsletter", art: ISSUE.art },
  { name: "Announcement", art: null },
  { name: "Postcard", art: ISSUE.coast },
];

const flow = [
  { kind: "When", text: "Someone joins the list", Icon: UserPlus },
  { kind: "Send", text: "Welcome to Sunday Detours", Icon: Mail },
  { kind: "Wait", text: "3 days", Icon: Clock },
  { kind: "Send", text: "Our five favourite walks", Icon: Mail },
];

const people = [
  { name: "Maya Lindqvist", joined: "2 days ago" },
  { name: "Tom Okafor", joined: "1 week ago" },
  { name: "Inés Navarro", joined: "3 weeks ago" },
];

export default function Features() {
  return (
    <>
      <Feature n="01" name="Editor" title={<>Start from a template. Drag the rest <em>into place.</em></>}
        line="A drag-and-drop editor, with templates to begin from.">
        <div className={m.templates}>
          {templates.map((t, i) => (
            <figure key={t.name} data-on={i === 0 ? "" : undefined} data-kind={t.name}>
              <div>
                {i === 0 && <span className={m.tick}><Check size={13} strokeWidth={2.5} /></span>}
                {t.art
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={t.art} alt="" width={600} height={430} loading="lazy" />
                  : <b>Big news</b>}
                <i /><i /><i />
                <u />
              </div>
              <figcaption>{t.name}</figcaption>
            </figure>
          ))}
        </div>
      </Feature>

      <Feature n="02" name="Automations" title={<>Write it once. It sends <em>on its own.</em></>}
        line="Automations send the right email at the right moment, like a welcome for every new subscriber.">
        <div className={m.flow}>
          <p className={m.label}>Welcome series <span>On</span></p>
          <ol>
            {flow.map(({ kind, text, Icon }) => (
              <li key={text} data-kind={kind}>
                <span><Icon size={16} strokeWidth={1.75} /></span>
                <small>{kind}</small>
                <b>{text}</b>
              </li>
            ))}
          </ol>
        </div>
      </Feature>

      <Feature n="03" name="Reports and A/B tests" title={<>Try two versions. See which <em>works.</em></>}
        line="A/B tests and a report for every campaign: opens, clicks and unsubscribes.">
        <div className={m.report}>
          <p className={m.label}>A/B test, subject line <span>Sample data</span></p>
          <dl>
            <div style={{ "--v": "38%" } as React.CSSProperties}>
              <dt><b>A</b>{ISSUE.subject}</dt>
              <dd><i />38% opened</dd>
            </div>
            <div data-won style={{ "--v": "46%" } as React.CSSProperties}>
              <dt><b>B</b>Where will Sunday take you?<em>Winner</em></dt>
              <dd><i />46% opened</dd>
            </div>
          </dl>
          <ul>
            <li><b>46%</b>Opened</li>
            <li><b>12%</b>Clicked</li>
            <li><b>0.3%</b>Unsubscribed</li>
          </ul>
        </div>
      </Feature>

      <Feature n="04" name="Lists and segments" title={<>The right email, to the right <em>people.</em></>}
        line="Keep subscribers in lists. Group them into segments, and write to just that group.">
        <div className={m.segment}>
          <p className={m.label}>Segment <span>New walkers</span></p>
          <p className={m.rules}>
            <span>List <b>Sunday Detours</b></span>
            <i>and</i>
            <span>Tag <b>Country walks</b></span>
            <i>and</i>
            <span>Joined <b>in the last 30 days</b></span>
          </p>
          <ul>
            {people.map((p) => (
              <li key={p.name}>
                <span>{p.name.split(" ").map((w) => w[0]).join("")}</span>
                <b>{p.name}</b>
                <small>Joined {p.joined}</small>
              </li>
            ))}
          </ul>
        </div>
      </Feature>
    </>
  );
}
