import type { Metadata } from "next";
import { serif } from "../../v2/_components/fonts";
import AgentScene from "./_components/AgentScene";
import Close from "./_components/Close";
import Hero from "./_components/Hero";
import Nobody from "./_components/Nobody";
import Rail from "./_components/Rail";
import SearchScene from "./_components/SearchScene";
import Studio from "./_components/Studio";
import a from "./a.module.css";

export const metadata: Metadata = {
  title: "Growmerce: every shop needs someone at the counter",
  description: "Growmerce is an AI studio that builds tools for online stores. Growmerce Agent talks with your shoppers. Growsearch understands how they type.",
};

/* Reel Light, home A: "Every shop needs someone at the counter."
   A short film in daylight that follows one shopper through one store.
   00 the title card, 01 nobody is there, 02 they ask out loud (Agent, the
   flagship), 03 they type it wrong and still find it (Growsearch), 04 who
   made it, 05 the last frame. The company line opens and closes it. */
export default function ReelHomeA() {
  return (
    <div className={`${serif.variable} ${a.page}`}>
      <Rail />
      <Hero />
      <Nobody />
      <AgentScene />
      <SearchScene />
      <Studio />
      <Close />
    </div>
  );
}
