import type { ReactNode } from "react";
import a from "./home.module.css";

/** The clapper line that opens a scene: stripes, scene number, title, and an optional status tag. */
export default function Slate({ n, children, tag, live = false }: { n: string; children: ReactNode; tag?: string; live?: boolean }) {
  return (
    <p className={a.slate}>
      <i className={a.clap} aria-hidden />
      <b>{n}</b>
      <span>{children}</span>
      {tag ? <span className={live ? a.tagLive : a.tag}>{tag}</span> : null}
    </p>
  );
}
