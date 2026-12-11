import { prismArt } from "./_components/assets";
import Hero from "./_components/Hero";

/* Kept for comparison: only this design's hero. The rest of the page was removed in Dec 2026. */
export default function PrismHero() {
  return <Hero poster={prismArt().src["P-02"]} />;
}
