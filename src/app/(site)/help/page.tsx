import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import HelpBody from "./HelpBody";

export const metadata: Metadata = pageMetadata({
  title: "Help centre",
  description:
    "Every question answered across the site, collected in one place: Growsearch, pricing and the trial, whether it suits your store, and how it compares with the alternatives.",
  path: "/help",
});

/* The help centre (nav and footer come from the layout). */
export default function ReelHelp() {
  return <HelpBody />;
}
