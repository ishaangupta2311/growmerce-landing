import type { Metadata } from "next";
import { Archivo, Inter, JetBrains_Mono } from "next/font/google";
import Header from "./_components/Header";
import { DemoModalProvider } from "./_components/DemoModal";
import styles from "./instrument.module.css";

const archivo = Archivo({
  variable: "--font-ins-display",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-ins-sans",
  subsets: ["latin"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-ins-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Growsearch: search that understands shoppers, and shows you the receipts",
    template: "%s · Growsearch (prototype B)",
  },
  description:
    "Growsearch replaces your Shopify search with one that reads full sentences, never dead-ends, and shows you which searches led to an add to cart.",
};

export default function InstrumentLayout({ children }: LayoutProps<"/proto/instrument">) {
  return (
    <div className={`${archivo.variable} ${inter.variable} ${mono.variable} ${styles.root}`}>
      <DemoModalProvider>
        <Header />
        <main>{children}</main>
      </DemoModalProvider>
    </div>
  );
}
