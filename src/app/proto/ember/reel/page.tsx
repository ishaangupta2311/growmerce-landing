import type { Metadata } from "next";
import { serif } from "../v2/_components/fonts";
import AgentScene from "./_home/AgentScene";
import Close from "./_home/Close";
import Hero from "./_home/Hero";
import Nobody from "./_home/Nobody";
import Rail from "./_home/Rail";
import Reels from "./_home/Reels";
import SearchScene from "./_home/SearchScene";
import Studio from "./_home/Studio";
import a from "./_home/home.module.css";

export const metadata: Metadata = {
  title: "Growmerce: AI staff for every online store",
  description:
    "Growmerce is an AI studio that builds tools for online stores, so shoppers find the right thing and buy it. No hiring, no code. Growmerce Agent talks with your shoppers. Growsearch understands how they type.",
};

/* Reel Light, the home page: a short film in daylight about the company.
   00 the title card (the studio ident: every shop on the film gets staffed),
   01 nobody is there, 02 they ask out loud (Growmerce Agent, the flagship),
   03 they type it wrong and still find it (Growsearch), 04 the showreel
   (four short reels: the rest of what the studio's work does), 05 who made
   it, 06 the last frame. */
export default function ReelHome() {
  return (
    <div className={`${serif.variable} ${a.page}`}>
      <Rail />
      <Hero />
      <Nobody />
      <AgentScene />
      <SearchScene />
      <Reels />
      <Studio />
      <Close />
    </div>
  );
}
