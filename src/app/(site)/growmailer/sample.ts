import { productThumb } from "@/components/proto/catalog";

/** The site's demo store and four things from its catalogue fill every piece of sample UI on the page. */
export const STORE = {
  name: "Kiln & Kettle",
  site: "kilnandkettle.shop",
  campaign: "The winter edit",
  subject: "The winter edit is here",
  subjectB: "New knitwear, just landed",
  story: "Warm things for short days. New knitwear, just in.",
  button: "Shop the edit",
};

export const PICKS = [
  { name: "Chunky Knit Sweater", price: "$74", img: productThumb("chunky-sweater-cream") },
  { name: "Merino Beanie", price: "$24", img: productThumb("merino-beanie-rust") },
  { name: "Merino Scarf", price: "$38", img: productThumb("merino-scarf-grey") },
];
export const COAT = productThumb("wool-coat-camel");
