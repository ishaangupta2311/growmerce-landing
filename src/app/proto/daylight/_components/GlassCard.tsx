import type { CSSProperties, ReactNode } from "react";
import styles from "../daylight.module.css";

/** The glass recipe from round2.md §2.1, as a card. */
export default function GlassCard({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`${styles.glass} ${className}`} style={{ padding: "16px 18px", ...style }}>
      {children}
    </div>
  );
}
