import type { Metadata } from "next";
import Reels from "./_components/Reels";
import c from "./c.module.css";

export const metadata: Metadata = {
  title: "Growmerce: AI that helps your store sell",
  description:
    "Growmerce is an AI studio that builds tools for online stores: Growmerce Agent, a shopping assistant shoppers can talk to, and Growsearch, search that understands how they type.",
};

/* Restored from git (ea8dea5, 2 Dec 2026) for comparison; this concept is one reel, so it stays whole.
   Ember home, round 4, piece C: "Reels". The name taken literally. The home
   page is four short vertical videos (the company, the Agent, Growsearch, the
   studio), with the furniture of the format: a segmented progress bar, a
   rec dot, quick cuts, the plush mascot popping up from the bottom edge.
   Light and warm throughout; one headline per reel. */
export default function EmberHomeReelC() {
  return (
    <div className={c.page}>
      <Reels />
    </div>
  );
}
