import type { Metadata } from "next";
import FinalCta from "./_components/FinalCta";
import Hero from "./_components/Hero";
import Lineup from "./_components/Lineup";
import LiveInMinutes from "./_components/LiveInMinutes";
import MeetGrowsearch from "./_components/MeetGrowsearch";

export const metadata: Metadata = {
  title: { absolute: "Growmerce: plug AI into your store (Lantern)" },
};

export default function LanternHome() {
  return (
    <>
      <Hero />
      <Lineup />
      <MeetGrowsearch />
      <LiveInMinutes />
      <FinalCta />
    </>
  );
}
