import { productThumb } from "@/components/proto/catalog";

/** The site's demo store and a few things from its catalogue fill every piece of sample UI on the page. */
export const STORE = {
  name: "Kiln & Kettle",
  site: "kilnandkettle.shop",
  campaign: "The winter edit",
  subject: "The winter edit is here",
  story: "Warm things for short days. New knitwear, just in.",
  button: "Shop the edit",
};

export const SUBJECTS = [STORE.subject, "New knitwear, just landed", "Something warm for the weekend"];

export const PRODUCTS = [
  { id: "sweater", name: "Chunky Knit Sweater", price: "$74", img: productThumb("chunky-sweater-cream") },
  { id: "beanie", name: "Merino Beanie", price: "$24", img: productThumb("merino-beanie-rust") },
  { id: "scarf", name: "Merino Scarf", price: "$38", img: productThumb("merino-scarf-grey") },
  { id: "coat", name: "Wool Overcoat", price: "$189", img: productThumb("wool-coat-camel") },
  { id: "blanket", name: "Linen Throw Blanket", price: "$68", img: productThumb("throw-blanket-oat") },
];
