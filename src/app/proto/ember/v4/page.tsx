import type { Metadata } from "next";
import Closing from "./_components/Closing";
import Cost from "./_components/Cost";
import Desk from "./_components/Desk";
import { serif } from "./_components/fonts";
import Report from "./_components/Report";
import Setup from "./_components/Setup";
import Shoppers from "./_components/Shoppers";
import Studio from "./_components/Studio";
import v from "./v4.module.css";

export const metadata: Metadata = {
  title: "Growmerce: good help for your online store",
  description: "Growmerce makes small apps for online stores. Growsearch, the first, helps shoppers find what they came for, even when they misspell it.",
};

/* Ember home, "The owner's desk". Light paper, told from the store owner's
   chair: what you get, what you'll see, how fast it's set up, what it costs,
   who makes it. The product shows up as papers on the desk. */
export default function EmberHomeV4() {
  return (
    <div className={`${serif.variable} ${v.page}`}>
      <Desk />
      <Shoppers />
      <Report />
      <Setup />
      <Cost />
      <Studio />
      <Closing />
    </div>
  );
}
