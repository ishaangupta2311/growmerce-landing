import type { Offer } from "@/lib/growsearch/woocommerce";

export function offerForInterval(offers: Offer[], interval: Offer["interval"], name: string) {
  const choices = offers.filter((offer) => offer.interval === interval);
  return choices.find((offer) => offer.name === name) ?? choices[0];
}
