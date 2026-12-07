import type { Metadata } from "next";
import Close from "./_components/Close";
import HeroV3 from "./_components/HeroV3";
import Ledger from "./_components/Ledger";
import Scenes from "./_components/Scenes";
import Studio from "./_components/Studio";
import v from "../../../(site)/_components/screen/v3.module.css";

export const metadata: Metadata = {
  title: "Growmerce: your shoppers know what they want",
  description: "Growmerce makes apps for online stores. Growsearch, the first, is a search bar that understands how shoppers really type.",
};

/* Ember home, third take: "The shopper's eye". The page is a short film in
   the dark, told from the shopper's side. A phone held up to the light, then
   four real searches, each one its own scene, then the cut to the owner's
   side of the counter, the studio that made it, and the terms. */
export default function EmberHomeV3() {
  return (
    <div className={v.page}>
      <HeroV3 />
      <Scenes />
      <Ledger />
      <Studio />
      <Close />
    </div>
  );
}
