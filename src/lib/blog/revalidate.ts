import "server-only";

import { revalidatePath } from "next/cache";

/**
 * Drops every cached public blog page after a write that readers can see:
 * a post saved or deleted, or a category, tag or author renamed (their names
 * are printed on the pages). Patterns rather than single paths, so a post
 * whose slug just changed loses its old cached copy too.
 *
 * Not the sitemap: it is cached by the CDN for a minute (see
 * `app/sitemap.xml/route.ts`), not by Next, so there is nothing here to drop.
 */
export function revalidateBlog(): void {
  revalidatePath("/blog");
  /* A pattern names the route as it sits in src/app, route group and all. */
  revalidatePath("/(site)/blog/page/[page]", "page");
  revalidatePath("/(site)/blog/[slug]", "page");
}
