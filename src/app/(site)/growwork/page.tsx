import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { PLUSH, REEL, Sibling } from "../_tools/bits";
import EarlyAccess from "../_tools/EarlyAccess";
import { BarChart3, Briefcase, Globe, LayoutTemplate, ListChecks, MessageSquare } from "lucide-react";
import { CTA, MORE, SCATTERED, SIBLING, SOURCE, TOOL } from "./_components/copy";
import Day from "./_components/Day";
import Goals from "./_components/Goals";
import Hero from "./_components/Hero";
import Price from "./_components/Price";
import Views from "./_components/Views";
import g from "./growwork.module.css";
import t from "../_tools/tools.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Grow Work: free project management for small teams",
  description:
    "Grow Work keeps your team's tasks, projects and goals in one place. See work as a list, board, calendar or timeline. Free for up to 15 people. Get early access.",
  path: "/growwork",
  image: { url: "/og/growwork.jpg", width: 1200, height: 630, alt: "Grow Work: everyone knows what’s next. Four plush teammates in front of a project board." },
});

const MORE_ICON = { subtasks: ListChecks, comments: MessageSquare, templates: LayoutTemplate, portfolios: Briefcase, reports: BarChart3, guests: Globe };

/* Grow Work's front door: what it is, the app itself drawn in HTML, the
   problem it answers, the four views of a project, one person's day, a goal,
   the rest of the app in a line each, the price, and the way in. */
export default function GrowWork() {
  return (
    <div className={`${t.page} ${g.work}`}>
      <Hero />
      <section className={g.section} data-em-tone="bone">
        <div className={`${g.wrap} ${g.why}`}>
          <h2>{SCATTERED.title}</h2>
          <div>
            <ul>
              {SCATTERED.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p>{SCATTERED.answer}</p>
          </div>
        </div>
      </section>
      <Views />
      <Day />
      <Goals />
      <section className={g.section} id="more" data-em-tone="bone">
        <div className={g.wrap}>
          <p className={g.eyebrow}>Also in the app</p>
          <h2>The rest of the kit.</h2>
          <ul className={g.kit}>
            {MORE.map(({ key, name, line }) => {
              const Icon = MORE_ICON[key];
              return (
                <li key={key}>
                  <Icon size={18} aria-hidden />
                  <b>{name}</b>
                  <span>{line}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <Price />
      <section className={g.close} data-em-tone="bone">
        <div className={g.wrap}>
          <p className={g.eyebrow}>Early access</p>
          <h2>Bring your team in early.</h2>
          <p className={g.line}>Leave your email. We’ll write when your team can come in.</p>
          <EarlyAccess tool={TOOL} source={SOURCE}>{CTA}</EarlyAccess>
          <div className={g.next}>
            <Sibling
            to={REEL.agent}
            name="Growmerce Agent"
            line={SIBLING}
            art={
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`${PLUSH}/p-front.webp`} alt="" loading="lazy" width={900} height={900} />
            }
            />
          </div>
        </div>
      </section>
    </div>
  );
}
