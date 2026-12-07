import { SEEDED_TOTALS } from "@/components/proto/search-log";

/**
 * The demo store's month, day by day. One series for both the dashboard and
 * the analytics phone, and it adds up to the seeded total exactly, so the
 * sparkline and the headline number tell the same story.
 */
export const SERIES = [113, 125, 133, 118, 144, 152, 140, 132, 147, 157, 168, 152, 142, 160, 172, 182, 167, 156, 174, 186, 196, 176, 163, 184, 194, 206, 190, 176, 196, 211];

if (process.env.NODE_ENV !== "production") {
  const sum = SERIES.reduce((a, b) => a + b, 0);
  if (sum !== SEEDED_TOTALS.searches) console.warn(`Daylight dashboard: the series sums to ${sum}, not ${SEEDED_TOTALS.searches}.`);
}

/** The demo label every seeded figure carries (round2-build.md, corrections). */
export const DEMO_LABEL = "Demo store";

export const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
export const int = (n: number) => Math.round(n).toLocaleString("en-US");
