import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import SearchLogHydrator from "@/components/proto/SearchLogHydrator";
import Header from "./_components/Header";
import Footer from "./_components/Footer";
import SmoothScroll from "./_components/SmoothScroll";
import { DemoModalProvider } from "./_components/DemoModal";
import styles from "./shopfront.module.css";

/* Instrument Serif for H1 and H2 only; Geist for everything else; Geist Mono
   for labels and numbers. All self-hosted through next/font. */
const serif = Instrument_Serif({
  variable: "--font-sf-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const sans = Geist({
  variable: "--font-sf-sans",
  subsets: ["latin"],
  display: "swap",
});

const mono = Geist_Mono({
  variable: "--font-sf-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Growsearch: search that understands what shoppers mean",
    template: "%s · Growsearch (prototype A)",
  },
  description:
    "Growsearch replaces your Shopify search with one that reads full sentences, offers the nearest thing when you don't stock it, and shows you which searches turned into orders.",
};

export default function ShopfrontLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${serif.variable} ${sans.variable} ${mono.variable} ${styles.root}`}>
      <SearchLogHydrator />
      <SmoothScroll />
      <DemoModalProvider>
        <Header />
        <main>{children}</main>
        <Footer />
      </DemoModalProvider>
    </div>
  );
}
