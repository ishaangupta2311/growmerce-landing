import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import TryBody from "@/app/try/TryBody";
import { reelHref } from "../_components/reel";
import Live from "../_live/Live";

export const metadata: Metadata = pageMetadata({
  title: "Try it free",
  description:
    "Give us your store's domain and we'll draw Growsearch on your own storefront, your colours, your products, in about twenty seconds. No install, no card.",
  path: "/try",
});

/* The live free-trial page's content in the Ember shell. */
export default function ReelTry() {
  return (
    <Live>
      <TryBody privacyHref={reelHref.privacy} />
    </Live>
  );
}
