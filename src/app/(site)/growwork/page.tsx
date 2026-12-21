import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { serif } from "../_components/fonts";
import Hero from "./_components/Hero";
import { Goals, TeamPrice, Views } from "./_components/Workspace";
import g from "./growwork.module.css";
import t from "../_tools/tools.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Grow Work: free project management for small teams",
  description:
    "Grow Work keeps your team's tasks, projects and goals in one place. See work as a list, board, calendar or timeline. Free for up to 15 people. Get early access.",
  path: "/growwork",
  image: { url: "/og/growwork.jpg", width: 1200, height: 630, alt: "Grow Work: everyone knows what’s next. Four plush teammates in front of a project board." },
});

export default function GrowWork() {
  return (
    <div className={`${serif.variable} ${t.page} ${g.work}`}>
      <Hero />
      <Views />
      <Goals />
      <TeamPrice />
    </div>
  );
}
