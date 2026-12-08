import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import TermsDoc from "../_legal/TermsDoc";
import { reelHref } from "../_components/reel";

export const metadata: Metadata = pageMetadata({
  title: "Terms & Conditions",
  description:
    "The terms you agree to when you install and use Growsearch, including plans, billing, the free trial, acceptable use and cancellation.",
  path: "/terms",
});

/* The terms, in the reel's daylight (see ../_legal). */
export default function ReelTerms() {
  return <TermsDoc privacyHref={reelHref.privacy} />;
}
