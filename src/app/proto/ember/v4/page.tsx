import type { Metadata } from "next";
import Desk from "./_components/Desk";
import { serif } from "./_components/fonts";
import v from "./v4.module.css";

export const metadata: Metadata = {
  title: "Growmerce: good help for your online store",
  description: "Growmerce makes small apps for online stores. Growsearch, the first, helps shoppers find what they came for, even when they misspell it.",
};

/* Kept for comparison: only this design's hero. The rest of the page was removed in Dec 2026. */
export default function EmberHomeV4() {
  return (
    <div className={`${serif.variable} ${v.page}`}>
      <Desk />
    </div>
  );
}
