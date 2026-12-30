import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { GROWSEARCH_HOME } from "@/lib/site-urls";
import Rail from "../../(site)/_tools/Rail";
import { COST, FEATURES, LEDGER, SEARCHES } from "./_components/copy";
import { Close, Cost, Features, Ledger } from "./_components/Ends";
import Hero from "./_components/Hero";
import Searches from "./_components/Searches";
import t from "../../(site)/_tools/tools.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Growsearch: Search That Understands What Shoppers Mean",
  description:
    "Shoppers ask your search bar the way they’d ask your best salesperson. Now it answers like one. AI-powered e-commerce search for Shopify and WooCommerce.",
  path: GROWSEARCH_HOME,
  image: { url: "/og/growsearch.jpg", width: 1200, height: 630, alt: "Growsearch: search that gets what shoppers mean. A search for “skincare under $20” finds three products." },
});

const RAIL = [...SEARCHES.map((sc) => ({ id: sc.id, name: sc.name })), { id: LEDGER.id, name: LEDGER.name, dark: true }, { id: FEATURES.id, name: FEATURES.name }, { id: COST.id, name: COST.name }];

/* Growsearch, the live tool: the Search Reel cut down and brought into
   daylight. A glass search bar in front of the whole shelf, four real
   searches, the cut to what the owner sees, every feature, the price, and
   the install. */
export default function GrowsearchReel() {
  return (
    <div className={t.page}>
      <Hero />
      <div className={t.film}>
        <Rail scenes={RAIL} label="The scenes" />
        <Searches />
        <Ledger />
        <Features />
        <Cost />
      </div>
      <Close />
    </div>
  );
}
