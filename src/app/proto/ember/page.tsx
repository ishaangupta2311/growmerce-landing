import type { Metadata } from "next";
import Hero from "./_components/Hero";

export const metadata: Metadata = {
  title: "Growmerce: the high street of AI tools for ecommerce",
};

/* Kept for comparison: only this design's hero. The rest of the page was removed in Dec 2026. */
export default function EmberHero() {
  return <Hero />;
}
