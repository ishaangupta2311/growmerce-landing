import type { Metadata } from "next";
import HeroPoster from "./_components/HeroPoster";
import c from "./v5.module.css";

export const metadata: Metadata = {
  title: "Growmerce: smart apps for online shops",
  description: "Growmerce makes apps that help online stores sell. Growsearch, the first, is a search bar that finds what your shoppers mean.",
};

/* Kept for comparison: only this design's hero. The rest of the page was removed in Dec 2026. */
export default function EmberHomeV5() {
  return (
    <div className={c.page}>
      <HeroPoster />
    </div>
  );
}
