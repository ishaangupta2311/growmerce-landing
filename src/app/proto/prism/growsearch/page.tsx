import type { Metadata } from "next";
import { prismArt } from "../_components/assets";
import GrowsearchPage from "../_components/GrowsearchPage";

export const metadata: Metadata = {
  title: "Growsearch: search that understands shoppers",
  description: "An AI search bar for Shopify stores. Shoppers type the way they talk; it finds the product, fixes the typo and never shows an empty page.",
};

export default function Page() {
  const art = prismArt();
  return <GrowsearchPage poster={art.src["P-02"]} />;
}
