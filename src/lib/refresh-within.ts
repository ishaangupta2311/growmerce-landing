import { unstable_cache } from "next/cache";

/**
 * Makes the cached (ISR) page being rendered refresh within `seconds`, when
 * that is sooner than its own `export const revalidate`.
 *
 * `revalidate` has to be a literal, so a page can't say "an hour, unless
 * something is due sooner" with it. But Next gives a page the shortest timer
 * of everything cached inside it, so reading an entry with a shorter one is
 * enough. The entry's value means nothing. Outside a cached render it does
 * nothing.
 */
export async function refreshWithin(seconds: number): Promise<void> {
  const revalidate = Math.max(1, Math.ceil(seconds));
  await unstable_cache(async () => revalidate, ["refresh-within", String(revalidate)], { revalidate })();
}
