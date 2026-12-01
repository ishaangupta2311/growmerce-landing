"use client";

import { useEffect, useState, type RefObject } from "react";
import { lockScroll } from "./scroll";

/**
 * What every prototype dialog needs: the page behind it frozen (Lenis
 * included), Escape to close, Tab kept inside the panel, and focus handed back
 * to whatever opened it.
 */
export function useModal(dialog: RefObject<HTMLElement | null>, onClose: () => void) {
  // Captured on the first render, before the dialog moves focus inside.
  const [opener] = useState(() => (typeof document === "undefined" ? null : (document.activeElement as HTMLElement | null)));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      const root = dialog.current;
      if (e.key !== "Tab" || !root) return;
      const items = [...root.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex='-1'])")];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const inside = root.contains(document.activeElement);
      if (e.shiftKey && (!inside || document.activeElement === first)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    const unlock = lockScroll();
    return () => {
      window.removeEventListener("keydown", onKey);
      unlock();
      opener?.focus?.();
    };
  }, [dialog, onClose, opener]);
}
