import type { Metadata } from "next";
import { serif } from "../../../(site)/_components/fonts";
import HeroV2 from "./_components/HeroV2";
import v from "./v2.module.css";

export const metadata: Metadata = {
  title: "Growmerce: apps that help your store sell",
  description: "Growmerce builds smart apps for online stores. Growsearch, the first, helps shoppers find what they want, even when they misspell it.",
};

/* Kept for comparison: only this design's hero. The rest of the page was removed in Dec 2026. */
export default function EmberHomeV2() {
  return (
    <div className={`${serif.variable} ${v.page}`}>
      <HeroV2 />
    </div>
  );
}
