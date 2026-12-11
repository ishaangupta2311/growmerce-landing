import type { Metadata } from "next";
import HeroV3 from "./_components/HeroV3";
import v from "../../../(site)/_components/screen/v3.module.css";

export const metadata: Metadata = {
  title: "Growmerce: your shoppers know what they want",
  description: "Growmerce makes apps for online stores. Growsearch, the first, is a search bar that understands how shoppers really type.",
};

/* Kept for comparison: only this design's hero. The rest of the page was removed in Dec 2026. */
export default function EmberHomeV3() {
  return (
    <div className={v.page}>
      <HeroV3 />
    </div>
  );
}
