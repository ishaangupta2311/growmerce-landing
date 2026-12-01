import type { Metadata } from "next";
import { Suspense } from "react";
import PaletteFrame from "./_components/PaletteFrame";

export const metadata: Metadata = { title: "Current design, new colours (prototype)" };

/* The live site's own pages, re-coloured by swapping its brand tokens. */
export default function ClassicLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={children}>
      <PaletteFrame>{children}</PaletteFrame>
    </Suspense>
  );
}
