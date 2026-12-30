"use client";

import { CircleCheckBig, Inbox } from "lucide-react";
import { CheckIcon } from "../../_components/icons";
import { INBOX, MINE, PEOPLE } from "./copy";
import { Avatar, useProject } from "./Project";
import g from "../growwork.module.css";

/** One person's day: what is theirs (My Tasks) and what changed (Inbox). Her launch tasks are the hero's. */
export default function Day() {
  const { tasks, toggle } = useProject();
  return (
    <section className={g.section} id="day" data-em-tone="bone">
      <div className={`${g.wrap} ${g.split} ${g.flip}`}>
        <div className={g.say}>
          <p className={g.eyebrow}>My Tasks &amp; Inbox</p>
          <h2>Stay On Top Of Your Tasks &amp; Every Update</h2>
          <p className={g.line}>See what’s assigned to you, what’s due next, and what your team has updated. My Tasks and Inbox keep the work that needs your attention in one place.</p>
        </div>
        <div className={g.dayUi}>
          <div className={g.goal}>
            <p className={g.cardBar}>
              <CircleCheckBig size={16} aria-hidden />
              <b>My Tasks</b>
            </p>
            {MINE.map(({ section, tasks: rows }) => (
              <div key={section}>
                <p className={g.groupName}>
                  {section}
                  <small>{rows.length}</small>
                </p>
                {rows.map((t) => {
                  const done = t.key ? tasks.find((x) => x.key === t.key)!.status === "done" : false;
                  return (
                    <p key={t.title} className={g.mine} data-done={done ? "" : undefined}>
                      {t.key ? (
                        <button type="button" role="checkbox" aria-checked={done} aria-label={`${t.title}: done`} className={g.check} onClick={() => toggle(t.key!)}>
                          <CheckIcon />
                        </button>
                      ) : (
                        <i aria-hidden />
                      )}
                      <span>{t.title}</span>
                      <em>{t.project}</em>
                      <span className={g.due} data-tone={done ? "past" : t.tone}>{t.due}</span>
                    </p>
                  );
                })}
              </div>
            ))}
          </div>
          <div className={g.goal} aria-hidden>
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
