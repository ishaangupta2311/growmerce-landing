import type { Metadata } from "next";
import TermsDoc from "@/components/site/TermsDoc";
import { reelHref } from "../../_components/reel";
import Live from "../_live/Live";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "The terms you agree to when you install and use Growsearch, including plans, billing, the free trial, acceptable use and cancellation.",
};

/* The live terms in the Ember shell. */
export default function ReelTerms() {
  return (
    <Live>
      <TermsDoc bare privacyHref={reelHref.privacy} />
    </Live>
  );
}
