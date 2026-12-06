import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import TermsDoc from "@/components/site/TermsDoc";

export const metadata: Metadata = pageMetadata({
  title: "Terms & Conditions",
  description:
    "The terms you agree to when you install and use Growsearch, including plans, billing, the free trial, acceptable use and cancellation.",
  path: "/terms",
});

export default function TermsPage() {
  return <TermsDoc />;
}
