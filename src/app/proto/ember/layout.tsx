import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import SearchLogHydrator from "@/components/proto/SearchLogHydrator";
import SmoothScroll from "../../(site)/_components/SmoothScroll";
import Nav from "../../(site)/_components/Nav";
import Footer from "../../(site)/_components/Footer";
import { DemoModalProvider } from "../../(site)/_components/DemoModal";
import s from "../../(site)/_components/ember.module.css";

/* Archivo does everything: the variable file with its width axis, so the
   giant wordmark can sit at width 125 while the display stays at 100. */
const archivo = Archivo({
  variable: "--font-em-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-em-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Growmerce: the high street of AI tools for ecommerce",
    template: "%s · Growmerce (Ember)",
  },
  description: "Growmerce builds AI tools that plug into online stores. Growsearch is live; the rest are on the way.",
};

export default function EmberLayout({ children }: LayoutProps<"/proto/ember">) {
  return (
    <div className={`${archivo.variable} ${plexMono.variable} ${s.root}`}>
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
