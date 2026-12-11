import type { Metadata } from "next";
import { Instrument_Serif, Inter, Inter_Tight } from "next/font/google";
import Nav from "./_components/Nav";
import { DemoModalProvider } from "./_components/DemoModal";
import styles from "./daylight.module.css";

const display = Inter_Tight({
  variable: "--font-dl-display",
  subsets: ["latin"],
  display: "swap",
});

const sans = Inter({
  variable: "--font-dl-sans",
  subsets: ["latin"],
  display: "swap",
});

const serif = Instrument_Serif({
  variable: "--font-dl-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Growmerce: shoppers talk, your store listens",
    template: "%s · Growmerce (Daylight)",
  },
  description: "Growmerce builds AI tools that plug into Shopify. The first, Growsearch, is live today.",
};

export default function DaylightLayout({ children }: LayoutProps<"/proto/daylight">) {
  return (
    <div className={`${display.variable} ${sans.variable} ${serif.variable} ${styles.root}`}>
      <DemoModalProvider>
        <Nav />
        <main>{children}</main>
      </DemoModalProvider>
    </div>
  );
}
