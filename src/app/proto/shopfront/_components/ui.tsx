import type { ReactNode } from "react";
import Reveal from "./Reveal";

/** Eyebrow + serif H2 + one line of body, the way every section opens. */
export function SectionHead({
  eyebrow,
  title,
  body,
  align = "left",
  max = "max-w-[640px]",
  size = "h2",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  body?: ReactNode;
  align?: "left" | "center";
  max?: string;
  size?: "h2" | "h2-sm";
  className?: string;
}) {
  return (
    <Reveal className={`${align === "center" ? "mx-auto text-center" : ""} ${max} ${className}`}>
      {eyebrow ? <p className="eyebrow text-(--green)">{eyebrow}</p> : null}
      <h2 className={`${size} ${eyebrow ? "mt-5" : ""}`}>{title}</h2>
      {body ? <p className="mt-5 text-[17px] leading-[1.55] text-(--ink-2)">{body}</p> : null}
    </Reveal>
  );
}
