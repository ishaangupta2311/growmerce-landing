"use client";

import type { ReactNode } from "react";
import { useDemoModal } from "../../_components/DemoModal";
import c from "../compare.module.css";

/** Opens the site's demo-store panel (the shell holds it). `source` says which button asked. */
export default function DemoButton({ source, className = "", children }: { source: string; className?: string; children: ReactNode }) {
  const { open } = useDemoModal();
  return (
    <button type="button" className={`${className} ${c.demo}`} onClick={() => open(source)}>
      {children}
    </button>
  );
}
