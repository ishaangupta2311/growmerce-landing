import type { Metadata } from "next";
import { wooSale } from "@/lib/growsearch/woo-sale";
import { SHARED_OPEN_GRAPH } from "@/lib/page-metadata";
import { serif } from "./_components/fonts";
import AgentFilm from "./_home/AgentFilm";
import Close from "./_home/Close";
import Faq from "./_home/Faq";
import Hero from "./_home/Hero";
import Rail from "./_home/Rail";
import Reels from "./_home/Reels";
import SearchFilm from "./_home/SearchFilm";
import SnapZone from "./_home/SnapZone";
import Stores from "./_home/Stores";
import Studio from "./_home/Studio";
import { SunTravel } from "./_home/Sun";
import a from "./_home/home.module.css";

const TITLE = "Growmerce: Smarter AI For E-Commerce Stores";
const DESCRIPTION =
  "AI tools that help shoppers find what they’re looking for and help stores boost sales. Growmerce answers shoppers, finds products, and helps them check out.";

/* The home page's title already says whose it is, so it skips the layout's suffix. The canonical is "/" on
   every host, which marks any copy served elsewhere as a duplicate. */
export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { ...SHARED_OPEN_GRAPH, title: TITLE, description: DESCRIPTION, url: "/" },
};

/* Reel Light, the home page: a short film in daylight about the company.
   00 the title card (the studio ident: every shop on the film gets staffed),
   01 Growmerce Agent and 02 Growsearch, each as its name and the problems it
   is for, one at a time (no fix shown; that is on the tool's own page),
   03 the showreel (four short reels of what the studio's work does), 04 who
   made it, 05 what stores see with it, 06 questions, 07 the last frame. */
const SUN_SCENES = ["sc-title", "sc-agent", "sc-search"] as const;

/* Whether WooCommerce stores can buy yet comes from the billing service,
   asked once an hour (sooner after no answer: src/lib/growsearch/woo-sale.ts). */
export const revalidate = 3600;

export default async function ReelHome() {
  const woo = (await wooSale()).state;
  return (
    <div className={`${serif.variable} ${a.page}`}>
      <Rail />
      <Hero />
      <AgentFilm />
      <SearchFilm />
      <SnapZone />
      <Reels woo={woo} />
      <Studio />
      <Stores />
      <Faq />
      <Close />
      <SunTravel scenes={SUN_SCENES} />
    </div>
  );
}
