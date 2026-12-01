import type { ReactNode } from "react";
import Reveal from "./Reveal";

export default function SectionHead({
  eyebrow,
  title,
  lede,
  tone = "dark",
  className = "",
  align = "left",
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  tone?: "dark" | "paper";
  className?: string;
  align?: "left" | "center";
}) {
  return (
    <Reveal className={`${align === "center" ? "mx-auto text-center" : ""} max-w-[760px] ${className}`}>
      <p className={`label ${tone === "paper" ? "text-(--paper-2)" : "text-(--signal)"}`}>{eyebrow}</p>
      <h2 className="h2 mt-4">{title}</h2>
      {lede ? (
        <p className={`mt-4 max-w-[60ch] text-[17px] leading-[1.6] ${align === "center" ? "mx-auto" : ""} ${tone === "paper" ? "text-(--paper-2)" : "text-(--text-2)"}`}>
          {lede}
        </p>
      ) : null}
    </Reveal>
  );
}
