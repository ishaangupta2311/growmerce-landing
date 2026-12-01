import type { Metadata } from "next";
import DealPoster from "./_components/DealPoster";
import HeroPoster from "./_components/HeroPoster";
import RulesPoster from "./_components/RulesPoster";
import SearchPoster from "./_components/SearchPoster";
import ShelfPoster from "./_components/ShelfPoster";
import c from "./v5.module.css";

export const metadata: Metadata = {
  title: "Growmerce: smart apps for online shops",
  description: "Growmerce makes apps that help online stores sell. Growsearch, the first, is a search bar that finds what your shoppers mean.",
};

/* Ember home, "Poster". Five flat-colour posters pasted one over the other:
   who we are, the app that is live, what is coming, how we build, the deal.
   Giant condensed type, about a hundred words, one 3D object. */
export default function EmberHomeV5() {
  return (
    <div className={c.page}>
      <HeroPoster />
      <SearchPoster />
      <ShelfPoster />
      <RulesPoster />
      <DealPoster />
    </div>
  );
}
