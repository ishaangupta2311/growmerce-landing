import type { Metadata } from "next";
import Rail from "../_tools/Rail";
import { COST, LEDGER, SEARCHES } from "./_components/copy";
import { Close, Cost, Ledger } from "./_components/Ends";
import Hero from "./_components/Hero";
import Searches from "./_components/Searches";
import t from "../_tools/tools.module.css";

export const metadata: Metadata = {
  title: "Growsearch: search that gets what shoppers mean",
  description: "Growsearch is a search bar for online stores that understands how shoppers really type: typos, budgets, “not white”, plain words. From $49 a month, 14 days free.",
};

const RAIL = [...SEARCHES.map((sc) => ({ id: sc.id, name: sc.slate })), { id: LEDGER.id, name: LEDGER.name, dark: true }, { id: COST.id, name: COST.name }];

/* Growsearch, the live tool: the Search Reel cut down and brought into
   daylight. A glass search bar in front of the whole shelf, four real
   searches, the cut to what the owner sees, the price, and the install. */
export default function GrowsearchReel() {
  return (
    <div className={t.page}>
      <Hero />
      <div className={t.film}>
        <Rail scenes={RAIL} label="The scenes" />
        <Searches />
        <Ledger />
        <Cost />
      </div>
      <Close />
    </div>
  );
}
