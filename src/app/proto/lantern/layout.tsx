import type { Metadata } from "next";
import type { ReactNode } from "react";
import { JetBrains_Mono, Sora } from "next/font/google";
import SearchLogHydrator from "@/components/proto/SearchLogHydrator";
import { DemoModalProvider } from "./_components/DemoModal";
import Footer from "./_components/Footer";
import Nav from "./_components/Nav";
import SmoothScroll from "./_components/SmoothScroll";
import styles from "./lantern.module.css";

/* Sora for everything that reads; JetBrains Mono for the micro labels.
   Both self-hosted through next/font. */
const sora = Sora({
  variable: "--font-ln-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-ln-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Growmerce: plug AI into your store",
    template: "%s · Growmerce (Lantern)",
  },
  description:
    "Growmerce builds AI tools that install into Shopify in minutes. Growsearch, the AI search bar, is live; more are on the bench.",
};

export default function LanternLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${sora.variable} ${mono.variable} ${styles.root}`}>
      <SearchLogHydrator />
      <SmoothScroll />
      <DemoModalProvider>
        <Nav />
        <main>{children}</main>
        <Footer />
      </DemoModalProvider>
    </div>
  );
}
