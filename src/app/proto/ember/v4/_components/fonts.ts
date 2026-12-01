import { Fraunces } from "next/font/google";

/* The headline face on this page only: Fraunces, a soft old-style serif, set
   large and light against Archivo for the small print. Variable, so the
   optical size follows the type size by itself. */
export const serif = Fraunces({
  variable: "--font-v4-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
  display: "swap",
});
