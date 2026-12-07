import type { ReactNode } from "react";
import l from "./live.module.css";

/**
 * Frame for a live page's body inside the Ember shell (the shell supplies the
 * nav, the footer and `<main>`). `data-em-tone="bone"` gives the nav its dark
 * ink on the page's light ground, then the footer hands it back to the sand.
 * `font-bricolage` is what the live pages put on their own `<main>`.
 */
export default function Live({ children }: { children: ReactNode }) {
  return (
    <div className={`${l.live} font-bricolage`} data-em-tone="bone">
      {children}
    </div>
  );
}
