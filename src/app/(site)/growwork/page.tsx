import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import EarlyAccess from "../_tools/EarlyAccess";
import { BarChart3, Briefcase, Globe, LayoutTemplate, ListChecks, MessageSquare } from "lucide-react";
import { CTA, MORE, SOURCE, TOOL } from "./_components/copy";
import Day from "./_components/Day";
import Goals from "./_components/Goals";
import Hero from "./_components/Hero";
import Price from "./_components/Price";
import { ProjectProvider } from "./_components/Project";
import Scattered from "./_components/Scattered";
import Teams from "./_components/Teams";
import { GROWWORK_FAQ } from "@/lib/faqs";
import Faq from "../_tools/Faq";
import g from "./growwork.module.css";
import t from "../_tools/tools.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Grow Work: Project Management Made Simple for Every Team",
  description:
    "Grow Work brings tasks, deadlines, and projects into one place, making it easier to manage workflows and track progress. Free for up to 15 people.",
  path: "/growwork",
  image: { url: "/og/growwork.jpg", width: 1200, height: 630, alt: "Grow Work: everyone knows what’s next. Four plush teammates in front of a project board." },
});

const MORE_ICON = { subtasks: ListChecks, comments: MessageSquare, templates: LayoutTemplate, portfolios: Briefcase, reports: BarChart3, guests: Globe };

/* Grow Work's front door: what it is, the app itself drawn in HTML and
   working (one project, shared by every picture of it down the page), the
   problem it answers, one person's day, a goal,
   the rest of the app in a line each, what each kind of team does with it,
   the price, the questions, and the way in. */
export default function GrowWork() {
  return (
    <div className={`${t.page} ${g.work}`}>
      <ProjectProvider>
      <Hero />
      <Scattered />
      <Day />
      <Goals />
      <section className={g.section} id="more" data-em-tone="bone">
        <div className={g.wrap}>
          <h2>Get More Done With These Additional Features</h2>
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
      <Teams />
      <Price />
      <div className={g.faq}>
        <Faq id="questions" title="Frequently Asked Questions" items={GROWWORK_FAQ} />
      </div>
      <section className={g.close} data-em-tone="bone">
        <div className={g.wrap}>
          <p className={g.eyebrow}>Early access</p>
          <h2>Ready To Make Workflow Management Easier?</h2>
          <p className={`${g.line} ${g.lineWide}`}>Join the Grow Work early-access list, and we’ll let you know when you can get started.</p>
          <EarlyAccess tool={TOOL} source={SOURCE}>{CTA}</EarlyAccess>
        </div>
      </section>
      </ProjectProvider>
    </div>
  );
}
