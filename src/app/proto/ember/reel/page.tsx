import type { Metadata } from "next";
import { serif } from "../v2/_components/fonts";
import AgentFilm from "./_home/AgentFilm";
import Close from "./_home/Close";
import Hero from "./_home/Hero";
import Rail from "./_home/Rail";
import Reels from "./_home/Reels";
import SearchFilm from "./_home/SearchFilm";
import Studio from "./_home/Studio";
import { SunTravel } from "./_home/Sun";
import a from "./_home/home.module.css";

export const metadata: Metadata = {
  title: "Growmerce: AI staff for every online store",
  description: "Growmerce is an AI studio that builds tools for online stores, so shoppers find the right thing and buy it. No hiring, no code. Growmerce Agent answers your shoppers. Growsearch understands how they type.",
};

/* Reel Light, the home page: a short film in daylight about the company.
   00 the title card (the studio ident: every shop on the film gets staffed),
   01 Growmerce Agent and 02 Growsearch, each as its name and the problems it
   is for, one at a time (no fix shown; that is on the tool's own page),
   03 the showreel (four short reels of what the studio's work does), 04 who
   made it, 05 the last frame. */
const SUN_SCENES = ["sc-title", "sc-agent", "sc-search"] as const;

export default function ReelHome() {
  return (
    <div className={`${serif.variable} ${a.page}`}>
      <Rail />
      <Hero />
      <AgentFilm />
      <SearchFilm />
      <Reels />
      <Studio />
      <Close />
      <SunTravel scenes={SUN_SCENES} />
    </div>
  );
}
