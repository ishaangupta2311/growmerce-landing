import { CircleCheckBig, Inbox } from "lucide-react";
import { INBOX, MINE, PEOPLE } from "./copy";
import { Avatar } from "./Project";
import g from "../growwork.module.css";

/** One person's day: what is theirs (My Tasks) and what changed (Inbox). */
export default function Day() {
  return (
    <section className={g.section} id="day" data-em-tone="bone">
      <div className={`${g.wrap} ${g.split} ${g.flip}`}>
        <div className={g.say}>
          <p className={g.eyebrow}>My Tasks and Inbox</p>
          <h2>Everyone knows what’s theirs.</h2>
          <p className={g.line}>My Tasks lists everything assigned to you, across every project. Inbox tells you what changed.</p>
        </div>
        <div className={g.dayUi} aria-hidden>
          <div className={g.goal}>
            <p className={g.cardBar}>
              <CircleCheckBig size={16} />
              <b>My Tasks</b>
            </p>
            {MINE.map(({ section, tasks }) => (
              <div key={section}>
                <p className={g.groupName}>
                  {section}
                  <small>{tasks.length}</small>
                </p>
                {tasks.map((t) => (
                  <p key={t.title} className={g.mine}>
                    <i />
                    <span>{t.title}</span>
                    <em>{t.project}</em>
                    <span className={g.due} data-tone={t.tone}>{t.due}</span>
                  </p>
                ))}
              </div>
            ))}
          </div>
          <div className={g.goal}>
            <p className={g.cardBar}>
              <Inbox size={16} />
              <b>Inbox</b>
              <small>2 unread</small>
            </p>
            {INBOX.map((n) => (
              <div key={n.what + n.kind} className={g.note} data-unread={n.unread ? "" : undefined}>
                <Avatar who={n.who} />
                <p>
                  <b>{PEOPLE[n.who]}</b> {n.did} <b>{n.what}</b>
                  <small>
                    {n.kind} · {n.when}
                  </small>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
