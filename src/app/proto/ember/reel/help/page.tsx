import type { Metadata } from "next";
import HelpBody from "@/app/help/HelpBody";
import { reelLink } from "../../_components/reel";
import Live from "../_live/Live";

export const metadata: Metadata = {
  title: "Help centre",
  description:
    "Every question answered across the site, collected in one place: Growsearch, pricing and the trial, whether it suits your store, and how it compares with the alternatives.",
};

/* The live help centre's content in the Ember shell (nav and footer come from the layout). */
export default function ReelHelp() {
  return (
    <Live>
      <HelpBody link={reelLink} />
    </Live>
  );
}
