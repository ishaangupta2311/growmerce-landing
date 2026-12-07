import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import TryBody from "../../../try/TryBody";

export const metadata: Metadata = pageMetadata({
  title: "Try it free",
  description:
    "Give us your store's domain and we'll draw Growsearch on your own storefront, your colours, your products, in about twenty seconds. No install, no card.",
  path: "/try",
});

export default function TryPage() {
  return (
    <>
      <Navbar />
      <main className="font-bricolage">
        <TryBody />
      </main>
      <Footer />
    </>
  );
}
