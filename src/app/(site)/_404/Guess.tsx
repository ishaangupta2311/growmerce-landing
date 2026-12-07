"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { closestPage } from "@/lib/site-pages";
import { siteLink } from "../_components/reel";
import c from "./missing.module.css";

const subscribe = () => () => {};

/**
 * The nearest real page to the address that was asked for, if one is near
 * enough. The 404 is prerendered once and served for every missing address,
 * so the address is read from the browser after hydration; the server's
 * answer is no guess. See closestPage in src/lib/site-pages.ts.
 */
export default function Guess() {
  const pathname = useSyncExternalStore(
    subscribe,
    () => window.location.pathname,
    () => null,
  );
  const guess = pathname ? closestPage(pathname) : null;
  if (!guess) return null;
  return (
    <p className={c.guess}>
      Did you mean <Link href={siteLink(guess.path)}>{guess.label}</Link>?
    </p>
  );
}
