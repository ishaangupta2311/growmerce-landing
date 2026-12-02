import { Fraunces } from "next/font/google";

/* The film's store has a look of its own, so the bolt-on search box can
   clash with it: a soft serif for its name, headings and product titles. */
export const storeSerif = Fraunces({
  variable: "--font-sf-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});
