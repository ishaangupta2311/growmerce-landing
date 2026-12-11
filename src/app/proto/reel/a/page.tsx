import type { Metadata } from "next";
import { serif } from "@/app/(site)/_components/fonts";
import Hero from "./_components/Hero";
import a from "./a.module.css";

export const metadata: Metadata = {
  title: "Growmerce: every shop needs someone at the counter",
};

/* Reel Light, home A (2 Dec 2026): "Every shop needs someone at the counter."
   Restored from git (ea8dea5) for comparison; only the hero. */
export default function ReelHeroA() {
  return (
    <div className={`${serif.variable} ${a.page}`}>
      <Hero />
    </div>
  );
}
