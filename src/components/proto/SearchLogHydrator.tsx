"use client";

import { useSearchLogHydration } from "./search-log";

/** Mount once per prototype layout: restores the visitor's searches. */
export default function SearchLogHydrator() {
  useSearchLogHydration();
  return null;
}
