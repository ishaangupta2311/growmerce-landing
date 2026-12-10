"use client";

import { useEffect, useRef, type ReactNode } from "react";
import t from "./tools.module.css";

/**
 * One scene of a film as a sheet over the one before (see .sheets in
 * tools.module.css). Its tab, the scene's number and name under a grip, is
 * what peeks up from the foot of the screen while the scene before plays:
 * the way on. The first sheet has no tab and no rounded top. Place the
 * sheets as siblings inside an element with the `sheets` class.
 *
 * The only script measures the sheet, so it can stop with its foot at the
 * foot of the screen however tall it is (--h); nothing runs on scroll.
 *
 * The scene's `id` is on the wrapper, which never pins: a link to the
 * scene lands on its top, where a pinned sheet would land wherever it
 * happens to be stuck. The rail watches the wrappers too.
 */
export default function Sheet({ id, n, name, dark, first, children }: { id: string; n?: string; name?: string; dark?: boolean; first?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => el.style.setProperty("--h", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div id={id} className={t.sheetWrap}>
      <div ref={ref} className={t.sheet} data-dark={dark ? "" : undefined}>
        {first ? null : (
          <p className={t.sheetTab} aria-hidden>
            <i />
            <span>
              <b>{n}</b>
              {name}
            </span>
          </p>
        )}
        {children}
      </div>
    </div>
  );
}
