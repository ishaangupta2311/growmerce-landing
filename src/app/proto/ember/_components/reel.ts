"use client";

import { useSyncExternalStore } from "react";
import { BASE, href } from "./data";

/* Round 4 ("Reel Light", docs/redesign/reel-light-brief.md): the pages under
   /proto/ember/reel get a company-first nav and footer. Three home versions
   exist (a, b, c); the brand link goes back to whichever one you came from. */

export const REEL = `${BASE}/reel`;
const HOMES = ["a", "b", "c"].map((k) => `${REEL}/${k}`);
const KEY = "em-reel-home";

export const reelHref = {
  agent: `${REEL}/agent`,
  growsearch: `${REEL}/growsearch`,
  about: href.about,
  contact: href.contact,
};

export const REEL_TOOLS = [
  { key: "agent", name: "Growmerce Agent", status: "Soon", href: reelHref.agent },
  { key: "search", name: "Growsearch", status: "Live", href: reelHref.growsearch },
] as const;

export const isReel = (path: string) => path === REEL || path.startsWith(`${REEL}/`);

/** Remember the home version being viewed, so tool pages link back to it. */
export function rememberReelHome(path: string) {
  if (!HOMES.includes(path)) return;
  try {
    sessionStorage.setItem(KEY, path);
  } catch {
    /* private mode: the default home is fine */
  }
}

const subscribe = () => () => {};
const readHome = () => {
  try {
    const v = sessionStorage.getItem(KEY);
    return v && HOMES.includes(v) ? v : HOMES[0];
  } catch {
    return HOMES[0];
  }
};

export function useReelHome(path: string) {
  const stored = useSyncExternalStore(subscribe, readHome, () => HOMES[0]);
  return HOMES.includes(path) ? path : stored;
}
