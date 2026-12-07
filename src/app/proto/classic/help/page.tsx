import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import HelpBody from "../../../(site)/help/HelpBody";

export const metadata: Metadata = pageMetadata({
  title: "Help centre",
  description:
    "Every question answered across the site, collected in one place: Growsearch, pricing and the trial, whether it suits your store, and how it compares with the alternatives.",
  path: "/help",
});

/**
 * The help centre.
 *
 * It holds no answers of its own: the topics come from src/lib/faqs.ts, which
 * is also what each page's own FAQ section renders. So this cannot fall behind
 * the pages it collects — there is one copy of every answer, and adding a
 * question anywhere puts it here too.
 */
export default function HelpPage() {
  return (
    <>
      <Navbar />
      <main className="font-bricolage">
        <HelpBody />
      </main>
      <Footer />
    </>
  );
}
