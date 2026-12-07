import type { ReactNode } from "react";
import v from "../v2.module.css";

/** The italic serif accent word. `tone` picks the colour for the surface it sits on. */
export default function Em({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "warm" | "red" }) {
  return <em className={`${v.em} ${tone === "warm" ? v.emWarm : tone === "red" ? v.emRed : ""}`}>{children}</em>;
}
