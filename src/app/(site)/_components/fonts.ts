import { Instrument_Serif } from "next/font/google";

/* The one accent face: an italic serif for a single word in each big
   headline, against Archivo everywhere else. Loaded only on this page. */
export const serif = Instrument_Serif({
  variable: "--font-v2-serif",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
});
