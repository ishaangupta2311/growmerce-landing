import type { Metadata } from "next";
import { serif } from "../v2/_components/fonts";
import AgentFilm from "./_home/AgentFilm";
import Close from "./_home/Close";
import Hero from "./_home/Hero";
import Nobody from "./_home/Nobody";
import Rail from "./_home/Rail";
import Reels from "./_home/Reels";
import SearchFilm from "./_home/SearchFilm";
import Studio from "./_home/Studio";
import a from "./_home/home.module.css";

export const metadata: Metadata = {
  title: "Growmerce: AI staff for every online store",
  description:
    "Growmerce is an AI studio that builds tools for online stores, so shoppers find the right thing and buy it. No hiring, no code. Growmerce Agent answers your shoppers. Growsearch understands how they type.",
};

/* Reel Light, the home page: a short film in daylight about the company.
   00 the title card (the studio ident: every shop on the film gets staffed),
   01 the problem in general (a full shop, nobody in it), 02 Growmerce Agent
   and 03 Growsearch, each as its name and a short film of the problem it is
   for (no fix shown; that is on the tool's own page), 04 the showreel (four
   short reels of what the studio's work does), 05 who made it, 06 the last
   frame. */
export default function ReelHome() {
  return (
    <div className={`${serif.variable} ${a.page}`}>
      <Rail />
      <Hero />
      <Nobody />
      <AgentFilm />
      <SearchFilm />
      <Reels />
      <Studio />
      <Close />
    </div>
  );
}
