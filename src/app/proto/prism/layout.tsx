import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DM_Mono, DM_Sans, Outfit } from "next/font/google";
import { DemoModalProvider } from "./_components/DemoModal";
import Header from "./_components/Header";
import s from "./prism.module.css";

/* Outfit for display, DM Sans for body and UI, DM Mono for every label on
   glass. All self-hosted through next/font. */
const display = Outfit({ variable: "--font-pr-display", subsets: ["latin"], display: "swap" });
const sans = DM_Sans({ variable: "--font-pr-sans", subsets: ["latin"], display: "swap" });
const mono = DM_Mono({ variable: "--font-pr-mono", subsets: ["latin"], weight: ["400", "500"], display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Growmerce: instruments for the modern store",
    template: "%s · Growmerce (Prism)",
  },
  description: "Growmerce builds AI tools for Shopify stores. Growsearch is live; Assistant, Analytics and Voice are next.",
};

export default function PrismLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${display.variable} ${sans.variable} ${mono.variable} ${s.root}`}>
      <DemoModalProvider>
        <Header />
        <main>{children}</main>
      </DemoModalProvider>
    </div>
  );
}
