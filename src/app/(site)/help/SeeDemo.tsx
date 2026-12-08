"use client";

import { useDemoModal } from "../_components/DemoModal";

/** "See demo": opens the site's demo-store panel (the shell holds it). */
export default function SeeDemo({ className }: { className?: string }) {
  const { open } = useDemoModal();
  return (
    <button type="button" className={className} onClick={() => open("help-centre")}>
      See demo
    </button>
  );
}
